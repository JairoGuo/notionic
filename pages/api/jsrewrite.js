import BLOG from '@/blog.config'

export default async function handler(req, res) {
  if (!BLOG.pagesShow.notes || !BLOG.craftConfigShareUrl) return res.status(404).end()
  let { url } = req.query
  // const { siteConfigObj } = await getBlocksMaps()

  if (req.query && req.query.url) {
    url = req.query.url
  }

  let parsed
  try { parsed = new URL(url) } catch { return res.status(400).end() }
  if (parsed.origin !== 'https://www.craft.do' || !parsed.pathname.startsWith('/share/static/js/')) return res.status(400).end()
  const response = await fetch(parsed, { redirect: 'error' })
  const originResText = await response.text()
  const removeCraftText = originResText
    // .replace('"https://www.craft.do"', '"/"') // Replace logo url
    // .replace('?utm_source=CraftShare', '') // Replace logo url
    .replace('flex items-start group"', 'flex items-start group hidden"') // Hide Craft.do corner logo
    .replace('a?"group"', 'a?"group hidden"') // Hide Craft.do corner logo
    .replace(/"separator ml-2 mr-3 w-px/g, '"separator ml-2 mr-3 w-px hidden') // Hide logo separator
    // .replace(
    //   /function p\(e\)\{var t=e.color\|\|"currentColor";return\(0,i.jsx\)\("svg",\{className:e.className.*id:"blue"\}\)\]\}\)\}\)\}\)/,
    //   'function p(e){var t=e.color||"currentColor";return(0,i.jsx)("img",{className:e.className,alt:"logo",src:"/favicon.svg"})'
    // ) // Replace loading logo to favicon.svg

  // const modifyResText = siteConfigObj['Show Title Bar Text'] === 'True' ? removeCraftText : removeCraftText.replace(
  //   /className:"flex items-center justify-start flex-grow mr-2 overflow-hidden shrink"/g,
  //   'style:{display:"none"},className:"flex items-center justify-start flex-grow mr-2 overflow-hidden shrink"'
  // ) // Hide title bar text

  // don't show the "/b/*" and "/x/*" in the url
  // .replace('window.history.pushState({lukiNavIndex:c.length-1},w.breadcrumb,e.deepLinkUrl)', '""')
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8')
  res.send(removeCraftText)
}
