'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
    Award,
    LayoutDashboard,
    FileText,
    PlusCircle,
    Upload,
    Palette,
    Users,
    Settings,
    ClipboardList,
    BarChart3,
    LogOut,
    ChevronRight
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/auth-provider'

const sidebarItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['super_admin', 'issuer', 'user'] },
    { href: '/dashboard/certificates', icon: FileText, label: 'My Certificates', roles: ['user', 'issuer', 'super_admin'] },
    { href: '/dashboard/issue', icon: PlusCircle, label: 'Issue Certificate', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/bulk-issue', icon: Upload, label: 'Bulk Issue', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/templates', icon: Palette, label: 'Templates', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/manage', icon: ClipboardList, label: 'Manage Certificates', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/users', icon: Users, label: 'Users', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/logs', icon: ClipboardList, label: 'Verification Logs', roles: ['super_admin', 'issuer'] },
    { href: '/dashboard/analytics', icon: BarChart3, label: 'Analytics', roles: ['super_admin', 'issuer'] },
]

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const { user, isLoading, isAuthenticated, logout } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    useEffect(() => {
        if (!isLoading && !isAuthenticated) {
            router.push('/login')
        }
    }, [isLoading, isAuthenticated, router])

    if (isLoading) {
        return (
            <div className="min-h-screen animated-bg flex items-center justify-center">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full"
                />
            </div>
        )
    }

    if (!isAuthenticated) {
        return null
    }

    const filteredItems = sidebarItems.filter(item =>
        user && item.roles.includes(user.role)
    )

    const handleLogout = () => {
        logout()
        router.push('/')
    }

    return (
        <div className="min-h-screen bg-[#0a0a0f] flex">
            {/* Sidebar */}
            <aside className="w-64 fixed left-0 top-0 bottom-0 glass border-r border-white/10 flex flex-col">
                {/* Logo */}
                <div className="p-6 border-b border-white/10">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                            <Award className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">CertifyPro</span>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 overflow-y-auto">
                    <ul className="space-y-1">
                        {filteredItems.map((item) => {
                            const isActive = pathname === item.href
                            return (
                                <li key={item.href}>
                                    <Link
                                        href={item.href}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${isActive
                                                ? 'gradient-primary text-white shadow-lg'
                                                : 'text-gray-400 hover:text-white hover:bg-white/5'
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span className="font-medium">{item.label}</span>
                                        {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                                    </Link>
                                </li>
                            )
                        })}
                    </ul>
                </nav>

                {/* User info */}
                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
                            <div className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</div>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-gray-400 hover:text-white hover:bg-white/5"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Sign Out
                    </Button>
                </div>
            </aside>

            {/* Main content */}
            <main className="flex-1 ml-64 p-8">
                {/* Background decorations */}
                <div className="fixed top-20 right-10 w-72 h-72 bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
                <div className="fixed bottom-20 left-96 w-96 h-96 bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative z-10"
                >
                    {children}
                </motion.div>
            </main>
        </div>
    )
}
