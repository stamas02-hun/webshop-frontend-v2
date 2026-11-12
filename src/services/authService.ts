import toast from 'react-hot-toast'
import type { Address, LoginRequest, LoginResponse, RegisterRequest, UserDTO } from '../types/types.ts'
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

    const response: Response = await authFetch('/auth/verify', { method: 'GET' }, storedUser.token)

    if (response.ok) {
        const user: LoginResponse = await response.json()
        user.token = getStoredUser()?.token ?? storedUser.token

        localStorage.setItem('user', JSON.stringify(user))
        toast('Welcome back!')
        return user

    } else {
        localStorage.removeItem('user')
        toast.error('Your token has expired, please log in again')
        return null
    }
}

const updatePassword = async (oldPw: string, newPw: string): Promise<boolean> => {
    const storedUser = getStoredUser()

    if (!storedUser) return false

    let result = false

    await authFetch('/auth/edit-password', {
        method: 'POST',
        body: JSON.stringify({
            userId: storedUser.id,
            oldPassword: oldPw,
            newPassword: newPw
        })
    }).then(() => {
        toast.success('Password updated successfully')
        result = true
    }).catch(() => {
        toast.error('Failed to update password')
    })

    return result
}

const fetchAddresses = async (): Promise<Address[]> => {
    const storedUser = getStoredUser()

    if (!storedUser) return []

    const response: Response = await authFetch(`/auth/get-addresses?id=${storedUser.id}`)

    if (response.ok) return await response.json()

    throw Error(`Failed to fetch addresses from API`)
}

const saveAddress = async (address: Address): Promise<Address[]> => {
    const storedUser = getStoredUser()

    if (!storedUser) return []

    const response: Response = await authFetch('/auth/new-address', {
        method: 'POST',
        headers: {'content-type': 'application/json'},
        body: JSON.stringify({ ...address, userId: storedUser.id })
    })

    if (response.ok) return await response.json()

    throw Error(`Failed to save address to API`)
}

const deleteAddress = async (id: number): Promise<Address[]> => {
    const storedUser = getStoredUser()

    if (!storedUser) return []

    const response: Response = await authFetch(`/auth/delete-address?userId=${storedUser.id}&addressId=${id}`, { method: 'DELETE' })

    if (response.ok) return await response.json()

    throw Error(`Failed to delete address from API`)
}

const fetchUsers = async (): Promise<UserDTO[]> => {
    const response: Response = await authFetch(`/users/all`)

    if (!response.ok) throw Error(`Failed to fetch users from API`)

    return await response.json()
}

const deleteUser = async (id: number): Promise<void> => {
    const response: Response = await authFetch(`/users/delete?id=${id}`, { method: 'DELETE' })

    if (!response.ok) throw Error(`Failed to delete user from API`)
}

const setRole = async (id: number, role: 'ROLE_ADMIN' | 'ROLE_WORKER', value: boolean): Promise<UserDTO> => {
    const response: Response = await authFetch(`/users/${value ? 'grant' : 'revoke'}-role?id=${id}&role=${role}`, { method: 'POST' })

    if (!response.ok) throw Error(await response.text())

    return await response.json()
}

const AuthService = {
    login,
    register,
    verify,
    updatePassword,
    fetchAddresses,
    saveAddress,
    deleteAddress,
    fetchUsers,
    deleteUser,
    setRole,
}

export default AuthService
