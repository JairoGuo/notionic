export default function filterPublishedPosts({
  posts = [],
  onlyNewsletter = false,
  onlyPost = false,
  onlyHidden = false,
  archiveMode = onlyPost ? 'exclude' : 'include'
}) {
  return (posts || []).filter((post) => {
    if (!post?.title || !post.slug || post.status?.[0] !== 'Published' ||
        !Number.isFinite(post.date) || post.date > Date.now()) return false

    const type = post.type?.[0]
    if (onlyNewsletter && type !== 'Newsletter') return false
    if (onlyPost && type !== 'Post') return false
    if (onlyHidden ? type !== 'Hidden' : type === 'Hidden') return false

    const archived = Array.isArray(post.category)
      ? post.category.includes('Archive')
      : post.category === 'Archive'
    if (archiveMode === 'only' && (type !== 'Post' || !archived)) return false
    if (archiveMode === 'exclude' && archived) return false
    return true
  })
}
