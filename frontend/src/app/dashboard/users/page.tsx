'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
    Users,
    Search,
    Shield,
    Ban,
    CheckCircle,
    MoreVertical
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/providers/auth-provider'
import { adminApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

export default function UsersPage() {
    const { user: currentUser } = useAuth()
    const { toast } = useToast()
    const queryClient = useQueryClient()
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [roleFilter, setRoleFilter] = useState<string>('')

    const isSuperAdmin = currentUser?.role === 'super_admin'

    const { data, isLoading } = useQuery({
        queryKey: ['users', page, search, roleFilter],
        queryFn: async () => {
            const res = await adminApi.getUsers({
                page,
                limit: 20,
                search: search || undefined,
                role: roleFilter || undefined
            })
            return res.data.data
        },
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => adminApi.updateUser(id, data),
        onSuccess: () => {
            toast({ title: 'User updated', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['users'] })
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to update user',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const getRoleBadge = (role: string) => {
        const styles: Record<string, string> = {
            super_admin: 'bg-purple-500/20 text-purple-400',
            issuer: 'bg-blue-500/20 text-blue-400',
            user: 'bg-gray-500/20 text-gray-400',
        }
        return (
            <span className={`px-2 py-1 rounded-full text-xs capitalize ${styles[role] || ''}`}>
                {role.replace('_', ' ')}
            </span>
        )
    }

    const getStatusBadge = (status: string) => {
        return status === 'active' ? (
            <span className="flex items-center gap-1 text-green-400 text-sm">
                <CheckCircle className="w-4 h-4" />
                Active
            </span>
        ) : (
            <span className="flex items-center gap-1 text-red-400 text-sm">
                <Ban className="w-4 h-4" />
                Suspended
            </span>
        )
    }

    const toggleStatus = (userId: string, currentStatus: string) => {
        updateMutation.mutate({
            id: userId,
            data: { status: currentStatus === 'active' ? 'suspended' : 'active' }
        })
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-white mb-2">Users</h1>
                <p className="text-gray-400">Manage user accounts and permissions</p>
            </div>

            {/* Filters */}
            <Card glass>
                <CardContent className="py-4">
                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <Input
                                placeholder="Search by name or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                            <SelectTrigger className="w-40 bg-white/5 border-white/10 text-white">
                                <SelectValue placeholder="All roles" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="">All roles</SelectItem>
                                <SelectItem value="super_admin">Super Admin</SelectItem>
                                <SelectItem value="issuer">Issuer</SelectItem>
                                <SelectItem value="user">User</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="secondary" onClick={() => setPage(1)}>
                            Search
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Users Table */}
            <Card glass>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="p-8 text-center">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-10 h-10 border-3 border-purple-500/30 border-t-purple-500 rounded-full mx-auto"
                            />
                        </div>
                    ) : data?.users?.length ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/10">
                                            <th className="text-left p-4 text-gray-400 font-medium">User</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Role</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Organization</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Joined</th>
                                            {isSuperAdmin && (
                                                <th className="text-right p-4 text-gray-400 font-medium">Actions</th>
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.users.map((user: any) => (
                                            <motion.tr
                                                key={user._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                            >
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white font-semibold">
                                                            {user.name?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-white">{user.name}</div>
                                                            <div className="text-sm text-gray-500">{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">{getRoleBadge(user.role)}</td>
                                                <td className="p-4 text-gray-300">{user.organization?.name || '—'}</td>
                                                <td className="p-4">{getStatusBadge(user.status)}</td>
                                                <td className="p-4 text-gray-400">{formatDate(user.createdAt)}</td>
                                                {isSuperAdmin && (
                                                    <td className="p-4 text-right">
                                                        {user._id !== currentUser?.id && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => toggleStatus(user._id, user.status)}
                                                            >
                                                                {user.status === 'active' ? (
                                                                    <Ban className="w-4 h-4 text-red-400" />
                                                                ) : (
                                                                    <CheckCircle className="w-4 h-4 text-green-400" />
                                                                )}
                                                            </Button>
                                                        )}
                                                    </td>
                                                )}
                                            </motion.tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            {data.pages > 1 && (
                                <div className="flex items-center justify-between p-4 border-t border-white/10">
                                    <div className="text-sm text-gray-400">
                                        Page {page} of {data.pages} ({data.total} total)
                                    </div>
                                    <div className="flex gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={page === 1}
                                            onClick={() => setPage(p => p - 1)}
                                        >
                                            Previous
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            disabled={page === data.pages}
                                            onClick={() => setPage(p => p + 1)}
                                        >
                                            Next
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="p-12 text-center">
                            <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-white mb-2">No users found</h3>
                            <p className="text-gray-400">
                                Try adjusting your search or filters
                            </p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
