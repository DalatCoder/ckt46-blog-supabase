import { CategoryForm } from '@/components/admin/category-form'

export default function NewCategoryPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Create Category</h1>
        <p className="text-gray-500">Add a new category to organize your content.</p>
      </div>
      <CategoryForm />
    </div>
  )
}
