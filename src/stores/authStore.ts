import { create } from 'zustand'
import toast from 'react-hot-toast'
import type { LoginResponse } from '../types/types.ts';

type AuthStore = {
    user: LoginResponse | null
    loading: boolean
    login: (user: LoginResponse) => void
    logout: () => void
    setLoading: (isLoading: boolean) => void
    setToken: (token: string) => void
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,

    loading: true,

    login: (user: LoginResponse) => {
        console.log('login')
        set({ user: user })
    },

    logout: () => {
        localStorage.removeItem('user')
        toast(`You have logged out. See you soon!`)
        set({ user: null})
    },

    setLoading: (isLoading: boolean) => {
        set({ loading: isLoading })
    },

    setToken: (token: string) => set(state => ({
        user: state.user ? {
            ...state.user,
            token
        } : null
    }))
}))
