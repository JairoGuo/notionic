import { idToUuid } from 'notion-utils'
export default function getAllPageIds(collectionQuery, viewId) {
  const views = Object.values(collectionQuery || {})[0] || {}
  const selected = viewId ? [views[idToUuid(viewId)]] : Object.values(views)
  const pageSet = new Set()
  for (const view of selected) {
    for (const ids of [view?.collection_group_results?.blockIds, view?.blockIds]) {
      if (Array.isArray(ids)) for (const id of ids) pageSet.add(id)
    }
  }
  return [...pageSet]
}
