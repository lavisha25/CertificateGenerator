import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/providers/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
    title: 'CertifyPro - Certificate Generator & Verification System',
    description: 'Professional Certificate Generator & Public Verification Platform for colleges, institutes, and organizations. Secure certificate issuing with tamper-proof verification.',
    keywords: ['certificate', 'verification', 'authentication', 'digital certificates', 'credential verification'],
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className="dark">
            <body className={inter.className}>
                <Providers>
                    {children}
                    <Toaster />
                </Providers>
            </body>
        </html>
    )
}
