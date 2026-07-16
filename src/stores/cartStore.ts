import { create } from 'zustand'
import type { Cart } from '../types/types.ts'

type CartStore = {
    cart: Cart | null
    loading: boolean
    setCart: (cart: Cart | null) => void
    setLoading: (isLoading: boolean) => void
}

export const useCartStore = create<CartStore>((set) => ({
    cart: null,

    loading: true,

    setCart: (cart: Cart | null) => {
        set({ cart })
    },

    setLoading: (isLoading: boolean) => {
        set({ loading: isLoading })
    },
}))
