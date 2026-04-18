'use client'

import dynamic from 'next/dynamic'
import { Skeleton } from '@/components/ui/skeleton'

// Import thư viện MDEditor và vô hiệu hóa SSR
const MDEditor = dynamic(() => import('./md-editor'), { 
  ssr: false,
  loading: () => <Skeleton className="w-full h-[500px]" />
})

export default function MarkdownEditorWrapper({ initialValue }: { initialValue?: string }) {
  return <MDEditor initialValue={initialValue} />
}
