import type { LoginRequest, LoginResponse, RegisterRequest } from "../types/types.ts"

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

const AuthService = {
    login,
    register
}

export default AuthService