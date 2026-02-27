'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { Award, CheckCircle, XCircle, AlertTriangle, Clock, ArrowLeft, Download, ExternalLink, User, Calendar, Building, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { verifyApi } from '@/lib/api'
import { formatDate } from '@/lib/utils'

type VerificationStatus = 'loading' | 'valid' | 'invalid' | 'tampered' | 'revoked' | 'expired' | 'not_found'

interface CertificateData {
    certificateId: string
    holderName: string
    course: string
    organizationName: string
    issueDate: string
    expiryDate?: string
    qrCode: string
}

interface VerificationResult {
    status: VerificationStatus
    certificate?: CertificateData
    message: string
}

const statusConfig = {
    valid: {
        icon: CheckCircle,
        color: 'text-green-500',
        bgColor: 'bg-green-500/10',
        borderColor: 'border-green-500/30',
        glowClass: 'verified-glow',
        title: 'Certificate Verified',
        subtitle: 'This certificate is authentic and valid',
    },
    invalid: {
        icon: XCircle,
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        glowClass: 'invalid-glow',
        title: 'Invalid Certificate',
        subtitle: 'This certificate could not be verified',
    },
    tampered: {
        icon: AlertTriangle,
        color: 'text-yellow-500',
        bgColor: 'bg-yellow-500/10',
        borderColor: 'border-yellow-500/30',
        glowClass: 'tampered-glow',
        title: 'Certificate Tampered',
        subtitle: 'WARNING: This certificate has been modified',
    },
    revoked: {
        icon: XCircle,
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        glowClass: 'invalid-glow',
        title: 'Certificate Revoked',
        subtitle: 'This certificate has been revoked by the issuer',
    },
    expired: {
        icon: Clock,
        color: 'text-orange-500',
        bgColor: 'bg-orange-500/10',
        borderColor: 'border-orange-500/30',
        glowClass: '',
        title: 'Certificate Expired',
        subtitle: 'This certificate is no longer valid',
    },
    not_found: {
        icon: XCircle,
        color: 'text-red-500',
        bgColor: 'bg-red-500/10',
        borderColor: 'border-red-500/30',
        glowClass: 'invalid-glow',
        title: 'Certificate Not Found',
        subtitle: 'No certificate exists with this ID',
    },
    loading: {
        icon: null,
        color: '',
        bgColor: '',
        borderColor: '',
        glowClass: '',
        title: '',
        subtitle: '',
    },
}

export default function VerifyResultPage() {
    const params = useParams()
    const certificateId = params.id as string
    const [result, setResult] = useState<VerificationResult | null>(null)
    const [status, setStatus] = useState<VerificationStatus>('loading')

    useEffect(() => {
        verify()
    }, [certificateId])

    const verify = async () => {
        try {
            const response = await verifyApi.verify(certificateId)
            const data = response.data.data
            setResult(data)
            setStatus(data.status)
        } catch (error: any) {
            setResult({
                status: 'invalid',
                message: error.response?.data?.message || 'Verification failed',
            })
            setStatus('invalid')
        }
    }

    const config = statusConfig[status]
    const StatusIcon = config.icon

    return (
        <div className="min-h-screen animated-bg flex flex-col">
            {/* Navigation */}
            <nav className="glass border-b border-white/10">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                            <Award className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">CertifyPro</span>
                    </Link>

                    <Link href="/verify">
                        <Button variant="ghost" className="text-gray-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Verify Another
                        </Button>
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center px-4 py-12">
                <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/30 rounded-full blur-[100px]" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px]" />

                <motion.div
                    className="w-full max-w-lg relative z-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    {status === 'loading' ? (
                        <div className="text-center py-20">
                            <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                className="w-16 h-16 border-4 border-purple-500/30 border-t-purple-500 rounded-full mx-auto mb-6"
                            />
                            <h2 className="text-xl font-semibold text-white mb-2">Verifying Certificate</h2>
                            <p className="text-gray-400">Please wait while we verify the authenticity...</p>
                        </div>
                    ) : (
                        <>
                            {/* Status Badge */}
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                                className="text-center mb-8"
                            >
                                <div className={`w-24 h-24 rounded-3xl ${config.bgColor} ${config.borderColor} border-2 flex items-center justify-center mx-auto mb-6 ${config.glowClass}`}>
                                    {StatusIcon && <StatusIcon className={`w-12 h-12 ${config.color}`} />}
                                </div>
                                <h1 className={`text-3xl font-bold mb-2 ${config.color}`}>
                                    {config.title}
                                </h1>
                                <p className="text-gray-400">{config.subtitle}</p>
                            </motion.div>

                            {/* Certificate Details */}
                            {result?.certificate && (
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.3 }}
                                >
                                    <Card glass className={`${config.borderColor} border-2`}>
                                        <CardContent className="pt-6">
                                            <div className="text-center mb-6">
                                                <div className="text-sm text-gray-500 mb-1">Certificate ID</div>
                                                <div className="text-lg font-mono font-bold text-white">
                                                    {result.certificate.certificateId}
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                                                    <User className="w-5 h-5 text-purple-400" />
                                                    <div>
                                                        <div className="text-xs text-gray-500">Holder Name</div>
                                                        <div className="text-white font-medium">{result.certificate.holderName}</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                                                    <FileText className="w-5 h-5 text-purple-400" />
                                                    <div>
                                                        <div className="text-xs text-gray-500">Course / Event</div>
                                                        <div className="text-white font-medium">{result.certificate.course}</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                                                    <Building className="w-5 h-5 text-purple-400" />
                                                    <div>
                                                        <div className="text-xs text-gray-500">Issued By</div>
                                                        <div className="text-white font-medium">{result.certificate.organizationName}</div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                                                    <Calendar className="w-5 h-5 text-purple-400" />
                                                    <div>
                                                        <div className="text-xs text-gray-500">Issue Date</div>
                                                        <div className="text-white font-medium">{formatDate(result.certificate.issueDate)}</div>
                                                    </div>
                                                </div>

                                                {result.certificate.expiryDate && (
                                                    <div className="flex items-center gap-3 p-3 rounded-lg bg-white/5">
                                                        <Clock className="w-5 h-5 text-orange-400" />
                                                        <div>
                                                            <div className="text-xs text-gray-500">Expiry Date</div>
                                                            <div className="text-white font-medium">{formatDate(result.certificate.expiryDate)}</div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>

                                            {result.certificate.qrCode && (
                                                <div className="mt-6 pt-6 border-t border-white/10 text-center">
                                                    <img
                                                        src={result.certificate.qrCode}
                                                        alt="Certificate QR Code"
                                                        className="w-32 h-32 mx-auto rounded-lg"
                                                    />
                                                    <p className="text-sm text-gray-500 mt-2">Scan to verify</p>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            )}

                            {/* Message */}
                            {result?.message && (
                                <motion.p
                                    className="text-center text-gray-400 mt-6"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.4 }}
                                >
                                    {result.message}
                                </motion.p>
                            )}

                            {/* Actions */}
                            <motion.div
                                className="flex gap-4 mt-8"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                            >
                                <Link href="/verify" className="flex-1">
                                    <Button variant="glass" className="w-full">
                                        Verify Another
                                    </Button>
                                </Link>
                                <Link href="/" className="flex-1">
                                    <Button variant="gradient" className="w-full">
                                        Go Home
                                    </Button>
                                </Link>
                            </motion.div>
                        </>
                    )}
                </motion.div>
            </div>
        </div>
    )
}
