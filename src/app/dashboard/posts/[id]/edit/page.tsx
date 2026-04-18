import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { updatePost } from '@/app/actions/posts'
import MarkdownEditorWrapper from '@/components/md-editor-wrapper'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { id } = await params;
  const { error } = await searchParams;
  
  const supabase = await createClient()
  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .single()

  if (!post) {
    notFound()
  }

  const updatePostWithId = updatePost.bind(null, id)

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Sửa bài viết</h1>
        <Link href="/dashboard">
          <Button variant="outline">Hủy</Button>
        </Link>
      </div>

      <form action={updatePostWithId} className="space-y-6">
        {error && (
          <div className="p-3 text-sm text-red-500 bg-red-50 rounded-md">
            {error as string}
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="title">Tiêu đề bài viết</Label>
          <Input id="title" name="title" defaultValue={post.title} required className="text-lg font-semibold" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="excerpt">Tóm tắt (Excerpt)</Label>
          <Input id="excerpt" name="excerpt" defaultValue={post.excerpt || ''} />
        </div>

        <div className="space-y-2">
          <Label>Nội dung (Markdown)</Label>
          <MarkdownEditorWrapper initialValue={post.content || ''} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="status">Trạng thái</Label>
          <select 
            id="status" 
            name="status" 
            defaultValue={post.status}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <option value="draft">Bản nháp (Draft)</option>
            <option value="published">Xuất bản (Published)</option>
          </select>
        </div>

        <div className="pt-4">
          <Button type="submit" size="lg">Cập nhật bài viết</Button>
        </div>
      </form>
    </div>
  )
}
