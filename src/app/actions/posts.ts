'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Helper function to generate slug from title
function generateSlug(title: string) {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '') + '-' + Date.now().toString().slice(-4);
}

export async function createPost(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const excerpt = formData.get('excerpt') as string
  const status = formData.get('status') as string

  const { data, error } = await supabase
    .from('posts')
    .insert({
      author_id: user.id,
      title,
      slug: generateSlug(title),
      content,
      excerpt,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null
    })
    .select()
    .single()

  if (error) {
    console.error('Error creating post:', error)
    redirect('/dashboard/posts/new?error=Could not create post')
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  redirect('/dashboard')
}

export async function updatePost(id: string, formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const excerpt = formData.get('excerpt') as string
  const status = formData.get('status') as string

  const { error } = await supabase
    .from('posts')
    .update({
      title,
      content,
      excerpt,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', id)
    .eq('author_id', user.id) // security check

  if (error) {
    console.error('Error updating post:', error)
    redirect(`/dashboard/posts/${id}/edit?error=Could not update post`)
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
  redirect('/dashboard')
}

export async function deletePost(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id)
    .eq('author_id', user.id)

  if (error) {
    console.error('Error deleting post:', error)
    throw new Error('Could not delete post')
  }

  revalidatePath('/dashboard')
  revalidatePath('/')
}
