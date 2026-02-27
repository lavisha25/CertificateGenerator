'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
    ArrowLeft,
    User,
    Mail,
    Calendar,
    Building,
    FileText,
    Download,
    ExternalLink,
    Ban,
    CheckCircle,
    XCircle,
    Clock,
    QrCode
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/providers/auth-provider'
import { certificateApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { useToast } from '@/hooks/use-toast'

export default function CertificateDetailPage() {
    const params = useParams()
    const router = useRouter()
    const { user } = useAuth()
    const { toast } = useToast()
    const queryClient = useQueryClient()
    const certificateId = params.id as string
    const [showRevokeDialog, setShowRevokeDialog] = useState(false)
    const [revokeReason, setRevokeReason] = useState('')

    const isIssuer = user?.role === 'issuer' || user?.role === 'super_admin'

    const { data: certificate, isLoading, error } = useQuery({
        queryKey: ['certificate', certificateId],
        queryFn: async () => {
            const res = await certificateApi.getById(certificateId)
            return res.data.data.certificate
        },
    })

    const revokeMutation = useMutation({
        mutationFn: () => certificateApi.revoke(certificateId, revokeReason),
        onSuccess: () => {
            toast({ title: 'Certificate revoked', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['certificate', certificateId] })
            setShowRevokeDialog(false)
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to revoke',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const reactivateMutation = useMutation({
        mutationFn: () => certificateApi.reactivate(certificateId),
        onSuccess: () => {
            toast({ title: 'Certificate reactivated', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['certificate', certificateId] })
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to reactivate',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const getStatusBadge = () => {
        switch (certificate?.status) {
            case 'active':
                return (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-green-500/20 text-green-400">
                        <CheckCircle className="w-5 h-5" />
                        Active
                    </div>
                )
            case 'revoked':
                return (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/20 text-red-400">
                        <XCircle className="w-5 h-5" />
                        Revoked
                    </div>
                )
            case 'expired':
                return (
                    <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-orange-500/20 text-orange-400">
                        <Clock className="w-5 h-5" />
                        Expired
                    </div>
                )
            default:
                return null
        }
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-12 h-12 border-4 border-purple-500/30 border-t-purple-500 rounded-full"
                />
            </div>
        )
    }

    if (error || !certificate) {
        return (
            <div className="text-center py-20">
                <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Certificate Not Found</h2>
                <p className="text-gray-400 mb-6">The certificate you're looking for doesn't exist.</p>
                <Link href="/dashboard/certificates">
                    <Button variant="gradient">Back to Certificates</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Back Button */}
            <Link
                href="/dashboard/certificates"
                className="inline-flex items-center text-gray-400 hover:text-white transition-colors"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Certificates
            </Link>

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Certificate Details</h1>
                    <p className="font-mono text-purple-400">{certificate.certificateId}</p>
                </div>
                {getStatusBadge()}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Details */}
                <div className="lg:col-span-2 space-y-6">
                    <Card glass>
                        <CardHeader>
                            <CardTitle className="text-white">Certificate Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                <User className="w-6 h-6 text-purple-400" />
                                <div>
                                    <div className="text-sm text-gray-500">Holder Name</div>
                                    <div className="text-lg font-medium text-white">{certificate.holder?.name}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                <Mail className="w-6 h-6 text-purple-400" />
                                <div>
                                    <div className="text-sm text-gray-500">Email</div>
                                    <div className="text-lg font-medium text-white">{certificate.holder?.email}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                <FileText className="w-6 h-6 text-purple-400" />
                                <div>
                                    <div className="text-sm text-gray-500">Course / Event</div>
                                    <div className="text-lg font-medium text-white">{certificate.course}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                <Building className="w-6 h-6 text-purple-400" />
                                <div>
                                    <div className="text-sm text-gray-500">Issuing Organization</div>
                                    <div className="text-lg font-medium text-white">{certificate.organization?.name}</div>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                <Calendar className="w-6 h-6 text-purple-400" />
                                <div>
                                    <div className="text-sm text-gray-500">Issue Date</div>
                                    <div className="text-lg font-medium text-white">{formatDate(certificate.issueDate)}</div>
                                </div>
                            </div>

                            {certificate.expiryDate && (
                                <div className="flex items-center gap-4 p-4 rounded-lg bg-white/5">
                                    <Clock className="w-6 h-6 text-orange-400" />
                                    <div>
                                        <div className="text-sm text-gray-500">Expiry Date</div>
                                        <div className="text-lg font-medium text-white">{formatDate(certificate.expiryDate)}</div>
                                    </div>
                                </div>
                            )}

                            {certificate.status === 'revoked' && certificate.revokedReason && (
                                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                                    <div className="text-sm text-red-400 mb-1">Revocation Reason</div>
                                    <div className="text-white">{certificate.revokedReason}</div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    {isIssuer && (
                        <Card glass>
                            <CardHeader>
                                <CardTitle className="text-white">Actions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="flex flex-wrap gap-4">
                                    <Link href={`/verify/${certificate.certificateId}`} target="_blank">
                                        <Button variant="secondary">
                                            <ExternalLink className="w-4 h-4 mr-2" />
                                            View Public Page
                                        </Button>
                                    </Link>

                                    {certificate.status === 'active' ? (
                                        <Button
                                            variant="destructive"
                                            onClick={() => setShowRevokeDialog(true)}
                                        >
                                            <Ban className="w-4 h-4 mr-2" />
                                            Revoke Certificate
                                        </Button>
                                    ) : certificate.status === 'revoked' && (
                                        <Button
                                            variant="gradient"
                                            onClick={() => reactivateMutation.mutate()}
                                            disabled={reactivateMutation.isPending}
                                        >
                                            <CheckCircle className="w-4 h-4 mr-2" />
                                            Reactivate
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>

                {/* QR Code */}
                <div>
                    <Card glass>
                        <CardHeader>
                            <CardTitle className="text-white flex items-center gap-2">
                                <QrCode className="w-5 h-5" />
                                Verification QR
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-center">
                            {certificate.qrCode ? (
                                <img
                                    src={certificate.qrCode}
                                    alt="Certificate QR Code"
                                    className="w-48 h-48 mx-auto rounded-lg bg-white p-2"
                                />
                            ) : (
                                <div className="w-48 h-48 mx-auto rounded-lg bg-white/5 flex items-center justify-center">
                                    <QrCode className="w-16 h-16 text-gray-600" />
                                </div>
                            )}
                            <p className="text-sm text-gray-400 mt-4">
                                Scan to verify authenticity
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Revoke Dialog */}
            <Dialog open={showRevokeDialog} onOpenChange={setShowRevokeDialog}>
                <DialogContent className="bg-[#0f0f1a] border-white/10">
                    <DialogHeader>
                        <DialogTitle className="text-white">Revoke Certificate</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20">
                            <p className="text-red-400 text-sm">
                                Warning: This action will mark the certificate as revoked. It can be reactivated later.
                            </p>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-300">Reason for Revocation</Label>
                            <Input
                                value={revokeReason}
                                onChange={(e) => setRevokeReason(e.target.value)}
                                placeholder="Enter reason..."
                                className="bg-white/5 border-white/10 text-white"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowRevokeDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => revokeMutation.mutate()}
                            disabled={!revokeReason || revokeMutation.isPending}
                        >
                            Revoke
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
