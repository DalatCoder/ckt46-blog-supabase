import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { logout } from '@/app/actions/auth'

export default async function Navbar() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let profile = null
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()
    profile = data
  }

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold text-gray-800 flex items-center gap-2">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">B</span>
          </div>
          Simple Blog
        </Link>
        <div className="flex items-center gap-6">
          {user ? (
            <>
              <div className="flex items-center gap-4">
                {profile?.role === 'admin' && (
                  <Link href="/admin" className="text-sm font-bold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                    Admin
                  </Link>
                )}
                <Link href="/dashboard" className="text-sm font-medium text-gray-600 hover:text-black transition-colors">
                  Dashboard
                </Link>
              </div>
              <div className="h-4 w-[1px] bg-gray-200 hidden sm:block" />
              <form action={logout}>
                <button type="submit" className="text-sm font-medium text-gray-400 hover:text-red-600 transition-colors">
                  Đăng xuất
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium hover:text-blue-600">
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="text-sm font-medium bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
