'use server'

import { createClient } from '@/lib/supabase/server'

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
}
