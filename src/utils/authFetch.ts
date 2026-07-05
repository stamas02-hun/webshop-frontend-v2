import { useAuthStore } from '../stores/authStore.ts'

const API_URL = import.meta.env.VITE_API_URL

const getAuthorizationHeader = (token?: string) => {
    if (!token) {
        return ''
    }

    return token.startsWith('Bearer ') ? token : `Bearer ${token}`
}

export default async function authFetch(path: string, init?: RequestInit, customToken?: string) {
    const authStore = useAuthStore.getState()

    let token = authStore.user?.token ?? ''

    let response = await fetch(API_URL + path, {
        ...init,
        headers: {
            ...init?.headers,
            Authorization: getAuthorizationHeader(customToken ?? token)
        },
        credentials: 'include'
    })

    if (response.status === 401) {
        const refreshResponse = await fetch(API_URL + '/auth/refresh', {
            method: 'POST',
            credentials: 'include'
        })

        if (refreshResponse.status === 200) {
            token = await refreshResponse.text()
            if (!customToken) {
                authStore.setToken(token)
                localStorage.setItem('user', JSON.stringify(useAuthStore.getState().user))
            }


            response = await fetch(API_URL + path, {
                ...init,
                headers: {
                    ...init?.headers,
                    Authorization: getAuthorizationHeader(token)
                },
                credentials: 'include',
            })
        }
    }

    return response
}
