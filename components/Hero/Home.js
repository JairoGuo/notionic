import BLOG from '@/blog.config'
import Link from 'next/link'
import Image from 'next/image'
import Social from '../Common/Social.js'
import { lang } from '@/lib/lang'
import { useRouter } from 'next/router'
import { useState } from 'react'
import EnvelopeIcon from '@heroicons/react/24/outline/EnvelopeIcon'
import RssIcon from '@heroicons/react/24/outline/RssIcon'
import ClipboardDocumentCheckIcon from '@heroicons/react/24/outline/ClipboardDocumentCheckIcon'
import NotionRenderer from '@/components/Post/NotionRenderer'

const Hero = ({ blockMap }) => {
  const [showCopied, setShowCopied] = useState(false)
  const { locale } = useRouter()
  const t = lang[locale]

  const clickCopy = async () => {
    setShowCopied(true)
    navigator.clipboard.writeText(BLOG.link + '/feed')
    setTimeout(() => {
      setShowCopied(false)
    }, 1000)
  }

  return (
    <>
      <div className='container mx-auto flex px-5 py-2 mb-10 md:flex-row flex-col items-center md:items-start'>
        <div className='flex flex-col md:w-3/5 md:items-start mb-6 md:mb-0 text-left min-h-[8rem]'>
          <h1 className='text-3xl font-semibold mb-3'>{t === lang.zh ? '你好，我是 Jairo。' : 'Hi, I’m Jairo.'}</h1>
          <p className='text-gray-600 dark:text-gray-300 leading-relaxed mb-5'>{t === lang.zh ? '记录 AI 时代的工程实践、独立产品构建与生活思考。分享真实经验，而不只是知识。' : 'Exploring engineering, AI, independent products, and life. Sharing real experience, not just knowledge.'}</p>
          {blockMap && <NotionRenderer className='notion-renderer-override' blockMap={blockMap} frontMatter={{}} subPageTitle={null} />}
          <Social />
          <div className='flex flex-col sm:flex-row sm:justify-center gap-4 mt-6'>
            {BLOG.pagesShow.contact && <Link passHref href='/contact' scroll={false}>
              <button className='w-full cursor-pointer bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 inline-flex py-3 px-5 rounded-lg items-center'>
                <EnvelopeIcon className='inline-block text-gray-600 dark:text-day h-7 w-7 mt-1' />
                <span className='ml-4 flex items-start flex-col leading-none'>
                  <span className='text-xs text-gray-600 dark:text-day mb-1'>
                    {t.HERO.HOME.CONTACT_BUTTON_DES}
                  </span>
                  <span className='font-medium'>{t.HERO.HOME.CONTACT_BUTTON}</span>
                </span>
              </button>
            </Link>}
            {showCopied ? (
              <button
                disabled
                className='bg-gray-200 dark:bg-gray-600 inline-flex py-3 px-5 rounded-lg items-center'
              >
                <ClipboardDocumentCheckIcon className='inline-block text-gray-600 dark:text-day h-7 w-7' />
                <span className='ml-4 flex items-start flex-col leading-none'>
                  <span className='text-xs text-gray-600 dark:text-day mb-1'>
                    {t.HERO.RSS_BUTTON_DES_COPIED}
                  </span>
                  <span className='font-medium'>
                    {t.HERO.RSS_BUTTON_COPIED}
                  </span>
                </span>
              </button>
            ) : (
              <button
                onClick={() => clickCopy()}
                className='cursor-pointer bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 inline-flex py-3 px-5 rounded-lg items-center'
              >
                <RssIcon className='inline-block text-gray-600 dark:text-day h-7 w-7' />
                <span className='ml-4 flex items-start flex-col leading-none'>
                  <span className='text-xs text-gray-600 dark:text-day mb-1'>
                    {t.HERO.RSS_BUTTON_DES}
                  </span>
                  <span className='font-medium'>{t.HERO.HOME.RSS_BUTTON}</span>
                </span>
              </button>
            )}
          </div>
        </div>
        <Image className='w-24 h-24 rounded-2xl object-contain md:ml-auto' src='/favicon.svg' alt='Jairo Blog' width={96} height={96} unoptimized />
      </div>
    </>
  )
}

export default Hero
