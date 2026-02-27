'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import {
    Award,
    FileText,
    Users,
    CheckCircle,
    TrendingUp,
    ArrowUpRight,
    AlertTriangle,
    XCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/providers/auth-provider'
import { adminApi } from '@/lib/api'
import { formatRelativeDate } from '@/lib/utils'

interface Analytics {
    overview: {
        totalCertificates: number
        activeCertificates: number
        revokedCertificates: number
        totalTemplates: number
        totalUsers: number
    }
    verificationStats: {
        total: number
        valid: number
        invalid: number
        tampered: number
        revoked: number
        todayCount: number
    }
    recentCertificates: any[]
    dailyStats: { date: string; count: number }[]
}

const statCards = [
    { key: 'totalCertificates', label: 'Total Certificates', icon: FileText, color: 'from-violet-500 to-purple-500' },
    { key: 'activeCertificates', label: 'Active Certificates', icon: CheckCircle, color: 'from-green-500 to-emerald-500' },
    { key: 'revokedCertificates', label: 'Revoked', icon: XCircle, color: 'from-red-500 to-pink-500' },
    { key: 'totalUsers', label: 'Users', icon: Users, color: 'from-blue-500 to-cyan-500' },
]

export default function DashboardPage() {
    const { user } = useAuth()
    const [analytics, setAnalytics] = useState<Analytics | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        fetchAnalytics()
    }, [])

    const fetchAnalytics = async () => {
        try {
            const response = await adminApi.getAnalytics()
            setAnalytics(response.data.data)
        } catch (error) {
            console.error('Failed to fetch analytics:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const isIssuer = user?.role === 'issuer' || user?.role === 'super_admin'

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        Welcome back, {user?.name?.split(' ')[0]}!
                    </h1>
                    <p className="text-gray-400">
                        Here's what's happening with your certificates
                    </p>
                </div>
                {isIssuer && (
                    <Link href="/dashboard/issue">
                        <Button variant="gradient" size="lg">
                            <Award className="w-5 h-5 mr-2" />
                            Issue Certificate
                        </Button>
                    </Link>
                )}
            </div>

            {/* Stats Cards */}
            {isIssuer && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat, index) => (
                        <motion.div
                            key={stat.key}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card glass className="overflow-hidden">
                                <CardContent className="p-6">
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center`}>
                                            <stat.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <span className="text-gray-500 text-sm">
                                            <TrendingUp className="w-4 h-4 inline mr-1" />
                                            +12%
                                        </span>
                                    </div>
                                    <div className="text-3xl font-bold text-white mb-1">
                                        {isLoading ? (
                                            <div className="w-16 h-8 bg-white/10 rounded animate-pulse" />
                                        ) : (
                                            analytics?.overview[stat.key as keyof typeof analytics.overview] || 0
                                        )}
                                    </div>
                                    <div className="text-gray-400 text-sm">{stat.label}</div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Verification Stats */}
                {isIssuer && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                    >
                        <Card glass>
                            <CardHeader>
                                <CardTitle className="text-white flex items-center gap-2">
                                    <CheckCircle className="w-5 h-5 text-green-500" />
                                    Verification Statistics
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 rounded-lg bg-green-500/10 border border-green-500/20">
                                        <div className="text-2xl font-bold text-green-500">
                                            {analytics?.verificationStats.valid || 0}
                                        </div>
                                        <div className="text-sm text-gray-400">Valid</div>
                                    </div>
                                    <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                                        <div className="text-2xl font-bold text-red-500">
                                            {analytics?.verificationStats.invalid || 0}
                                        </div>
                                        <div className="text-sm text-gray-400">Invalid</div>
                                    </div>
                                    <div className="p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                        <div className="text-2xl font-bold text-yellow-500">
                                            {analytics?.verificationStats.tampered || 0}
                                        </div>
                                        <div className="text-sm text-gray-400">Tampered</div>
                                    </div>
                                    <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/20">
                                        <div className="text-2xl font-bold text-purple-500">
                                            {analytics?.verificationStats.todayCount || 0}
                                        </div>
                                        <div className="text-sm text-gray-400">Today</div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>
                )}

                {/* Recent Certificates */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className={isIssuer ? '' : 'lg:col-span-2'}
                >
                    <Card glass>
                        <CardHeader>
                            <CardTitle className="text-white flex items-center justify-between">
                                <span className="flex items-center gap-2">
                                    <FileText className="w-5 h-5 text-purple-500" />
                                    Recent Certificates
                                </span>
                                <Link href="/dashboard/certificates">
                                    <Button variant="ghost" size="sm" className="text-purple-400 hover:text-purple-300">
                                        View all
                                        <ArrowUpRight className="w-4 h-4 ml-1" />
                                    </Button>
                                </Link>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {isLoading ? (
                                <div className="space-y-3">
                                    {[1, 2, 3].map((i) => (
                                        <div key={i} className="h-16 bg-white/5 rounded-lg animate-pulse" />
                                    ))}
                                </div>
                            ) : analytics?.recentCertificates?.length ? (
                                <div className="space-y-3">
                                    {analytics.recentCertificates.map((cert: any) => (
                                        <Link
                                            key={cert._id}
                                            href={`/dashboard/certificates/${cert.certificateId}`}
                                            className="block p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <div className="font-medium text-white">{cert.holder?.name}</div>
                                                    <div className="text-sm text-gray-400">{cert.course}</div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="text-sm font-mono text-purple-400">{cert.certificateId}</div>
                                                    <div className="text-xs text-gray-500">{formatRelativeDate(cert.createdAt)}</div>
                                                </div>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    No certificates yet
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </div>

            {/* Quick Actions */}
            {isIssuer && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                >
                    <Card glass>
                        <CardHeader>
                            <CardTitle className="text-white">Quick Actions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <Link href="/dashboard/issue">
                                    <div className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-center cursor-pointer">
                                        <Award className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                                        <div className="text-white font-medium">Issue Certificate</div>
                                    </div>
                                </Link>
                                <Link href="/dashboard/bulk-issue">
                                    <div className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-center cursor-pointer">
                                        <FileText className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                                        <div className="text-white font-medium">Bulk Issue</div>
                                    </div>
                                </Link>
                                <Link href="/dashboard/templates">
                                    <div className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-center cursor-pointer">
                                        <Award className="w-8 h-8 text-green-400 mx-auto mb-2" />
                                        <div className="text-white font-medium">Templates</div>
                                    </div>
                                </Link>
                                <Link href="/verify">
                                    <div className="p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-colors text-center cursor-pointer">
                                        <CheckCircle className="w-8 h-8 text-orange-400 mx-auto mb-2" />
                                        <div className="text-white font-medium">Verify</div>
                                    </div>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </div>
    )
}
