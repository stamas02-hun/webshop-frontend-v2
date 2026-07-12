import { ShoppingCart, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Cart, CartItem } from '../types/types.ts'
import CartService from '../services/cartService.ts'
import { useAuthStore } from '../stores/authStore.ts'
import { AnimatePresence, motion } from 'framer-motion'
import LoadingSpinner from './LoadingSpinner.tsx'
import { useCartStore } from '../stores/cartStore.ts'

const API_URL=import.meta.env.VITE_API_URL;

function CartItem({ item, userId, setCart }: { item: CartItem, userId: number | null, setCart: (cart: Cart | null) => void }) {
    const handleRemove = () => {
        CartService.removeProductFromCart(userId, item.product.id).then((resp) => setCart(resp))
    }

    return (
        <div className='grid grid-cols-[100px_1fr_20px] border-b border-b-gray-200'>
            <div className='w-[100px]'>
                <img src={`${API_URL}/pictures/?i=${item.product.picturePathsSm[0]}`} alt={`${item.product.name}`} />
            </div>
            <div className='p-1 flex flex-col'>
                <span className='text-gray-200'><span className='font-semibold'>{item.product.brandName}</span> {item.product.name}</span>
                <span className='text-gray-200'>{item.quantity} x {item.product.discountedPrice ? item.product.discountedPrice : item.product.price}$</span>
            </div>
            <div>
                <span onClick={handleRemove} className='text-gray-200 hover:text-primary-red'><X size={15}/></span>
            </div>
        </div>
    )
}

export default function ShoppingCartSidePanel() {
    const [isOpen, setIsOpen] = useState(false)
    const [isClearInProgress, setIsClearInProgress] = useState(false)
    const user = useAuthStore(state => state.user)
    const cart = useCartStore(state => state.cart)
    const loading = useCartStore(state => state.loading)
    const setCart = useCartStore(state => state.setCart)
    const setLoading = useCartStore(state => state.setLoading)
    const total = cart?.cartItems.reduce((sum, item) => {
        return sum + (item.product.discountedPrice ?? item.product.price) * item.quantity
    }, 0) ?? 0

    useEffect(() => {
        setLoading(true)
        CartService.fetchCart(user ? user.id : null).then(resp => {
            setCart(resp)
            setLoading(false)
        })
    }, [user, setCart, setLoading])

    const handleClearCart = () => {
        if (isClearInProgress) return

        setIsClearInProgress(true)

        CartService.clearCart(user ? user.id : null).then((resp) => {
            setCart(resp)
            setIsClearInProgress(false)
        })
    }

    const handlePlaceOrder = () => {

    }

    return (
        <>
            <div className='menuitem relative'>
                <ShoppingCart size={25} onClick={() => setIsOpen(prev => !prev)} />
                { cart && cart.cartItems.length > 0 && <span className='absolute top-0 right-0 px-2 py-1 rounded-full bg-red-500/50 text-[10px] text-white hover:text-white'>{cart.cartItems.length < 10 ? cart.cartItems.length : '9+'}</span> }
            </div>
            <AnimatePresence>
                { isOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ ease: 'easeInOut' }}
                        className='fixed inset-0 z-50 backdrop-blur-sm'
                        onClick={() => setIsOpen(prev => !prev)}
                    >
                        <motion.div
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: 10 }}
                            transition={{ ease: 'easeInOut' }}
                            className='absolute right-0  grid grid-rows-[50px_1fr_125px] bg-gray-secondary h-full w-[20dvw] min-w-[250px] max-w-[400px]'
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className='h-full relative flex flex-col items-center justify-center'>
                                <span className='text-xl text-gray-200'>Your cart</span>
                                <button onClick={() => setIsOpen(false)} className='absolute top-1/2 right-0 -translate-1/2 text-gray-200 hover:text-primary-red'><X size={25} /></button>
                            </div>
                            <div className='h-full border-t border-t-gray-900 border-b border-b-gray-900 overflow-y-scroll'>
                                { loading ? (
                                    <div className='flex h-full justify-center items-center'>
                                        <LoadingSpinner />
                                    </div>
                                ) : cart ? (
                                    cart.cartItems.map((item: CartItem) => <CartItem key={item.id} item={item} userId={user ? user.id : null} setCart={setCart} />)
                                ) : (
                                    <span className='text-gray-200 text-xl text-center'>Failed to load user cart</span>
                                ) }
                            </div>
                            <div className='w-full px-4 text-gray-200'>
                                <div className='grid mt-2 grid-cols-2 gap-2 items-center justify-between'>
                                    <span className='text-lg font-semibold'>Total</span>
                                    <span className='text-lg text-right font-semibold'>{total}$</span>

                                    <button onClick={handlePlaceOrder} className='button-add !rounded-xl'><span>Place order</span></button>
                                    <button onClick={handleClearCart} className={`button-remove !rounded-xl ${isClearInProgress && 'button-disabled flex justify-center'}`}>{isClearInProgress ? <div className='h-7 w-7'><LoadingSpinner /></div> : <span>Clear cart</span>}</button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
