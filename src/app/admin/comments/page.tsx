import { createClient } from '@/lib/supabase/server'
import { MessageSquare, Trash2, Search, ExternalLink, User, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { deleteComment } from '@/app/actions/comments'

export default async function AdminCommentsPage() {
  const supabase = await createClient()
  const { data: comments } = await supabase
    .from('comments')
    .select(`
      *,
      profiles (display_name),
      posts (title, slug)
    `)
    .order('created_at', { ascending: false })

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Comments Management</h1>
        <p className="text-gray-500">Monitor and moderate all comments on your blog.</p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="border-b border-gray-50 bg-white">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search comments..." 
                className="pl-10 rounded-xl border-gray-200 focus:ring-black focus:border-black"
              />
            </div>
            <div className="text-sm text-gray-500 font-medium">
              Total: {comments?.length || 0}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Comment</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Author</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">On Post</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {comments && comments.length > 0 ? (
                  comments.map((comment: any) => (
                    <tr key={comment.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4 max-w-md">
                        <p className="text-gray-900 text-sm line-clamp-2">{comment.content}</p>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <div className="w-6 h-6 bg-gray-100 rounded-full flex items-center justify-center text-[10px]">
                            <User className="w-3 h-3" />
                          </div>
                          {comment.profiles?.display_name || 'Anonymous'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <Link href={`/posts/${comment.posts?.slug}`} target="_blank" className="flex items-center gap-2 text-sm text-blue-600 hover:underline group/post">
                          <FileText className="w-3 h-3" />
                          <span className="max-w-[150px] truncate">{comment.posts?.title}</span>
                          <ExternalLink className="w-3 h-3 opacity-0 group-hover/post:opacity-100" />
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(comment.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <form action={async () => {
                            'use server'
                            await deleteComment(comment.id)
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
                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                      No comments yet.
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
