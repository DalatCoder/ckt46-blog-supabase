import { createClient } from '@/lib/supabase/server'
import { PostForm } from '@/components/admin/post-form'

export default async function NewPostPage() {
  const supabase = await createClient()
  const { data: categories } = await supabase
    .from('categories')
    .select('id, name')
    .order('name')

  return (
    <PostForm categories={categories || []} />
  )
}
