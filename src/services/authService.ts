import toast from 'react-hot-toast'
import type { LoginRequest, LoginResponse, RegisterRequest } from '../types/types.ts'
import authFetch from '../utils/authFetch.ts'

const API_URL = import.meta.env.VITE_API_URL

const login = async (request: LoginRequest): Promise<LoginResponse> => {
    const response: Response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'content-type': 'application/json',
        },
        body: JSON.stringify(request),
    })

    if (!response.ok) {
        console.error(response)
        throw new Error(`Login failed: ${response.statusText}`)
    }

    const json = await response.json()
    localStorage.setItem('user', JSON.stringify(json))
    return json
}

const register = async (request: RegisterRequest) => {
    const response: Response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: {
            'content-type': 'application/json',
        },
        body: JSON.stringify(request),
    })

    const json = await response.json()

    if (!response.ok) {
        throw json
    }

    return json
}

const getStoredUser = (): LoginResponse | null => {
    const storedUser = localStorage.getItem('user')

    if (!storedUser) {
        return null
    }

    try {
        const user = JSON.parse(storedUser) as LoginResponse | null

        if (!user || !user.token) {
            localStorage.removeItem('user')
            return null
        }

        return user
    } catch {
        localStorage.removeItem('user')
        return null
    }
}

const verify = async (): Promise<LoginResponse | null> => {
    const storedUser = getStoredUser()

    if (!storedUser) {
        return null
    }

    const response: Response = await authFetch('/auth/verify', { method: 'POST' }, storedUser.token)

    if (response.ok) {
        const newToken: string = await response.text()
        const user: LoginResponse = { ...storedUser, token: newToken }

        localStorage.setItem('user', JSON.stringify(user))
        toast('Welcome back!')
        return user

    } else {
        localStorage.removeItem('user')
        toast.error('Your token has expired, please log in again')
        return null
    }
}

const AuthService = {
    login,
    register,
    verify
}

export default AuthService
