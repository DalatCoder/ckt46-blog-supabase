import { createClient } from '@/lib/supabase/server'
import { CategoryForm } from '@/components/admin/category-form'
import { notFound } from 'next/navigation'

export default async function EditCategoryPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('id', params.id)
    .single()

  if (!category) {
    notFound()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Edit Category</h1>
        <p className="text-gray-500">Update the category information.</p>
      </div>
      <CategoryForm initialData={category} />
    </div>
  )
}
