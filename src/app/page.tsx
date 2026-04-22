import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default async function HomePage() {
  const supabase = await createClient()

  // Fetch only published posts, with author and category info
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(display_name, avatar_url),
      categories(name)
    `)
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="mb-16 text-center animate-in fade-in slide-in-from-top-4 duration-700">
        <div className="w-16 h-16 bg-black rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-black/10">
          <span className="text-white font-black text-3xl italic">B</span>
        </div>
        <h1 className="text-5xl font-black tracking-tight text-gray-900 sm:text-6xl mb-6">
          Simple Blog
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed">
          Nơi chia sẻ kiến thức, kinh nghiệm và những câu chuyện thú vị về công nghệ và cuộc sống.
        </p>
      </div>

      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts?.length === 0 ? (
          <div className="col-span-full text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200 text-gray-400">
            Chưa có bài viết nào được xuất bản.
          </div>
        ) : (
          posts?.map((post: any) => (
            <Card key={post.id} className="flex flex-col h-full border-none shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 rounded-3xl overflow-hidden group bg-white">
              <div className="p-8 pb-0">
                <div className="flex items-center gap-2 mb-4">
                  <span className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full ${
                    post.categories ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {post.categories?.name || 'Uncategorized'}
                  </span>
                  <span className="text-[10px] font-medium text-gray-300 uppercase tracking-widest">
                    • {post.published_at && new Date(post.published_at).toLocaleDateString('vi-VN')}
                  </span>
                </div>
                <CardHeader className="p-0">
                  <CardTitle className="text-2xl font-black leading-tight group-hover:text-black transition-colors mb-4">
                    <Link href={`/posts/${post.slug}`}>
                      {post.title}
                    </Link>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0 flex-1">
                  <p className="text-gray-500 leading-relaxed line-clamp-3 text-sm font-medium">
                    {post.excerpt || 'Đang cập nhật nội dung...'}
                  </p>
                </CardContent>
              </div>
              <CardFooter className="p-8 pt-6 flex justify-between items-center bg-gray-50/50 mt-auto">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-100 shadow-sm text-[10px] font-bold">
                    {post.author?.display_name?.charAt(0) || 'A'}
                  </div>
                  <div className="text-xs font-bold text-gray-900">
                    {post.author?.display_name || 'Tác giả ẩn danh'}
                  </div>
                </div>
                <Link href={`/posts/${post.slug}`}>
                  <Button variant="ghost" size="sm" className="font-bold text-xs hover:bg-black hover:text-white rounded-full px-4 transition-all">
                    Đọc tiếp
                  </Button>
                </Link>
              </CardFooter>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
