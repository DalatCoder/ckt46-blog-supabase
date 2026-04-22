import { createClient } from '@/lib/supabase/server'
import { PostForm } from '@/components/admin/post-form'
import { notFound } from 'next/navigation'

export default async function EditPostPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  
  const [
    { data: post },
    { data: categories }
  ] = await Promise.all([
    supabase.from('posts').select('*').eq('id', params.id).single(),
    supabase.from('categories').select('id, name').order('name')
  ])

  if (!post) {
    notFound()
  }

  return (
    <PostForm initialData={post} categories={categories || []} />
  )
}
