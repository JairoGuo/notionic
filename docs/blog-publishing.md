# Jairo Blog — Publishing and deployment

## Vercel configuration
Use the existing project linked to JairoGuo/notionic and a supported Node.js version (Node 22 is a recommended starting point). Install using the committed lockfile. Build with `pnpm build`. Review Preview before merging this pull request.

Server-side environment variables:
- `NOTION_PAGE_ID`: 12a3f042a9df80aba575dbea09900b5e
- `NOTION_SPACES_ID`: real workspace ID if required by the existing setup.
- `NOTION_ACCESS_TOKEN`: optional private access credential compatible with notion-client (not a public environment variable).
- `NEXT_PUBLIC_NOTION_DOMAIN`: optional public Notion hostname.

Do not put credentials in next.config.js env or NEXT_PUBLIC_ variables. Leave Fuma comments, contact and Craft Notes disabled unless you have configured those separate services. Draft is a blog filter, not a Notion access permission. Review the database's public sharing settings and avoid storing confidential data in public pages.

## Publishing
1. Write or revise an article in Notion.
2. Set type=Post; select category; specify a unique slug and a publish date not in the future.
3. Set status=Published. The next eligible request triggers ISR; a cache refresh is not an instant push.

## Categories and archive
- /category/engineering — Engineering
- /category/ai-work — AI & Work
- /category/building — Building
- /category/business — Business
- /category/perspectives — Perspectives
- /archive — Archive

The archive keeps published old slugs readable but excludes them from the homepage, main pagination, search, tag pages and RSS. It does not change Notion status. Archived articles are still public via their old URLs.

## Acceptance checks before production
- `node --test tests/publishing.test.mjs` (7 tests).
- `pnpm install --frozen-lockfile && pnpm build`.
- With Notion configured, verify the 28 archived posts and all 12 current drafts are excluded from homepage/RSS and draft slugs return 404.
- Publish a reviewed article only when ready. Verify homepage, category, RSS and detail URL; check both locales and mobile layout.
- Verify the browser JS contains no private tokens, and review dependency/security advisories before production deployment.
