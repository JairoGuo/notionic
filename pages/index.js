import Container from '@/components/Container'
import BlogPost from '@/components/BlogPost'
import Hero from '@/components/Hero/Home'
import Pagination from '@/components/Pagination'
import { getAllPosts, getPostBlocks } from '@/lib/notion'
import BLOG from '@/blog.config'
import CategoryNav from '@/components/CategoryNav'
import Link from 'next/link'
import { useRouter } from 'next/router'

export async function getStaticProps() {
  const posts = await getAllPosts({ onlyPost: true })

  const heros = await getAllPosts({ onlyHidden: true })
  const hero = heros.find((t) => t.slug === 'index')

  let blockMap = null
  try {
    if (hero) {
      blockMap = await getPostBlocks(hero.id)
    }
  } catch (err) {
    console.error(err)
  }

  const postsToShow = posts.slice(0, BLOG.postsPerPage)
  const totalPosts = posts.length
  const showNext = totalPosts > BLOG.postsPerPage
  return {
    props: {
      page: 1, // current page is 1
      postsToShow,
      showNext,
      blockMap
    },
    revalidate: 1
  }
}

const Blog = ({ postsToShow, page, showNext, blockMap }) => {
  const { locale } = useRouter()
  const zh = locale === 'zh'
  return (
    <Container title={BLOG.title} description={BLOG.description}>
      <Hero blockMap={blockMap} />
      <div className='mb-8'>
        <h2 className='text-2xl font-semibold mb-3'>{zh ? '最新文章' : 'Latest writing'}</h2>
        <CategoryNav />
      </div>
      {!postsToShow.length && <p className='mb-10 text-gray-500'>{zh ? '新文章即将发布。' : 'New writing is on the way.'} <Link className='underline' href='/archive'>{zh ? '阅读历史文章' : 'Browse the archive'}</Link></p>}
      {postsToShow.map((post) => (
        <BlogPost key={post.id} post={post} />
      ))}
      {showNext && <Pagination page={page} showNext={showNext} />}
    </Container>
  )
}

export default Blog
