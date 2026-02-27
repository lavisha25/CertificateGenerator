'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { Shield, Award, QrCode, Lock, CheckCircle, ArrowRight, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5 }
}

const staggerContainer = {
    animate: {
        transition: {
            staggerChildren: 0.1
        }
    }
}

export default function LandingPage() {
    return (
        <div className="min-h-screen animated-bg">
            {/* Navigation */}
            <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                            <Award className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold text-white">CertifyPro</span>
                    </Link>

                    <div className="hidden md:flex items-center gap-8">
                        <Link href="/verify" className="text-gray-300 hover:text-white transition-colors">
                            Verify Certificate
                        </Link>
                        <Link href="/login" className="text-gray-300 hover:text-white transition-colors">
                            Login
                        </Link>
                        <Link href="/register">
                            <Button variant="gradient" size="sm">
                                Get Started
                            </Button>
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 px-4 overflow-hidden">
                {/* Background decorations */}
                <div className="absolute top-20 left-10 w-72 h-72 bg-purple-500/30 rounded-full blur-[100px]" />
                <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-500/20 rounded-full blur-[120px]" />

                <div className="container mx-auto relative z-10">
                    <motion.div
                        className="text-center max-w-4xl mx-auto"
                        initial="initial"
                        animate="animate"
                        variants={staggerContainer}
                    >
                        <motion.div
                            variants={fadeInUp}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
                        >
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            <span className="text-sm text-gray-300">Trusted by 500+ Organizations</span>
                        </motion.div>

                        <motion.h1
                            variants={fadeInUp}
                            className="text-5xl md:text-7xl font-bold mb-6"
                        >
                            <span className="text-white">Issue & Verify</span>
                            <br />
                            <span className="gradient-text">Tamper-Proof Certificates</span>
                        </motion.h1>

                        <motion.p
                            variants={fadeInUp}
                            className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto"
                        >
                            The professional certificate generator and verification platform for
                            colleges, institutes, and organizations. Secure, instant, and globally verifiable.
                        </motion.p>

                        <motion.div
                            variants={fadeInUp}
                            className="flex flex-col sm:flex-row gap-4 justify-center"
                        >
                            <Link href="/register">
                                <Button variant="gradient" size="xl" className="group">
                                    Start Issuing Certificates
                                    <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </Link>
                            <Link href="/verify">
                                <Button variant="glass" size="xl">
                                    <QrCode className="mr-2 w-5 h-5" />
                                    Verify a Certificate
                                </Button>
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* Stats */}
                    <motion.div
                        className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5, duration: 0.6 }}
                    >
                        {[
                            { label: 'Certificates Issued', value: '50K+' },
                            { label: 'Organizations', value: '500+' },
                            { label: 'Verifications', value: '1M+' },
                            { label: 'Uptime', value: '99.9%' },
                        ].map((stat, index) => (
                            <Card key={index} glass className="text-center">
                                <CardContent className="pt-6">
                                    <div className="text-3xl md:text-4xl font-bold gradient-text mb-2">
                                        {stat.value}
                                    </div>
                                    <div className="text-sm text-gray-400">{stat.label}</div>
                                </CardContent>
                            </Card>
                        ))}
                    </motion.div>
                </div>
            </section>

            {/* Features Section */}
            <section className="py-20 px-4">
                <div className="container mx-auto">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl font-bold text-white mb-4">
                            Why Choose CertifyPro?
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Built with enterprise-grade security and modern technology stack
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                icon: <Shield className="w-8 h-8" />,
                                title: 'Tamper-Proof Security',
                                description: 'SHA-256 cryptographic hashing ensures every certificate is verifiable and cannot be forged or modified.',
                            },
                            {
                                icon: <QrCode className="w-8 h-8" />,
                                title: 'Instant QR Verification',
                                description: 'Each certificate comes with a unique QR code for instant public verification anywhere in the world.',
                            },
                            {
                                icon: <Lock className="w-8 h-8" />,
                                title: 'Role-Based Access',
                                description: 'Secure multi-role system with Super Admin, Issuer, and User roles with granular permissions.',
                            },
                        ].map((feature, index) => (
                            <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <Card glass className="h-full hover:border-purple-500/50 transition-colors">
                                    <CardContent className="pt-6">
                                        <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center mb-4 text-white">
                                            {feature.icon}
                                        </div>
                                        <h3 className="text-xl font-semibold text-white mb-2">
                                            {feature.title}
                                        </h3>
                                        <p className="text-gray-400">
                                            {feature.description}
                                        </p>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="py-20 px-4">
                <div className="container mx-auto">
                    <motion.div
                        className="text-center mb-16"
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="text-4xl font-bold text-white mb-4">
                            How It Works
                        </h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Issue and verify certificates in three simple steps
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                step: '01',
                                title: 'Create Template',
                                description: 'Design your certificate template with custom branding, logo, and signature positioning.',
                            },
                            {
                                step: '02',
                                title: 'Issue Certificates',
                                description: 'Enter recipient details or bulk upload via CSV. Each certificate gets a unique ID and secure hash.',
                            },
                            {
                                step: '03',
                                title: 'Instant Verification',
                                description: 'Recipients and verifiers can instantly authenticate certificates via QR code or certificate ID.',
                            },
                        ].map((item, index) => (
                            <motion.div
                                key={index}
                                className="relative"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.15 }}
                            >
                                <div className="text-8xl font-bold text-purple-500/20 absolute -top-8 left-0">
                                    {item.step}
                                </div>
                                <div className="relative z-10 pt-12">
                                    <h3 className="text-xl font-semibold text-white mb-2">
                                        {item.title}
                                    </h3>
                                    <p className="text-gray-400">
                                        {item.description}
                                    </p>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 px-4">
                <div className="container mx-auto">
                    <motion.div
                        className="relative overflow-hidden rounded-3xl gradient-primary p-12 text-center"
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                    >
                        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
                        <div className="relative z-10">
                            <h2 className="text-4xl font-bold text-white mb-4">
                                Ready to Get Started?
                            </h2>
                            <p className="text-white/80 mb-8 max-w-xl mx-auto">
                                Join hundreds of organizations issuing secure, verifiable certificates worldwide.
                            </p>
                            <Link href="/register">
                                <Button variant="secondary" size="xl" className="bg-white text-purple-600 hover:bg-white/90">
                                    Create Free Account
                                    <ArrowRight className="ml-2 w-5 h-5" />
                                </Button>
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-white/10 py-12 px-4">
                <div className="container mx-auto">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                                <Award className="w-5 h-5 text-white" />
                            </div>
                            <span className="font-semibold text-white">CertifyPro</span>
                        </div>
                        <div className="text-gray-400 text-sm">
                            © 2024 CertifyPro. All rights reserved.
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    )
}
