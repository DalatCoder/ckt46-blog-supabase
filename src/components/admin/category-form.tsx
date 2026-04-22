'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createCategory, updateCategory } from '@/app/actions/categories'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Loader2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface CategoryFormProps {
  initialData?: {
    id: string
    name: string
    slug: string
  }
}

export function CategoryForm({ initialData }: CategoryFormProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setIsLoading(true)
    setError(null)
    try {
      if (initialData) {
        await updateCategory(initialData.id, formData)
      } else {
        await createCategory(formData)
      }
      router.push('/admin/categories')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="max-w-2xl border-none shadow-sm overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
      <CardHeader className="bg-white border-b border-gray-50 flex flex-row items-center gap-4">
        <Link href="/admin/categories" className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <CardTitle>{initialData ? 'Edit Category' : 'Create New Category'}</CardTitle>
      </CardHeader>
      <CardContent className="p-8">
        <form action={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Category Name</Label>
            <Input
              id="name"
              name="name"
              placeholder="e.g. Technology, Lifestyle..."
              defaultValue={initialData?.name}
              required
              className="rounded-xl border-gray-200 h-12 focus:ring-black focus:border-black"
              onChange={(e) => {
                const slugInput = document.getElementById('slug') as HTMLInputElement
                if (slugInput && !initialData) {
                  slugInput.value = e.target.value
                    .toLowerCase()
                    .replace(/ /g, '-')
                    .replace(/[^\w-]+/g, '')
                }
              }}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="slug" className="text-sm font-semibold text-gray-700">URL Slug</Label>
            <Input
              id="slug"
              name="slug"
              placeholder="category-slug"
              defaultValue={initialData?.slug}
              required
              className="rounded-xl border-gray-200 h-12 bg-gray-50 font-mono text-sm focus:ring-black focus:border-black"
            />
          </div>

          {error && (
            <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm font-medium border border-red-100 animate-in shake duration-300">
              {error}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <Button
              type="submit"
              disabled={isLoading}
              className="flex-1 bg-black hover:bg-gray-800 text-white rounded-xl h-12 font-bold shadow-lg shadow-black/10 transition-all hover:-translate-y-0.5"
            >
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {initialData ? 'Update Category' : 'Create Category'}
            </Button>
            <Link href="/admin/categories" className="flex-1">
              <Button
                type="button"
                variant="outline"
                className="w-full rounded-xl h-12 border-gray-200 hover:bg-gray-50 transition-all"
              >
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
