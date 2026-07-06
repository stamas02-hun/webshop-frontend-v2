import authFetch from '../utils/authFetch.ts'
import type {Cart, CartItem, Product} from '../types/types.ts'
import ShopService from '../services/shopService.ts'
import toast from 'react-hot-toast'

const fetchCart = async (userId: number | null): Promise<Cart> => {
    if (userId === null) {
        const cart = localStorage.getItem('cart')
        return cart ? JSON.parse(cart) as Cart : { id: 0, userId: null, cartItems: [] }
    } else {
        const response: Response = await authFetch(`/cart?userId=${userId}`)

        if (response.ok) {
            return await response.json()
        }

        throw Error('Unable to fetch cart from API')
    }
}

const addProductToCart = async (userId: number | null, productId: number, quantity: number | null): Promise<Cart> => {
    if (userId === null) {
        const cart: Cart = JSON.parse(localStorage.getItem('cart') ?? '{ id: 0, userId: null, cartItems: [] }') as Cart
        const newCartItems: CartItem[] = [...cart.cartItems]

        if (newCartItems.some(cartItem => cartItem.product.id === productId)) {
            for (const cartItem of newCartItems) {
                if (cartItem.product.id === productId) {
                    cartItem.quantity += quantity ?? 1
                }
            }
        } else {
            try {
                const product: Product = await ShopService.fetchProduct(productId)
                newCartItems.push({ id: productId, product: product, quantity: quantity ?? 1 })
            } catch (error) {
                toast.error((error as Error).message)
            }
        }

        cart.cartItems = newCartItems
        localStorage.setItem('cart', JSON.stringify(cart))
        return cart
    } else {
        const response: Response = await authFetch(`/cart/add?userId=${userId}&productId=${productId}&quantity=${quantity ?? 1}`, { method: 'POST' })
        if (response.ok) {
            toast.success('Product added to cart')
            return await response.json()
        }
        throw Error('Unable to fetch cart from API')
    }
}

const removeProductFromCart = async (userId: number | null, productId: number): Promise<Cart> => {
    if (userId === null) {
        const cart = await fetchCart(null)
        cart.cartItems = cart.cartItems.filter(cartItem => cartItem.product.id !== productId)
        localStorage.setItem('cart', JSON.stringify(cart))
        return cart
    } else {
        const response: Response = await authFetch(`/cart/remove?userId=${userId}&productId=${productId}`, { method: 'DELETE' })
        if (response.ok) {
            return await response.json()
        }
        throw Error('Unable to remove product from cart')
    }
}

const clearCart = async (userId: number | null): Promise<Cart> => {
    if (userId === null) {
        localStorage.removeItem('cart')
        return fetchCart(null)
    } else {
        const response: Response = await authFetch(`/cart/clear?userId=${userId}`, { method: 'DELETE' })

        if (response.ok) {
            return await response.json()
        }

        throw Error('Unable to clear cart from API')
    }
}

const CartService = {
    fetchCart,
    addProductToCart,
    removeProductFromCart,
    clearCart,
}

export default CartService