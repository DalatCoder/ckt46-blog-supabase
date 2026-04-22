import { createClient } from '@/lib/supabase/server'
import { 
  FileText, 
  MessageSquare, 
  Users, 
  FolderTree,
  ArrowUpRight,
  TrendingUp
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function AdminDashboard() {
  const supabase = await createClient()

  // Fetch stats
  const [
    { count: postsCount },
    { count: commentsCount },
    { count: usersCount },
    { count: categoriesCount }
  ] = await Promise.all([
    supabase.from('posts').select('*', { count: 'exact', head: true }),
    supabase.from('comments').select('*', { count: 'exact', head: true }),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true })
  ])

  const stats = [
    { 
      label: 'Total Posts', 
      value: postsCount || 0, 
      icon: FileText, 
      color: 'text-blue-600', 
      bg: 'bg-blue-100',
      trend: '+12%'
    },
    { 
      label: 'Total Comments', 
      value: commentsCount || 0, 
      icon: MessageSquare, 
      color: 'text-purple-600', 
      bg: 'bg-purple-100',
      trend: '+5%'
    },
    { 
      label: 'Total Users', 
      value: usersCount || 0, 
      icon: Users, 
      color: 'text-green-600', 
      bg: 'bg-green-100',
      trend: '+18%'
    },
    { 
      label: 'Categories', 
      value: categoriesCount || 0, 
      icon: FolderTree, 
      color: 'text-orange-600', 
      bg: 'bg-orange-100',
      trend: '+2'
    },
  ]

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Dashboard Overview</h1>
        <p className="text-gray-500">Welcome back to the Admin Control Panel. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-none shadow-sm hover:shadow-md transition-shadow group overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{stat.label}</CardTitle>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-lg group-hover:scale-110 transition-transform`}>
                <stat.icon className="w-5 h-5" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
              <div className="flex items-center gap-1 mt-2 text-xs font-medium text-green-600 bg-green-50 w-fit px-2 py-1 rounded-full">
                <TrendingUp className="w-3 h-3" />
                {stat.trend} from last month
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Placeholder for Recent Activity */}
        <Card className="border-none shadow-sm h-[400px]">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              Recent Activity
              <span className="text-xs font-normal text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Live</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center justify-center text-gray-400 h-full -mt-8">
            <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
              <ArrowUpRight className="w-8 h-8 opacity-20" />
            </div>
            <p>Activity logs will appear here as they happen.</p>
          </CardContent>
        </Card>

        {/* Placeholder for Quick Actions */}
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-black hover:text-white rounded-xl transition-all group">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-blue-500 group-hover:text-white" />
                <span className="font-medium">Create New Blog Post</span>
              </div>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-black hover:text-white rounded-xl transition-all group">
              <div className="flex items-center gap-3">
                <FolderTree className="w-5 h-5 text-orange-500 group-hover:text-white" />
                <span className="font-medium">Add New Category</span>
              </div>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
            <button className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-black hover:text-white rounded-xl transition-all group">
              <div className="flex items-center gap-3">
                <Users className="w-5 h-5 text-green-500 group-hover:text-white" />
                <span className="font-medium">Manage User Permissions</span>
              </div>
              <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
