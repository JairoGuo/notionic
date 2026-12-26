import Link from 'next/link'
import { useRouter } from 'next/router'
import { categories } from '@/lib/categories'

export default function CategoryNav({ current }) {
  const { locale } = useRouter()
  const zh = locale === 'zh'
  const links = [{ slug: '', value: 'All', zh: '全部' }, ...categories]
  return (
    <nav aria-label={zh ? '文章分类' : 'Categories'} className='flex flex-wrap gap-2'>
      {links.map(({slug, value, zh: label}) => (
        <Link key={value} href={slug ? '/category/' + slug : '/'} aria-current={(current || '') === slug ? 'page' : undefined}
          className={'rounded-full border px-3 py-1 text-sm transition-colors ' + ((current || '') === slug ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-black' : 'border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700')}>
          {zh ? label : value}
        </Link>
      ))}
    </nav>
  )
}
