import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch only published posts, with author info
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(display_name, avatar_url)
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl md:text-6xl mb-4">
          Simple Blog
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Nơi chia sẻ kiến thức, kinh nghiệm và những câu chuyện thú vị về công nghệ và cuộc sống.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts?.length === 0 ? (
          <div className="col-span-full text-center py-12 text-gray-500">
            Chưa có bài viết nào được xuất bản.
          </div>
        ) : (
          posts?.map((post) => (
            <Card key={post.id} className="flex flex-col h-full hover:shadow-lg transition-shadow duration-200">
              <CardHeader>
                <CardTitle className="line-clamp-2 hover:text-blue-600">
                  <Link href={`/posts/${post.slug}`}>
                    {post.title}
                  </Link>
                </CardTitle>
                <CardDescription>
                  {post.published_at && new Date(post.published_at).toLocaleDateString('vi-VN')}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-gray-600 line-clamp-3">
                  {post.excerpt || 'Đang cập nhật nội dung...'}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between items-center border-t pt-4">
                <div className="text-sm font-medium text-gray-900">
                  {post.author?.display_name || 'Tác giả ẩn danh'}
                </div>
                <Link href={`/posts/${post.slug}`}>
                  <Button variant="ghost" size="sm">Đọc tiếp</Button>
                </Link>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
