import BLOG from '@/blog.config'
import { createNotionClient } from './createNotionClient'
import { idToUuid } from 'notion-utils'
import dayjs from '@/lib/day'
import getAllPageIds from './getAllPageIds'
import getPageProperties from './getPageProperties'
import filterPublishedPosts from './filterPublishedPosts'
import { retryWithBackoff } from './retryWithBackoff'
import {
  normalizeNotionMetadata,
  normalizeCollection,
  normalizeSchema,
  normalizePageBlock
} from './normalizeNotionData'
import { getAllMarkdownPosts } from '@/lib/markdown/getAllMarkdownPosts'

// Share the collection request across repeated list / page reads in each worker.
// Cache only the raw database response; publication and archive filters still run per call.
let collectionRequest = null
let collectionExpiresAt = 0
function fetchCollection(api, id) {
  if (collectionRequest && Date.now() < collectionExpiresAt) return collectionRequest
  collectionExpiresAt = Date.now() + 60_000
  const request = retryWithBackoff(() => api.getPage(id))
  collectionRequest = request
  request.catch(() => {
    if (collectionRequest === request) {
      collectionRequest = null
      collectionExpiresAt = 0
    }
  })
  return request
}

/**
 * @param {{ onlyNewsletter: boolean }} - false: all types / true: newsletter only
 * @param {{ onlyPost: boolean }} - false: all types / true: post only
 * @param {{ onlyHidden: boolean }} - false: all types / true: hidden only
 */
export async function getAllPosts({
  onlyNewsletter = false,
  onlyPost = false,
  onlyHidden = false,
  archiveMode = onlyPost ? 'exclude' : 'include'
}) {
  // Always load and filter Markdown posts — they work without Notion
  const markdownRaw = getAllMarkdownPosts()
  const markdownPosts = filterPublishedPosts({
    posts: markdownRaw,
    onlyNewsletter,
    onlyPost,
    onlyHidden,
    archiveMode
  })

  let notionPosts = []
  const id = BLOG.notionPageId

  if (!id) {
    console.warn('NOTION_PAGE_ID is not set — serving Markdown posts only')
  } else {
    const authToken = process.env.NOTION_ACCESS_TOKEN || null
    const api = createNotionClient(authToken)

    try {
      const response = await fetchCollection(api, id)

      const uuid = idToUuid(id)
      const block = response.block
      const collectionQuery = response.collection_query

      const rawMetadata = normalizeNotionMetadata(block, uuid)

      const collectionId = rawMetadata?.collection_id
      const rawCollection =
        response.collection?.[collectionId] ||
        (collectionId && response.collection?.[idToUuid(collectionId)]) ||
        Object.values(response.collection || {})[0] ||
        {}
      const collection = normalizeCollection(rawCollection)
      const schema = normalizeSchema(collection?.schema || {})

      if (
        rawMetadata?.type !== 'collection_view_page' &&
        rawMetadata?.type !== 'collection_view'
      ) {
        throw new Error('NOTION_PAGE_ID does not identify a database')
      } else {
        const pageIds = getAllPageIds(collectionQuery)
        const data = []
        for (let i = 0; i < pageIds.length; i++) {
          const pid = pageIds[i]
          const pageBlock = normalizePageBlock(block[pid])

          if (!pageBlock) {
            console.warn(`Could not resolve page block for id: ${pid}`)
            continue
          }

          const properties = (await getPageProperties(pid, pageBlock, schema, authToken)) || null
          if (!properties) continue

          properties.fullWidth = pageBlock?.format?.page_full_width ?? false
          properties.date = (
            properties.date?.start_date
              ? dayjs.tz(properties.date?.start_date)
              : dayjs(pageBlock?.created_time)
          ).valueOf()

          data.push(properties)
        }

        notionPosts = filterPublishedPosts({
          posts: data.map((p) => ({ ...p, source: 'notion' })),
          onlyNewsletter,
          onlyPost,
          onlyHidden,
          archiveMode
        })
      }
    } catch (error) {
      console.error('Failed to get posts from Notion:', error.message)
      if (error.response?.statusCode === 400) {
        console.error('Check: NOTION_PAGE_ID, NOTION_ACCESS_TOKEN, page type')
      }
      // Fail regeneration rather than replace the previous published cache with an empty list.
      throw error
    }
  }

  const posts = [...notionPosts, ...markdownPosts]

  if (BLOG.sortByDate) {
    posts.sort((a, b) => b.date - a.date)
  }

  return posts
}
