import type { Brand, Category } from '../types/types.ts'

const API_URL = import.meta.env.VITE_API_URL

const fetchBrands = async (): Promise<Brand[]> => {
    const response: Response = await fetch(API_URL + '/shop/get-brands')

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch brands from API')
}

const fetchCategories = async (): Promise<Category[]> => {
    const response: Response = await fetch(API_URL + '/shop/get-categories')

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch categories from API')
}

const ShopService = {
    fetchBrands,
    fetchCategories
}

export default ShopService
