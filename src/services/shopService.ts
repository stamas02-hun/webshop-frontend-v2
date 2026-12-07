import type {
    Brand,
    Category,
    Discount,
    DiscountForm,
    Product,
    ProductDTO,
    ProductForm,
    ProductPage,
    ProductReview,
} from '../types/types.ts'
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

const createProduct = async (form: ProductForm): Promise<Product> => {
    const response: Response = await authFetch(`/shop/new-product`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(getProductDTOFromForm(form)),
    })

    if (!response.ok) throw Error('Unable to create product')

    return await response.json()
}

const updateProduct = async (form: ProductForm): Promise<Product> => {
    const response: Response = await authFetch(`/shop/edit-product`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(getProductDTOFromForm(form)),
    })

    if (!response.ok) throw Error('Unable to update product details')

    return await response.json()
}

const getProductDTOFromForm = (form: ProductForm): ProductDTO => {
    return {
        id: form.productId ? form.productId : undefined,
        categoryId: form.categoryId,
        subCategoryId: form.subCategoryId,
        brandId: form.brandId,
        name: form.name,
        description: form.description,
        price: form.price,
        stock: form.stock,
    }
}

const deleteProduct = async (id: number): Promise<Product> => {
    const response: Response = await authFetch(`/shop/delete-product?productId=${id}`, { method: 'DELETE' })

    if (!response.ok) throw Error('Unable to delete product from API')

    return await response.json()
}

const toggleFeatured = async (id: number): Promise<Product> => {
    const response: Response = await authFetch(`/shop/toggle-featured?productId=${id}`, { method: 'PUT' })

    if (!response.ok) throw Error('Unable to toggle featured product')

    return await response.json()
}

const fetchRelevantDiscounts = async (): Promise<Discount[]> => {
    const response: Response = await authFetch('/discount')

    if (!response.ok) throw Error('Unable to fetch discounts from API')

    return await response.json()
}

const disableDiscount = async (id: number): Promise<void> => {
    const response: Response = await authFetch(`/discount/disable?discountId=${id}`, { method: 'POST' })

    if (!response.ok) throw Error('Unable to disable discount')
}

const createDiscount = async (form: DiscountForm): Promise<Discount> => {
    const startDate = new Date(form.startTime!)
    const endDate = new Date(form.endTime!)
    const active = startDate.getTime() <= Date.now() && endDate.getTime() > Date.now()

    const response: Response = await authFetch(`/discount/new`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
           value: form.value,
           appliesTo: form.type,
           target: form.targetId,
           startTime: startDate,
           endTime: endDate,
           active: active
        })
    })

    if (!response.ok) throw Error(await response.text())

    return await response.json()
}

const uploadProductPictures = async (pictures: File[], productId: number): Promise<Product> => {
    const formData = new FormData()

    for (const picture of pictures) {
        formData.append('pictures', picture)
    }

    const uploadResponse: Response = await authFetch('/pictures/upload', {
        method: 'POST',
        body: formData,
    })

    if (!uploadResponse.ok) throw Error(`Unable to upload picture${pictures.length == 1 ? '' : 's'}`)

    const pictureIds: number[] = await uploadResponse.json()

    const setResponse: Response = await authFetch(`/shop/set-products-pictures?productId=${productId}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(pictureIds),
    })

    if (!setResponse.ok) throw Error(`Failed to update product's pictures`)

    return await setResponse.json()
}

const fetchProductRating = async (productId: number): Promise<number> => {
    const response: Response = await fetch(API_URL + `/reviews/get-rating?productId=${productId}`)

    if (!response.ok) throw Error('Unable to fetch product rating')

    return await response.json()
}

const fetchProductReviews = async (productId: number): Promise<ProductReview[]> => {
    const response: Response = await fetch(API_URL + `/reviews/get?productId=${productId}`)

    if (!response.ok) throw Error('Unable to fetch product reviews')

    return await response.json()
}

const postProductReview = async (productId: number, rating: number, comment: string): Promise<ProductReview> => {
    const response: Response = await authFetch(`/reviews/new?product=${productId}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            rating: rating,
            comment: comment,
        })
    })

    if (!response.ok) throw Error('Unable to post product review')

    return await response.json()
}

const fetchReviewByProductIdAndUserId = async (productId: number): Promise<ProductReview | null> => {
    const response: Response = await authFetch(`/reviews/get-review?productId=${productId}`)

    return response.ok ? await response.json() : null
}

const editProductReview = async (reviewId: number, rating: number, comment: string): Promise<ProductReview> => {
    const response: Response = await authFetch(`/reviews/edit`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            reviewId: reviewId,
            rating: rating,
            comment: comment,
        })
    })

    if (!response.ok) throw Error('Unable to edit product review')

    return await response.json()
}

const deleteProductReview = async (reviewId: number): Promise<void> => {
    const response: Response = await authFetch(`/reviews/delete?reviewId=${reviewId}`, { method: 'DELETE' })

    if (!response.ok) throw Error('Unable to delete review')
}

const fetchNumberOfDiscounts = async (): Promise<number> => {
    const response: Response = await fetch(`${API_URL}/discount/number-of-active`);

    if (!response.ok) throw Error('Unable to fetch number of discounts')

    return await response.json()
}

const fetchFeaturedProducts = async (limit: number): Promise<Product[]> => {
    const response: Response = await fetch(`${API_URL}/shop/featured-prods?limit=${limit}`)

    if (!response.ok) throw Error('Unable to fetch featured products')

    return await response.json()
}

const fetchActiveDiscounts = async (): Promise<Discount[]> => {
    const response: Response = await fetch(`${API_URL}/discount/active`)

    if (!response.ok) throw Error('Unable to fetch discounts')

    return await response.json()
}

const ShopService = {
    fetchBrands,
    fetchCategories,
    fetchProductPage,
    fetchProduct,
    fetchProductList,
    updateStock,
    createProduct,
    updateProduct,
    deleteProduct,
    toggleFeatured,
    fetchRelevantDiscounts,
    disableDiscount,
    createDiscount,
    uploadProductPictures,
    fetchProductRating,
    fetchProductReviews,
    postProductReview,
    fetchReviewByProductIdAndUserId,
    editProductReview,
    deleteProductReview,
    fetchNumberOfDiscounts,
    fetchFeaturedProducts,
    fetchActiveDiscounts,
}

export default ShopService
