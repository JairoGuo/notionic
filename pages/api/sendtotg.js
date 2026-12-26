import BLOG from '@/blog.config'

export default async function sendtotg(req, res) {
  if (!BLOG.pagesShow.contact || !process.env.TELEGRAM_TOKEN || !process.env.TELEGRAM_CHAT_ID) return res.status(404).end()
  if (req.method !== 'POST') return res.status(405).end()
  if (typeof req.body !== 'string' || req.body.length > 4000 || !req.body.trim()) return res.status(400).end()
  const response = await fetch('https://api.telegram.org/bot' + process.env.TELEGRAM_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: { 'content-type': 'application/json;charset=UTF-8' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text: req.body })
  })
  return res.status(response.ok ? 200 : 502).json({ status: response.ok ? 'Success' : 'Failed' })
}
