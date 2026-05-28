import { create } from 'zustand'
import toast from 'react-hot-toast'
import type { LoginResponse } from '../types/types.ts';

type AuthStore = {
    user: LoginResponse | null
    login: (user: LoginResponse) => void
    logout: () => void
}

export const useAuthStore = create<AuthStore>((set) => ({
    user: null,

    login: (user: LoginResponse) => {
        console.log('login')
        set({ user: user })
    },

    logout: () => {
        toast(`You have logged out. See you soon!`)
        set({ user: null})
    }
}))