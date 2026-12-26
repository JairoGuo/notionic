import Container from '@/components/Container'
import BlogPost from '@/components/BlogPost'
import { getAllPosts } from '@/lib/notion'
import { useRouter } from 'next/router'

export async function getStaticProps() {
  const posts = await getAllPosts({ onlyPost: true, archiveMode: 'only' })
  return { props: { posts }, revalidate: 1 }
}
export default function Archive({ posts }) {
  const zh = useRouter().locale === 'zh'
  const title = zh ? '历史归档' : 'Archive'
  return <Container title={title}>
    <h1 className='text-3xl font-semibold mb-3'>{title}</h1>
    <p className='text-gray-500 dark:text-gray-400 mb-8'>{zh ? '早期技术文章。保留历史记录，部分内容可能已过时。' : 'Earlier technical writing, preserved for reference. Some content may be outdated.'}</p>
    {!posts.length && <p>{zh ? '暂无历史文章。' : 'No archived posts.'}</p>}
    {posts.map(post => <BlogPost key={post.id} post={post} />)}
  </Container>
}
