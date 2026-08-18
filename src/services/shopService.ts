import type {Brand, Category, Product, ProductPage} from '../types/types.ts'
import authFetch from "../utils/authFetch.ts";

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
    const response: Response = await fetch(API_URL + `/shop/products?page=${page}&size=${size}&search=${search ?? ''}${category === undefined ? '' : `&categoryId=${category}`}${brand ? `&brandId=${brand}` : ''}${featured ? `&featured=${featured}` : ''}`)

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch products from API')
}

const fetchProduct = async (id: number): Promise<Product> => {
    const response: Response = await fetch(API_URL + `/shop/product?id=${id}`)

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch product from API')
}

const fetchProductList = async (): Promise<Product[]> => {
    const response: Response = await fetch(API_URL + '/shop/all')

    if (response.ok) {
        return await response.json()
    }

    throw Error('Unable to fetch products from API')
}

const updateStock = async (productId: number, quantity: number): Promise<void> => {
    const response: Response = await authFetch(`/shop/add-stock?id=${productId}&q=${quantity}`, { method: 'POST' })

    if (!response.ok) throw Error('Unable to update product stock')
}

const ShopService = {
    fetchBrands,
    fetchCategories,
    fetchProductPage,
    fetchProduct,
    fetchProductList,
    updateStock
}

export default ShopService
