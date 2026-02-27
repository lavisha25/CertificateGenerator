'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from '@tanstack/react-query'
import {
    Upload,
    FileSpreadsheet,
    Download,
    AlertCircle,
    CheckCircle
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { templateApi, certificateApi } from '@/lib/api'

export default function BulkIssuePage() {
    const router = useRouter()
    const { toast } = useToast()
    const [templateId, setTemplateId] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [dragActive, setDragActive] = useState(false)
    const [results, setResults] = useState<any>(null)

    const { data: templates } = useQuery({
        queryKey: ['templates'],
        queryFn: async () => {
            const res = await templateApi.getAll()
            return res.data.data.templates
        },
    })

    const bulkMutation = useMutation({
        mutationFn: async () => {
            if (!file || !templateId) return
            const formData = new FormData()
            formData.append('file', file)
            formData.append('templateId', templateId)
            const res = await certificateApi.bulkIssue(formData)
            return res.data.data
        },
        onSuccess: (data) => {
            setResults(data)
            toast({
                title: 'Bulk issue complete!',
                description: `${data.successCount} certificates issued`,
                variant: 'success',
            })
        },
        onError: (error: any) => {
            toast({
                title: 'Bulk issue failed',
                description: error.response?.data?.message || 'Something went wrong',
                variant: 'destructive',
            })
        },
    })

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true)
        } else if (e.type === 'dragleave') {
            setDragActive(false)
        }
    }

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        if (e.dataTransfer.files?.[0]) {
            setFile(e.dataTransfer.files[0])
        }
    }

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            setFile(e.target.files[0])
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        bulkMutation.mutate()
    }

    const downloadSample = () => {
        const csvContent = 'holderName,holderEmail,course\nJohn Doe,john@example.com,Web Development\nJane Smith,jane@example.com,Data Science'
        const blob = new Blob([csvContent], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'certificate_template.csv'
        a.click()
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="w-16 h-16 rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-500 flex items-center justify-center mx-auto mb-4"
                >
                    <Upload className="w-8 h-8 text-white" />
                </motion.div>
                <h1 className="text-3xl font-bold text-white mb-2">Bulk Issue Certificates</h1>
                <p className="text-gray-400">Upload a CSV file to issue multiple certificates at once</p>
            </div>

            {!results ? (
                <Card glass>
                    <CardContent className="pt-6">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Template Selection */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">Certificate Template</label>
                                <Select value={templateId} onValueChange={setTemplateId}>
                                    <SelectTrigger className="bg-white/5 border-white/10 text-white">
                                        <SelectValue placeholder="Select a template" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {templates?.map((template: any) => (
                                            <SelectItem key={template._id} value={template._id}>
                                                {template.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* File Upload */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-300">CSV File</label>
                                <div
                                    onDragEnter={handleDrag}
                                    onDragLeave={handleDrag}
                                    onDragOver={handleDrag}
                                    onDrop={handleDrop}
                                    className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${dragActive
                                            ? 'border-purple-500 bg-purple-500/10'
                                            : 'border-white/10 hover:border-white/20'
                                        }`}
                                >
                                    <input
                                        type="file"
                                        accept=".csv"
                                        onChange={handleFileChange}
                                        className="hidden"
                                        id="csv-upload"
                                    />
                                    <label htmlFor="csv-upload" className="cursor-pointer">
                                        <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        {file ? (
                                            <div>
                                                <p className="text-white font-medium">{file.name}</p>
                                                <p className="text-sm text-gray-400">Click to change file</p>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-white font-medium">Drag & drop your CSV file</p>
                                                <p className="text-sm text-gray-400">or click to browse</p>
                                            </div>
                                        )}
                                    </label>
                                </div>
                            </div>

                            {/* Download Sample */}
                            <div className="flex items-center gap-2">
                                <Button type="button" variant="ghost" size="sm" onClick={downloadSample}>
                                    <Download className="w-4 h-4 mr-2" />
                                    Download Sample CSV
                                </Button>
                            </div>

                            {/* CSV Format Info */}
                            <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                                <div className="flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-blue-300 font-medium">CSV Format</p>
                                        <p className="text-sm text-blue-400/80 mt-1">
                                            Your CSV must include columns: <code className="text-blue-300">holderName</code>, <code className="text-blue-300">holderEmail</code>, <code className="text-blue-300">course</code>
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Submit */}
                            <Button
                                type="submit"
                                variant="gradient"
                                size="lg"
                                className="w-full"
                                disabled={!file || !templateId || bulkMutation.isPending}
                            >
                                {bulkMutation.isPending ? (
                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                        className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                    />
                                ) : (
                                    <>
                                        <Upload className="w-5 h-5 mr-2" />
                                        Issue Certificates
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            ) : (
                /* Results */
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                >
                    <Card glass>
                        <CardContent className="pt-6 text-center">
                            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-4">
                                <CheckCircle className="w-8 h-8 text-green-500" />
                            </div>
                            <h2 className="text-2xl font-bold text-white mb-2">Bulk Issue Complete!</h2>
                            <p className="text-gray-400 mb-6">
                                Successfully issued {results.successCount} out of {results.totalProcessed} certificates
                            </p>

                            {results.failedCount > 0 && (
                                <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-left">
                                    <p className="text-red-400 font-medium mb-2">
                                        {results.failedCount} certificates failed:
                                    </p>
                                    <ul className="text-sm text-red-400/80 space-y-1">
                                        {results.errors?.map((error: any, i: number) => (
                                            <li key={i}>{error.email}: {error.error}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            <div className="flex gap-4">
                                <Button
                                    variant="ghost"
                                    className="flex-1"
                                    onClick={() => {
                                        setResults(null)
                                        setFile(null)
                                    }}
                                >
                                    Issue More
                                </Button>
                                <Button
                                    variant="gradient"
                                    className="flex-1"
                                    onClick={() => router.push('/dashboard/certificates')}
                                >
                                    View Certificates
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>
            )}
        </div>
    )
}
