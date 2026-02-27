'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { api } from '@/lib/api'

interface User {
    id: string
    email: string
    name: string
    role: 'super_admin' | 'issuer' | 'user'
    organization?: {
        _id: string
        name: string
        slug: string
    }
}

interface AuthContextType {
    user: User | null
    isLoading: boolean
    isAuthenticated: boolean
    login: (email: string, password: string) => Promise<void>
    register: (data: RegisterData) => Promise<void>
    logout: () => void
}

interface RegisterData {
    email: string
    password: string
    name: string
    role?: 'issuer' | 'user'
    organizationName?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        checkAuth()
    }, [])

    const checkAuth = async () => {
        const token = localStorage.getItem('accessToken')
        if (!token) {
            setIsLoading(false)
            return
        }

        try {
            const response = await api.get('/auth/me')
            setUser(response.data.data.user)
        } catch (error) {
            localStorage.removeItem('accessToken')
            localStorage.removeItem('refreshToken')
        } finally {
            setIsLoading(false)
        }
    }

    const login = async (email: string, password: string) => {
        const response = await api.post('/auth/login', { email, password })
        const { user, tokens } = response.data.data

        localStorage.setItem('accessToken', tokens.accessToken)
        localStorage.setItem('refreshToken', tokens.refreshToken)
        setUser(user)
    }

    const register = async (data: RegisterData) => {
        const response = await api.post('/auth/register', data)
        const { user, tokens } = response.data.data

        localStorage.setItem('accessToken', tokens.accessToken)
        localStorage.setItem('refreshToken', tokens.refreshToken)
        setUser(user)
    }

    const logout = async () => {
        try {
            await api.post('/auth/logout')
        } catch (error) {
            // Ignore errors
        }
        localStorage.removeItem('accessToken')
        localStorage.removeItem('refreshToken')
        setUser(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}
