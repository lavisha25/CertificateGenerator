'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useQuery, useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
    Award,
    User,
    Mail,
    BookOpen,
    Calendar,
    Palette,
    Send
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { templateApi, certificateApi } from '@/lib/api'

const issueSchema = z.object({
    holderName: z.string().min(2, 'Name must be at least 2 characters'),
    holderEmail: z.string().email('Invalid email address'),
    course: z.string().min(2, 'Course name is required'),
    templateId: z.string().min(1, 'Please select a template'),
    issueDate: z.string().optional(),
    sendEmail: z.boolean().default(true),
})

type IssueFormData = z.infer<typeof issueSchema>

export default function IssueCertificatePage() {
    const router = useRouter()
    const { toast } = useToast()
    const [sendEmail, setSendEmail] = useState(true)

    const { data: templatesData, isLoading: loadingTemplates } = useQuery({
        queryKey: ['templates'],
        queryFn: async () => {
            const res = await templateApi.getAll()
            return res.data.data.templates
        },
    })

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors },
    } = useForm<IssueFormData>({
        resolver: zodResolver(issueSchema),
        defaultValues: {
            sendEmail: true,
        },
    })

    const issueMutation = useMutation({
        mutationFn: async (data: IssueFormData) => {
            const res = await certificateApi.issue({
                ...data,
                issueDate: data.issueDate || new Date().toISOString(),
                sendEmail,
            })
            return res.data.data.certificate
        },
        onSuccess: (certificate) => {
            toast({
                title: 'Certificate Issued!',
                description: `Certificate ${certificate.certificateId} has been created.`,
                variant: 'success',
            })
            router.push(`/dashboard/certificates/${certificate.certificateId}`)
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to issue certificate',
                description: error.response?.data?.message || 'Something went wrong',
                variant: 'destructive',
            })
        },
    })

    const onSubmit = (data: IssueFormData) => {
        issueMutation.mutate(data)
    }

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="text-center">
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                    className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4"
                >
                    <Award className="w-8 h-8 text-white" />
                </motion.div>
                <h1 className="text-3xl font-bold text-white mb-2">Issue Certificate</h1>
                <p className="text-gray-400">Create a new verified certificate</p>
            </div>

            <Card glass>
                <CardContent className="pt-6">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        {/* Holder Name */}
                        <div className="space-y-2">
                            <Label htmlFor="holderName" className="text-gray-300">Recipient Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <Input
                                    id="holderName"
                                    placeholder="Full name of the certificate holder"
                                    {...register('holderName')}
                                    className="pl-10 bg-white/5 border-white/10 text-white"
                                />
                            </div>
                            {errors.holderName && (
                                <p className="text-sm text-red-400">{errors.holderName.message}</p>
                            )}
                        </div>

                        {/* Holder Email */}
                        <div className="space-y-2">
                            <Label htmlFor="holderEmail" className="text-gray-300">Recipient Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <Input
                                    id="holderEmail"
                                    type="email"
                                    placeholder="Email address"
                                    {...register('holderEmail')}
                                    className="pl-10 bg-white/5 border-white/10 text-white"
                                />
                            </div>
                            {errors.holderEmail && (
                                <p className="text-sm text-red-400">{errors.holderEmail.message}</p>
                            )}
                        </div>

                        {/* Course */}
                        <div className="space-y-2">
                            <Label htmlFor="course" className="text-gray-300">Course / Event Name</Label>
                            <div className="relative">
                                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <Input
                                    id="course"
                                    placeholder="e.g., Web Development Bootcamp"
                                    {...register('course')}
                                    className="pl-10 bg-white/5 border-white/10 text-white"
                                />
                            </div>
                            {errors.course && (
                                <p className="text-sm text-red-400">{errors.course.message}</p>
                            )}
                        </div>

                        {/* Template */}
                        <div className="space-y-2">
                            <Label className="text-gray-300">Certificate Template</Label>
                            <Select onValueChange={(v) => setValue('templateId', v)}>
                                <SelectTrigger className="bg-white/5 border-white/10 text-white">
                                    <div className="flex items-center gap-2">
                                        <Palette className="w-4 h-4 text-gray-500" />
                                        <SelectValue placeholder="Select a template" />
                                    </div>
                                </SelectTrigger>
                                <SelectContent>
                                    {loadingTemplates ? (
                                        <SelectItem value="loading" disabled>Loading...</SelectItem>
                                    ) : templatesData?.length > 0 ? (
                                        templatesData.map((template: any) => (
                                            <SelectItem key={template._id} value={template._id}>
                                                {template.name}
                                            </SelectItem>
                                        ))
                                    ) : (
                                        <SelectItem value="none" disabled>No templates available</SelectItem>
                                    )}
                                </SelectContent>
                            </Select>
                            {errors.templateId && (
                                <p className="text-sm text-red-400">{errors.templateId.message}</p>
                            )}
                        </div>

                        {/* Issue Date */}
                        <div className="space-y-2">
                            <Label htmlFor="issueDate" className="text-gray-300">Issue Date (Optional)</Label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                                <Input
                                    id="issueDate"
                                    type="date"
                                    {...register('issueDate')}
                                    className="pl-10 bg-white/5 border-white/10 text-white"
                                />
                            </div>
                            <p className="text-xs text-gray-500">Leave empty for today's date</p>
                        </div>

                        {/* Send Email Toggle */}
                        <div className="flex items-center justify-between p-4 rounded-lg bg-white/5 border border-white/10">
                            <div>
                                <div className="font-medium text-white">Email Certificate</div>
                                <div className="text-sm text-gray-400">Send certificate to recipient via email</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSendEmail(!sendEmail)}
                                className={`relative w-12 h-6 rounded-full transition-colors ${sendEmail ? 'bg-purple-500' : 'bg-gray-700'
                                    }`}
                            >
                                <span
                                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${sendEmail ? 'left-7' : 'left-1'
                                        }`}
                                />
                            </button>
                        </div>

                        {/* Submit */}
                        <Button
                            type="submit"
                            variant="gradient"
                            size="lg"
                            className="w-full"
                            disabled={issueMutation.isPending}
                        >
                            {issueMutation.isPending ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                    className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                />
                            ) : (
                                <>
                                    <Send className="w-5 h-5 mr-2" />
                                    Issue Certificate
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}
