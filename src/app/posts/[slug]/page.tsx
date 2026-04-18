import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Metadata } from 'next'
import Comments from '@/components/comments'

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const supabase = await createClient()
  const { data: post } = await supabase
    .from('posts')
    .select('title, excerpt')
    .eq('slug', slug)
    .single()

  if (!post) {
    return { title: 'Bài viết không tồn tại' }
  }

  return {
    title: `${post.title} | Simple Blog`,
    description: post.excerpt || 'Đọc bài viết trên Simple Blog',
  }
}

export default async function PostDetailPage({
  params
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: post } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(display_name, avatar_url)
    `)
    .eq('slug', slug)
    .single()

  if (!post || post.status !== 'published') {
    notFound()
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="mb-8">
        <Button render={<Link href="/" />} variant="ghost" className="mb-8 -ml-4" nativeButton={false}>
          ← Quay lại trang chủ
        </Button>
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
          {post.title}
        </h1>
        <div className="flex items-center gap-4 text-gray-600">
          <div className="font-medium text-gray-900">
            {post.author?.display_name || 'Tác giả ẩn danh'}
          </div>
          <span>•</span>
          <time dateTime={post.published_at}>
            {new Date(post.published_at).toLocaleDateString('vi-VN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </time>
        </div>
      </div>

      {post.excerpt && (
        <div className="text-xl text-gray-500 mb-8 italic border-l-4 border-gray-300 pl-4">
          {post.excerpt}
        </div>
      )}

      <div className="prose prose-lg max-w-none prose-blue">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {post.content || ''}
        </ReactMarkdown>
      </div>

      <Comments postId={post.id} />
    </div>
  )
}
