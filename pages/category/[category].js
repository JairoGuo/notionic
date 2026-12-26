import Container from '@/components/Container'
import BlogPost from '@/components/BlogPost'
import CategoryNav from '@/components/CategoryNav'
import { categories } from '@/lib/categories'
import { getAllPosts } from '@/lib/notion'
import { useRouter } from 'next/router'

export async function getStaticPaths() {
  return { paths: categories.map(({slug}) => ({ params: {category: slug} })), fallback: false }
}
export async function getStaticProps({ params }) {
  const category = categories.find(({slug}) => slug === params.category)
  if (!category) return { notFound: true }
  const posts = await getAllPosts({ onlyPost: true })
  return { props: { category, posts: posts.filter(p => Array.isArray(p.category) ? p.category.includes(category.value) : p.category === category.value) }, revalidate: 1 }
}
export default function Category({ category, posts }) {
  const zh = useRouter().locale === 'zh'
  const title = zh ? category.zh : category.value
  return <Container title={title}>
    <h1 className='text-3xl font-semibold mb-4'>{title}</h1>
    <div className='mb-8'><CategoryNav current={category.slug} /></div>
    {!posts.length && <p className='text-gray-500'>{zh ? '暂无已发布文章。' : 'No published posts yet.'}</p>}
    {posts.map(post => <BlogPost key={post.id} post={post} />)}
  </Container>
}
