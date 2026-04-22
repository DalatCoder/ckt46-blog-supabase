'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPost, updatePost } from '@/app/actions/posts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, ArrowLeft, Save, Eye } from 'lucide-react'
import Link from 'next/link'
import MarkdownEditor from '@/components/md-editor'

interface PostFormProps {
  initialData?: any
  categories: any[]
}

export function PostForm({ initialData, categories }: PostFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    try {
      if (initialData) {
        await updatePost(initialData.id, formData)
      } else {
        await createPost(formData)
      }
      // Redirect handled in actions
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
      setIsLoading(false)
    }
  }

  return (
    <form action={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/posts" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">
            {initialData ? 'Edit Post' : 'Create New Post'}
          </h1>
        </div>
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={isLoading}
            className="bg-black hover:bg-gray-800 text-white rounded-xl px-6 h-12 font-bold flex items-center gap-2 shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {initialData ? 'Update Post' : 'Publish Post'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-gray-50">
              <CardTitle className="text-lg">Post Content</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-sm font-semibold text-gray-700">Post Title</Label>
                <Input
                  id="title"
                  name="title"
                  placeholder="Enter a catchy title..."
                  defaultValue={initialData?.title}
                  required
                  className="rounded-xl border-gray-200 h-14 text-xl font-bold focus:ring-black focus:border-black"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Content (Markdown)</Label>
                <MarkdownEditor initialValue={initialData?.content} />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-none shadow-sm overflow-hidden">
            <CardHeader className="bg-white border-b border-gray-50">
              <CardTitle className="text-lg">Publish Settings</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label htmlFor="category_id" className="text-sm font-semibold text-gray-700">Category</Label>
                <select
                  id="category_id"
                  name="category_id"
                  defaultValue={initialData?.category_id || ''}
                  className="w-full h-12 rounded-xl border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-all"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="status" className="text-sm font-semibold text-gray-700">Status</Label>
                <select
                  id="status"
                  name="status"
                  defaultValue={initialData?.status || 'draft'}
                  className="w-full h-12 rounded-xl border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-all"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt" className="text-sm font-semibold text-gray-700">Excerpt (Short Summary)</Label>
                <textarea
                  id="excerpt"
                  name="excerpt"
                  rows={4}
                  placeholder="Summarize your post..."
                  defaultValue={initialData?.excerpt}
                  className="w-full rounded-xl border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 transition-all resize-none"
                />
              </div>

              {error && (
                <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100">
                  {error}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}
