import { createClient } from '@/lib/supabase/server'
import { Users, Shield, ShieldAlert, Search, User, Mail, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { revalidatePath } from 'next/cache'

export default async function AdminUsersPage() {
  const supabase = await createClient()
  const { data: users } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  async function toggleRole(userId: string, currentRole: string) {
    'use server'
    const supabase = await createClient()
    const newRole = currentRole === 'admin' ? 'user' : 'admin'
    
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)

    if (error) throw new Error(error.message)
    revalidatePath('/admin/users')
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">User Management</h1>
        <p className="text-gray-500">Manage user roles and permissions across the platform.</p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden">
        <CardHeader className="border-b border-gray-50 bg-white">
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input 
                placeholder="Search users..." 
                className="pl-10 rounded-xl border-gray-200 focus:ring-black focus:border-black"
              />
            </div>
            <div className="text-sm text-gray-500 font-medium">
              Total Users: {users?.length || 0}
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50/50 border-b border-gray-100">
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">User</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Role</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider">Joined At</th>
                  <th className="px-6 py-4 font-semibold text-gray-600 text-sm uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 bg-white">
                {users && users.length > 0 ? (
                  users.map((user: any) => (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {user.avatar_url ? (
                            <img src={user.avatar_url} alt="" className="w-10 h-10 rounded-full border border-gray-100 shadow-sm" />
                          ) : (
                            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="font-bold text-gray-900">{user.display_name || 'No Display Name'}</span>
                            <span className="text-xs text-gray-400 font-mono truncate max-w-[200px]">{user.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-bold ${
                          user.role === 'admin' 
                            ? 'bg-red-50 text-red-600' 
                            : 'bg-blue-50 text-blue-600'
                        }`}>
                          {user.role === 'admin' ? <ShieldAlert className="w-3 h-3" /> : <Shield className="w-3 h-3" />}
                          {user.role.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Calendar className="w-4 h-4" />
                          {new Date(user.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <form action={toggleRole.bind(null, user.id, user.role)}>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className={`rounded-lg font-bold transition-all ${
                                user.role === 'admin' 
                                  ? 'hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200' 
                                  : 'hover:bg-red-50 hover:text-red-600 hover:border-red-200'
                              }`}
                            >
                              {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                            </Button>
                          </form>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-400">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
