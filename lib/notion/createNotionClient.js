import { NotionAPI } from 'notion-client'

// notion-client 7.10 defaults to the legacy www.notion.so API host.
// Use Notion's newer app host and identify this server-side client explicitly.
export function createNotionClient(authToken = process.env.NOTION_ACCESS_TOKEN || null) {
  return new NotionAPI({
    apiBaseUrl: 'https://app.notion.com/api/v3',
    authToken,
    ofetchOptions: {
      headers: {
        'User-Agent': 'Notionic/4.0 (server-side blog)'
      }
    }
  })
}
