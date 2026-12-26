import BLOG from '@/blog.config'
export default async function auth(req, res) {
  if (BLOG.comment?.provider !== 'fuma' || !process.env.DATABASE_URL) {
    return res.status(404).end()
  }
  const [{ default: NextAuth }, { authOptions }] = await Promise.all([
    import('next-auth'), import('@/lib/auth-options')
  ])
  return NextAuth(req, res, authOptions)
}
