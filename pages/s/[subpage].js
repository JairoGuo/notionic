import Layout from '@/layouts/layout'
import { getAllPosts, getPostBlocks } from '@/lib/notion'
import { getPageBreadcrumbs, idToUuid } from 'notion-utils'

export async function getStaticPaths() {
  return { paths: [], fallback: 'blocking' }
}

export async function getStaticProps({ params: { subpage } }) {
  if (!/^[a-f0-9]{32}$|^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(subpage)) {
    return { notFound: true, revalidate: 1 }
  }
  try {
    const id = idToUuid(subpage)
    const posts = (await getAllPosts({ onlyNewsletter: false })).filter(p => p.source === 'notion')
    const blockMap = await getPostBlocks(id)
    const breadcrumbs = getPageBreadcrumbs(blockMap, id)
    // A workspace match alone must never grant publication access.
    const ancestor = [...breadcrumbs].reverse().find(crumb => posts.some(p => p.id === crumb.block.id))
    if (!ancestor) return { notFound: true, revalidate: 1 }
    const parent = posts.find(p => p.id === ancestor.block.id)
    const post = { ...parent, title: breadcrumbs.at(-1)?.title || parent.title }
    return { props: { post, blockMap, pageId: id }, revalidate: 1 }
  } catch (error) {
    console.error('Subpage unavailable:', error.message)
    return { notFound: true, revalidate: 1 }
  }
}

export default function Subpage({ post, blockMap, pageId }) {
  return <Layout blockMap={blockMap} frontMatter={post} fullWidth={post.fullWidth} pageId={pageId} subPage />
}
