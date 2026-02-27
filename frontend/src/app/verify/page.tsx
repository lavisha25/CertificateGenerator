'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Award, Search, QrCode, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'

export default function VerifyPage() {
    const [certificateId, setCertificateId] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter()

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!certificateId.trim()) return

        setIsLoading(true)
        router.push(`/verify/${certificateId.trim().toUpperCase()}`)
    }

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

                    <Link href="/">
                        <Button variant="ghost" className="text-gray-300 hover:text-white">
                            <ArrowLeft className="w-4 h-4 mr-2" />
                            Back to Home
                        </Button>
                    </Link>
                </div>
            </nav>

            {/* Main Content */}
            <div className="flex-1 flex items-center justify-center px-4 py-12">
                {/* Background decorations */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/30 rounded-full blur-[100px]" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px]" />

                <motion.div
                    className="w-full max-w-lg relative z-10"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div className="text-center mb-8">
                        <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                            className="w-20 h-20 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-6 glow"
                        >
                            <Search className="w-10 h-10 text-white" />
                        </motion.div>
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
                            Verify Certificate
                        </h1>
                        <p className="text-gray-400">
                            Enter the certificate ID or scan the QR code to verify authenticity
                        </p>
                    </div>

                    <Card glass>
                        <CardContent className="pt-6">
                            <form onSubmit={handleVerify} className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-gray-300">
                                        Certificate ID
                                    </label>
                                    <div className="relative">
                                        <Input
                                            type="text"
                                            placeholder="e.g., CERT-2024-ABC123"
                                            value={certificateId}
                                            onChange={(e) => setCertificateId(e.target.value)}
                                            className="h-12 text-lg uppercase bg-white/5 border-white/10 text-white placeholder:text-gray-500"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        The certificate ID can be found at the bottom of the certificate
                                    </p>
                                </div>

                                <Button
                                    type="submit"
                                    variant="gradient"
                                    size="lg"
                                    className="w-full"
                                    disabled={isLoading || !certificateId.trim()}
                                >
                                    {isLoading ? (
                                        <span className="flex items-center gap-2">
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                            />
                                            Verifying...
                                        </span>
                                    ) : (
                                        <>
                                            <Search className="w-5 h-5 mr-2" />
                                            Verify Certificate
                                        </>
                                    )}
                                </Button>
                            </form>

                            <div className="mt-6 pt-6 border-t border-white/10">
                                <div className="flex items-center gap-4">
                                    <div className="flex-1 h-px bg-white/10" />
                                    <span className="text-sm text-gray-500">or</span>
                                    <div className="flex-1 h-px bg-white/10" />
                                </div>

                                <div className="mt-6 text-center">
                                    <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-3">
                                        <QrCode className="w-8 h-8 text-gray-400" />
                                    </div>
                                    <p className="text-sm text-gray-400">
                                        Scan the QR code on the certificate
                                        <br />
                                        <span className="text-gray-500">Camera scanning coming soon</span>
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        Having trouble? Contact the issuing organization for assistance.
                    </p>
                </motion.div>
            </div>
        </div>
    )
}
