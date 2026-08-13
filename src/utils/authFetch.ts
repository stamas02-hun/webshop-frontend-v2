import { useAuthStore } from '../stores/authStore.ts'
import type { LoginResponse } from '../types/types.ts'

const API_URL = import.meta.env.VITE_API_URL
let refreshPromise: Promise<string | null> | null = null

const getAuthorizationHeader = (token?: string) => {
    if (!token) {
        return ''
    }

    return token.startsWith('Bearer ') ? token : `Bearer ${token}`
}

const getStoredUser = (): LoginResponse | null => {
    const value = localStorage.getItem('user')
    if (!value) return null

    try {
        const user = JSON.parse(value) as LoginResponse | null
        return user?.token ? user : null
    } catch {
        return null
    }
}

const refreshAccessToken = (): Promise<string | null> => {
    if (refreshPromise) return refreshPromise

    refreshPromise = fetch(API_URL + '/auth/refresh', {
        method: 'POST',
        credentials: 'include'
    })
        .then(async response => response.ok ? await response.text() : null)
        .catch(() => null)
        .finally(() => {
            refreshPromise = null
        })

    return refreshPromise
}

const storeRefreshedToken = (token: string) => {
    const authStore = useAuthStore.getState()
    if (authStore.user) authStore.setToken(token)

    const storedUser = getStoredUser()
    if (storedUser) localStorage.setItem('user', JSON.stringify({ ...storedUser, token }))
}

export default async function authFetch(path: string, init?: RequestInit, customToken?: string) {
    let token = customToken ?? useAuthStore.getState().user?.token ?? getStoredUser()?.token ?? ''
    const headers = new Headers(init?.headers)
    const authorization = getAuthorizationHeader(token)

    if (authorization) headers.set('Authorization', authorization)
    else headers.delete('Authorization')

    let response = await fetch(API_URL + path, {
        ...init,
        headers,
        credentials: 'include'
    })

    if (response.status === 401 && token) {
        const refreshedToken = await refreshAccessToken()

        if (refreshedToken) {
            token = refreshedToken
            storeRefreshedToken(token)
            const retryHeaders = new Headers(headers)
            retryHeaders.set('Authorization', getAuthorizationHeader(token))

            response = await fetch(API_URL + path, {
                ...init,
                headers: retryHeaders,
                credentials: 'include',
            })
        }
    }

    return response
}
