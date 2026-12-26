import BLOG from '@/blog.config'

async function handle(method, req, ctx) {
  if (BLOG.comment?.provider !== 'fuma' || !process.env.DATABASE_URL) {
    return new Response('Not found', { status: 404 })
  }
  const [{ NextComment }, { auth, storage }] = await Promise.all([
    import('@fuma-comment/server/next'), import('@/lib/comment-config')
  ])
  const handler = NextComment({ auth, storage })[method]
  const params = await ctx.params
  return handler(req, { ...ctx, params: Promise.resolve({ comment: params?.comment ?? [] }) })
}
export const GET = (req, ctx) => handle('GET', req, ctx)
export const POST = (req, ctx) => handle('POST', req, ctx)
export const PATCH = (req, ctx) => handle('PATCH', req, ctx)
export const DELETE = (req, ctx) => handle('DELETE', req, ctx)
