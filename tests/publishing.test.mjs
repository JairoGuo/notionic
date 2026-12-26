import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFile } from 'node:fs/promises'
const source = await readFile(new URL('../lib/notion/filterPublishedPosts.js', import.meta.url), 'utf8')
const { default: filter } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'))
const base = { title:'Title', slug:'new', type:['Post'], status:['Published'], date:Date.now()-1000, category:['Engineering'] }
const archive = {...base, slug:'old', category:['Archive']}
const draft = {...base, slug:'draft', status:['Draft']}
const future = {...base, slug:'future', date:Date.now()+86400000}
const hidden = {...base, slug:'index', type:['Hidden']}
const page = {...base, slug:'about', type:['Page']}
const noCategory = {...base, slug:'legacy', category:undefined}
const posts = [base, archive, draft, future, hidden, page, noCategory]
const slugs = props => filter({posts,...props}).map(post => post.slug)
test('homepage, pagination and RSS exclude archive and drafts', () => assert.deepEqual(slugs({onlyPost:true}), ['new','legacy']))
test('archive lists published archived posts only', () => assert.deepEqual(slugs({onlyPost:true, archiveMode:'only'}), ['old']))
test('detail lookup keeps archived slugs and published pages', () => assert.deepEqual(slugs({}), ['new','old','about','legacy']))
test('hidden homepage remains readable only via hidden query', () => assert.deepEqual(slugs({onlyHidden:true}), ['index']))
test('search excludes archived posts, drafts and future posts', () => assert.deepEqual(slugs({archiveMode:'exclude'}), ['new','about','legacy']))
test('missing or malformed data is excluded', () => assert.deepEqual(filter({posts:[null, {...base,date:NaN},{...base,title:''},{...base,slug:''}]}), []))
test('select string and array both support archive classification', () => assert.deepEqual(filter({posts:[{...archive,category:'Archive'}],onlyPost:true,archiveMode:'only'}).map(p=>p.slug), ['old']))
