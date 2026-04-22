'use server'

import { createClient } from '@/lib/supabase/server'

import { revalidatePath } from 'next/cache'

export async function addComment(postId: string, content: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  const { error } = await supabase
    .from('comments')
    .insert({
      post_id: postId,
      author_id: user.id,
      content,
    })

  if (error) {
    console.error('Error adding comment:', error)
    throw new Error('Could not add comment')
  }

  revalidatePath('/posts/[slug]', 'page')
}

export async function deleteComment(id: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    throw new Error('Not authenticated')
  }

  // Check if admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', id)
    .match(profile?.role === 'admin' ? {} : { author_id: user.id })

  if (error) {
    console.error('Error deleting comment:', error)
    throw new Error('Could not delete comment')
  }

  revalidatePath('/admin/comments')
  revalidatePath('/posts/[slug]', 'page')
}
