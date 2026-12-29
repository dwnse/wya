import { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react'
import { getCurrentUser, onAuthStateChange, logout } from '../services/adminService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [admin, setAdmin] = useState(null)
    const [loading, setLoading] = useState(true)

    const requests = useRef({ revision: 0 }).current
    const checkUser = useCallback(async () => {
        const current = ++requests.revision
        try {
            const result = await getCurrentUser()
            if (requests.revision !== current) return
            setUser(result?.user ?? null)
            setAdmin(result?.admin ?? null)
        } catch {
            if (requests.revision !== current) return
            setUser(null)
            setAdmin(null)
        } finally {
            if (requests.revision === current) setLoading(false)
        }
    }, [requests])

    useEffect(() => {
        checkUser()
        let timer
        const { data: { subscription } } = onAuthStateChange(event => {
            if (event === 'SIGNED_IN') {
                clearTimeout(timer)
                timer = window.setTimeout(checkUser, 0)
            } else if (event === 'SIGNED_OUT') {
                clearTimeout(timer)
                requests.revision++
                setUser(null)
                setAdmin(null)
                setLoading(false)
            }
        })
        return () => {
            clearTimeout(timer)
            requests.revision++
            subscription.unsubscribe()
        }
    }, [checkUser, requests])

    async function handleLogout() {
        try {
            await logout()
            setUser(null)
            setAdmin(null)
        } catch (error) {
            console.error('Error logging out:', error)
        }
    }

    const value = {
        user,
        admin,
        loading,
        isAuthenticated: !!admin,
        logout: handleLogout,
        refreshUser: checkUser
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
