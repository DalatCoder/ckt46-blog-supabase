import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { deletePost } from '@/app/actions/posts'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null;

  const { data: posts } = await supabase
    .from('posts')
    .select('*')
    .eq('author_id', user.id)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quản lý bài viết</h1>
        <Link href="/dashboard/posts/new">
          <Button>Viết bài mới</Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {posts?.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              Bạn chưa có bài viết nào. Hãy tạo một bài viết mới!
            </CardContent>
          </Card>
        ) : (
          posts?.map((post) => (
            <Card key={post.id}>
              <CardContent className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 gap-4">
                <div>
                  <h2 className="text-xl font-semibold mb-2">{post.title}</h2>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                      {post.status === 'published' ? 'Đã xuất bản' : 'Bản nháp'}
                    </span>
                    <span>{new Date(post.created_at).toLocaleDateString('vi-VN')}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Link href={`/posts/${post.slug}`} className="flex-1" target="_blank">
                    <Button variant="secondary" size="sm" className="w-full">Xem</Button>
                  </Link>
                  <Link href={`/dashboard/posts/${post.id}/edit`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">Sửa</Button>
                  </Link>
                  <form action={async () => {
                    'use server'
                    await deletePost(post.id)
                  }} className="flex-1">
                    <Button type="submit" variant="destructive" size="sm" className="w-full">Xóa</Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
