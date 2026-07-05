import { create } from 'zustand'
import { type Brand, type Category, type LoadState } from '../types/types.ts'
import ShopService from '../services/shopService.ts'
import toast from 'react-hot-toast'

type ShopStore = {
    brands: Brand[]
    categories: Category[]

    brandStatus: LoadState
    categoryStatus: LoadState

    init: () => void
    setBrands: (brands: Brand[]) => void
    setCategories: (categories: Category[]) => void
}

export const useShopStore = create<ShopStore>((set) => ({
    brands: [],

    categories: [],

    brandStatus: 'LOADING',

    categoryStatus: 'LOADING',

    init: async () => {
        try {
            const brands = await ShopService.fetchBrands()
            set({ brands })
            set({ brandStatus: 'SUCCESS' })
        } catch (e) {
            set({ brandStatus: 'FAILED' })
            const error = e as Error
            toast.error(error.message)
        }

        try {
            const categories = await ShopService.fetchCategories()
            set({ categories })
            set({ categoryStatus: 'SUCCESS' })
        } catch (e) {
            set({ categoryStatus: 'FAILED' })
            const error = e as Error
            toast.error(error.message)
        }
    },

    setBrands: (brands: Brand[]) => {
        set({ brands: brands })
    },

    setCategories: (categories: Category[]) => {
        set({ categories: categories })
    }
}))