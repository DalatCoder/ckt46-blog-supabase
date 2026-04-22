import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Shield, ShieldCheck, Settings, BookMarked, MessageSquare } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row items-center gap-6 bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="relative group">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="w-24 h-24 rounded-full border-4 border-gray-50 shadow-md group-hover:scale-105 transition-transform" />
          ) : (
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center border-4 border-gray-50 group-hover:scale-105 transition-transform">
              <User className="w-10 h-10 text-gray-400" />
            </div>
          )}
          {profile?.role === 'admin' && (
            <div className="absolute -bottom-1 -right-1 bg-red-500 text-white p-1.5 rounded-full border-2 border-white shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}
        </div>
        
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-bold tracking-tight mb-1">{profile?.display_name || 'User'}</h1>
          <p className="text-gray-500 mb-4">{user.email}</p>
          <div className="flex flex-wrap justify-center md:justify-start gap-2">
            <span className={`text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
              profile?.role === 'admin' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'
            }`}>
              {profile?.role}
            </span>
            <span className="text-xs px-3 py-1 rounded-full font-medium bg-gray-50 text-gray-500 border border-gray-100">
              Joined {new Date(profile?.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          {profile?.role === 'admin' && (
            <Link href="/admin">
              <Button className="bg-black hover:bg-gray-800 text-white rounded-xl h-12 px-6 flex items-center gap-2">
                <Shield className="w-4 h-4" />
                Admin Panel
              </Button>
            </Link>
          )}
          <Button variant="outline" className="rounded-xl h-12 px-6 flex items-center gap-2 border-gray-200">
            <Settings className="w-4 h-4" />
            Edit Profile
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-all">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-6">
            <CardTitle className="text-lg flex items-center gap-2">
              <BookMarked className="w-5 h-5 text-blue-500" />
              Saved Posts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 text-center text-gray-400">
            <p className="mb-4">You haven't saved any posts yet.</p>
            <Link href="/">
              <Button variant="ghost" className="text-blue-600 hover:bg-blue-50 rounded-xl">Browse Blog</Button>
            </Link>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm overflow-hidden group hover:shadow-md transition-all">
          <CardHeader className="bg-gray-50/50 border-b border-gray-100 p-6">
            <CardTitle className="text-lg flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-purple-500" />
              Your Comments
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 text-center text-gray-400">
            <p className="mb-4">Your comment history will appear here.</p>
            <Button variant="ghost" disabled className="rounded-xl">Coming Soon</Button>
          </CardContent>
        </Card>
      </div>

      {profile?.role !== 'admin' && (
        <div className="bg-orange-50 border border-orange-100 p-6 rounded-3xl flex items-center gap-4 animate-in slide-in-from-top-2 duration-700">
          <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
            <Shield className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="font-bold text-orange-900">Posting Restricted</h3>
            <p className="text-sm text-orange-700 opacity-80">Currently, only administrators can publish new blog posts. Stay tuned for updates!</p>
          </div>
        </div>
      )}
    </div>
  )
}
