'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import {
    Palette,
    Plus,
    Edit,
    Trash2,
    Star,
    Check
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { useToast } from '@/hooks/use-toast'
import { templateApi } from '@/lib/api'

export default function TemplatesPage() {
    const { toast } = useToast()
    const queryClient = useQueryClient()
    const [isDialogOpen, setIsDialogOpen] = useState(false)
    const [editingTemplate, setEditingTemplate] = useState<any>(null)
    const [formData, setFormData] = useState({
        name: '',
        backgroundImage: '',
        logoUrl: '',
        signatureUrl: '',
    })

    const { data: templates, isLoading } = useQuery({
        queryKey: ['templates'],
        queryFn: async () => {
            const res = await templateApi.getAll(true)
            return res.data.data.templates
        },
    })

    const createMutation = useMutation({
        mutationFn: (data: any) => templateApi.create(data),
        onSuccess: () => {
            toast({ title: 'Template created!', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['templates'] })
            closeDialog()
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to create template',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: string; data: any }) => templateApi.update(id, data),
        onSuccess: () => {
            toast({ title: 'Template updated!', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['templates'] })
            closeDialog()
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to update template',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => templateApi.delete(id),
        onSuccess: () => {
            toast({ title: 'Template deleted', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['templates'] })
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to delete template',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const setDefaultMutation = useMutation({
        mutationFn: (id: string) => templateApi.setDefault(id),
        onSuccess: () => {
            toast({ title: 'Default template set!', variant: 'success' })
            queryClient.invalidateQueries({ queryKey: ['templates'] })
        },
        onError: (error: any) => {
            toast({
                title: 'Failed to set default',
                description: error.response?.data?.message,
                variant: 'destructive',
            })
        },
    })

    const openCreateDialog = () => {
        setEditingTemplate(null)
        setFormData({ name: '', backgroundImage: '', logoUrl: '', signatureUrl: '' })
        setIsDialogOpen(true)
    }

    const openEditDialog = (template: any) => {
        setEditingTemplate(template)
        setFormData({
            name: template.name,
            backgroundImage: template.backgroundImage || '',
            logoUrl: template.logoUrl || '',
            signatureUrl: template.signatureUrl || '',
        })
        setIsDialogOpen(true)
    }

    const closeDialog = () => {
        setIsDialogOpen(false)
        setEditingTemplate(null)
        setFormData({ name: '', backgroundImage: '', logoUrl: '', signatureUrl: '' })
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (editingTemplate) {
            updateMutation.mutate({ id: editingTemplate._id, data: formData })
        } else {
            createMutation.mutate(formData)
        }
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Certificate Templates</h1>
                    <p className="text-gray-400">Manage your certificate templates</p>
                </div>
                <Button variant="gradient" onClick={openCreateDialog}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Template
                </Button>
            </div>

            {/* Templates Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-64 bg-white/5 rounded-xl animate-pulse" />
                    ))}
                </div>
            ) : templates?.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {templates.map((template: any, index: number) => (
                        <motion.div
                            key={template._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Card glass className="overflow-hidden group">
                                <div className="h-40 bg-gradient-to-br from-purple-600/20 to-indigo-600/20 relative flex items-center justify-center">
                                    {template.backgroundImage ? (
                                        <img
                                            src={template.backgroundImage}
                                            alt={template.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <Palette className="w-16 h-16 text-purple-400/50" />
                                    )}
                                    {template.isDefault && (
                                        <div className="absolute top-2 right-2 px-2 py-1 rounded-full bg-yellow-500/20 text-yellow-400 text-xs flex items-center gap-1">
                                            <Star className="w-3 h-3 fill-current" />
                                            Default
                                        </div>
                                    )}
                                </div>
                                <CardContent className="p-4">
                                    <h3 className="text-lg font-semibold text-white mb-2">{template.name}</h3>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => openEditDialog(template)}
                                        >
                                            <Edit className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => deleteMutation.mutate(template._id)}
                                        >
                                            <Trash2 className="w-4 h-4 text-red-400" />
                                        </Button>
                                        {!template.isDefault && (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setDefaultMutation.mutate(template._id)}
                                            >
                                                <Star className="w-4 h-4" />
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <Card glass className="text-center py-12">
                    <Palette className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-white mb-2">No Templates Yet</h3>
                    <p className="text-gray-400 mb-4">Create your first certificate template</p>
                    <Button variant="gradient" onClick={openCreateDialog}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Template
                    </Button>
                </Card>
            )}

            {/* Create/Edit Dialog */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="bg-[#0f0f1a] border-white/10">
                    <DialogHeader>
                        <DialogTitle className="text-white">
                            {editingTemplate ? 'Edit Template' : 'Create Template'}
                        </DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label className="text-gray-300">Template Name</Label>
                            <Input
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g., Completion Certificate"
                                className="bg-white/5 border-white/10 text-white"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-300">Background Image URL</Label>
                            <Input
                                value={formData.backgroundImage}
                                onChange={(e) => setFormData({ ...formData, backgroundImage: e.target.value })}
                                placeholder="https://example.com/background.jpg"
                                className="bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-300">Logo URL</Label>
                            <Input
                                value={formData.logoUrl}
                                onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                                placeholder="https://example.com/logo.png"
                                className="bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-gray-300">Signature URL</Label>
                            <Input
                                value={formData.signatureUrl}
                                onChange={(e) => setFormData({ ...formData, signatureUrl: e.target.value })}
                                placeholder="https://example.com/signature.png"
                                className="bg-white/5 border-white/10 text-white"
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="ghost" onClick={closeDialog}>
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="gradient"
                                disabled={createMutation.isPending || updateMutation.isPending}
                            >
                                {editingTemplate ? 'Update' : 'Create'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
