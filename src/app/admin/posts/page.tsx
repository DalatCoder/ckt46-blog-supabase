import { createClient } from '@/lib/supabase/server'
import { FileText, Plus, Pencil, Trash2, Search, ExternalLink, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { deletePost } from '@/app/actions/posts'

export default async function AdminPostsPage() {
  const supabase = await createClient()
  const { data: posts } = await supabase
    .from('posts')
    .select(`
      *,
      profiles (display_name),
      categories (name)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">All Posts</h1>
          <p className="text-gray-500">Manage all blog posts across the platform.</p>
        </div>
        <Link href="/admin/posts/new">
          <Button className="bg-black hover:bg-gray-800 text-white rounded-xl px-6 py-6 flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Create New Post
          </Button>
        </Link>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="border-b border-gray-50 bg-white">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search posts..." 
                className="pl-10 rounded-xl border-gray-200 focus:ring-black focus:border-black"
              />
            </div>
            <div className="text-sm text-gray-500 font-medium">
              Total: {posts?.length || 0}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Title</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Category</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Author</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {posts && posts.length > 0 ? (
                  posts.map((post: any) => (
                    <tr key={post.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4 max-w-xs">
                        <div className="flex flex-col gap-1">
                          <span className="font-bold text-gray-900 line-clamp-1">{post.title}</span>
                          <span className="text-xs text-gray-400 font-mono truncate">{post.slug}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          post.categories ? 'bg-orange-50 text-orange-600' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {post.categories?.name || 'Uncategorized'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          post.status === 'published' ? 'bg-green-50 text-green-600' : 'bg-yellow-50 text-yellow-600'
                        }`}>
                          {post.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-[10px]">
                            <User className="w-3 h-3" />
                          </div>
                          {post.profiles?.display_name || 'Anonymous'}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(post.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/posts/${post.slug}`} target="_blank">
                            <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-gray-100 rounded-lg" title="View Publicly">
                              <ExternalLink className="w-4 h-4" />
                            </Button>
                          </Link>
                          <Link href={`/admin/posts/${post.id}/edit`}>
                            <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-blue-50 hover:text-blue-600 rounded-lg">
                              <Pencil className="w-4 h-4" />
                            </Button>
                          </Link>
                          <form action={async () => {
                            'use server'
                            await deletePost(post.id)
                          }}>
                            <Button variant="ghost" size="sm" className="h-9 w-9 p-0 hover:bg-red-50 hover:text-red-600 rounded-lg">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                      No posts found. Start by creating one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
