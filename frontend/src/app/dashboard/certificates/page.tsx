'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import {
    FileText,
    Search,
    Download,
    ExternalLink,
    Eye,
    Filter
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/providers/auth-provider'
import { certificateApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

export default function CertificatesPage() {
    const { user } = useAuth()
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)

    const isIssuer = user?.role === 'issuer' || user?.role === 'super_admin'

    const { data, isLoading, refetch } = useQuery({
        queryKey: ['certificates', page, search, isIssuer],
        queryFn: async () => {
            const params = { page, limit: 10, search: search || undefined }
            if (isIssuer) {
                const res = await certificateApi.getOrganization(params)
                return res.data.data
            } else {
                const res = await certificateApi.getMy(params)
                return res.data.data
            }
        },
    })

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault()
        setPage(1)
        refetch()
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">Active</span>
            case 'revoked':
                return <span className="px-2 py-1 text-xs rounded-full bg-red-500/20 text-red-400">Revoked</span>
            case 'expired':
                return <span className="px-2 py-1 text-xs rounded-full bg-orange-500/20 text-orange-400">Expired</span>
            default:
                return null
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">
                        {isIssuer ? 'All Certificates' : 'My Certificates'}
                    </h1>
                    <p className="text-gray-400">
                        {isIssuer ? 'Manage all issued certificates' : 'View your received certificates'}
                    </p>
                </div>
                {isIssuer && (
                    <Link href="/dashboard/issue">
                        <Button variant="gradient">
                            <FileText className="w-4 h-4 mr-2" />
                            Issue New
                        </Button>
                    </Link>
                )}
            </div>

            {/* Search & Filter */}
            <Card glass>
                <CardContent className="py-4">
                    <form onSubmit={handleSearch} className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                            <Input
                                placeholder="Search by name, email, course, or certificate ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-10 bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <Button type="submit" variant="secondary">
                            Search
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Certificates Table */}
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
                    ) : data?.certificates?.length ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-white/10">
                                            <th className="text-left p-4 text-gray-400 font-medium">Certificate ID</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Holder</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Course</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Date</th>
                                            <th className="text-left p-4 text-gray-400 font-medium">Status</th>
                                            <th className="text-right p-4 text-gray-400 font-medium">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {data.certificates.map((cert: any) => (
                                            <motion.tr
                                                key={cert._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                                            >
                                                <td className="p-4">
                                                    <span className="font-mono text-purple-400">{cert.certificateId}</span>
                                                </td>
                                                <td className="p-4">
                                                    <div className="text-white font-medium">{cert.holder?.name}</div>
                                                    <div className="text-sm text-gray-500">{cert.holder?.email}</div>
                                                </td>
                                                <td className="p-4 text-gray-300">{cert.course}</td>
                                                <td className="p-4 text-gray-400">{formatDate(cert.issueDate)}</td>
                                                <td className="p-4">{getStatusBadge(cert.status)}</td>
                                                <td className="p-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={`/dashboard/certificates/${cert.certificateId}`}>
                                                            <Button variant="ghost" size="sm">
                                                                <Eye className="w-4 h-4" />
                                                            </Button>
                                                        </Link>
                                                        <Link href={`/verify/${cert.certificateId}`} target="_blank">
                                                            <Button variant="ghost" size="sm">
                                                                <ExternalLink className="w-4 h-4" />
                                                            </Button>
                                                        </Link>
                                                    </div>
                                                </td>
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
                            <FileText className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-white mb-2">No certificates found</h3>
                            <p className="text-gray-400 mb-4">
                                {isIssuer
                                    ? "You haven't issued any certificates yet."
                                    : "You don't have any certificates yet."}
                            </p>
                            {isIssuer && (
                                <Link href="/dashboard/issue">
                                    <Button variant="gradient">Issue First Certificate</Button>
                                </Link>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
