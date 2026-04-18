'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { addComment } from '@/app/actions/comments'

type CommentType = {
  id: string
  content: string
  created_at: string
  author: {
    display_name: string
  }
}

export default function Comments({ postId }: { postId: string }) {
  const [comments, setComments] = useState<CommentType[]>([])
  const [newComment, setNewComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [user, setUser] = useState<any>(null)
  
  const supabase = createClient()

  useEffect(() => {
    // Get current user to check if they can comment
    supabase.auth.getUser().then(({ data }) => setUser(data.user))

    // Fetch initial comments
    const fetchComments = async () => {
      const { data } = await supabase
        .from('comments')
        .select(`
          id, content, created_at,
          author:profiles(display_name)
        `)
        .eq('post_id', postId)
        .order('created_at', { ascending: true })
      
      if (data) setComments(data as any)
    }

    fetchComments()

    // Realtime subscription
    const channel = supabase
      .channel('realtime_comments')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'comments',
          filter: `post_id=eq.${postId}`,
        },
        async (payload) => {
          // Fetch the author info for the new comment
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name')
            .eq('id', payload.new.author_id)
            .single()
            
          const newCommentWithAuthor = {
            ...payload.new,
            author: profile || { display_name: 'Ẩn danh' }
          } as CommentType

          setComments((prev) => [...prev, newCommentWithAuthor])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [postId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return
    
    setIsSubmitting(true)
    try {
      await addComment(postId, newComment)
      setNewComment('')
    } catch (error) {
      console.error(error)
      alert('Có lỗi xảy ra khi gửi bình luận')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mt-16 border-t pt-8">
      <h3 className="text-2xl font-bold mb-8">Bình luận ({comments.length})</h3>
      
      <div className="space-y-6 mb-10">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center gap-2 mb-2 text-sm">
              <span className="font-semibold text-gray-900">{comment.author?.display_name || 'Ẩn danh'}</span>
              <span className="text-gray-500">•</span>
              <time className="text-gray-500">
                {new Date(comment.created_at).toLocaleString('vi-VN')}
              </time>
            </div>
            <p className="text-gray-800 whitespace-pre-wrap">{comment.content}</p>
          </div>
        ))}
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Viết bình luận của bạn..."
            className="w-full min-h-[100px] p-3 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Đang gửi...' : 'Gửi bình luận'}
          </Button>
        </form>
      ) : (
        <div className="bg-gray-100 p-6 rounded-lg text-center">
          <p className="text-gray-600 mb-4">Vui lòng đăng nhập để tham gia bình luận.</p>
          <Button render={<Link href="/login">Đăng nhập ngay</Link>} nativeButton={false} />
        </div>
      )}
    </div>
  )
}
