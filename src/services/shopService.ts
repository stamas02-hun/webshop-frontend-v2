import type {Brand, Category, ProductPage} from '../types/types.ts'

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

const fetchProductPage = async (page: number, size: number, category?: number, brand?: number, search?: string, featured?:boolean): Promise<ProductPage> => {
    console.log('cat:' + category)
    const path = API_URL + `/shop/products?page=${page}&size=${size}&search=${search ?? ''}${category ? `&categoryId=${category}` : ''}${brand ? `&brandId=${brand}` : ''}${featured ? `&featured=${featured}` : ''}`
    console.log('Fetching products page @ ' + path)
    const response: Response = await fetch(API_URL + `/shop/products?page=${page}&size=${size}&search=${search ?? ''}${category === undefined ? '' : `&categoryId=${category}`}${brand ? `&brandId=${brand}` : ''}${featured ? `&featured=${featured}` : ''}`)

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch products from API')
}

const ShopService = {
    fetchBrands,
    fetchCategories,
    fetchProductPage
}

export default ShopService
