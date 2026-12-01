import type { Product } from '../types/types.ts'
import { type ChangeEvent, type MouseEvent, type ReactElement, useState } from 'react'
import { motion } from 'framer-motion'
import { useAuthStore } from '../stores/authStore.ts'
import CartService from '../services/cartService.ts'
import LoadingSpinner from './LoadingSpinner.tsx'
import { ArrowRight, BadgePercent, Minus, Plus, ShoppingCart } from 'lucide-react'
import { useCartStore } from '../stores/cartStore.ts'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL

export default function ProductCard ({ product }: { product: Product }): ReactElement {
    const [hover, setHover] = useState<boolean>(false)
    const [loading, setLoading] = useState<boolean>(false)
    const [amount, setAmount] = useState<number>(1)
    const [buttonHover, setButtonHover] = useState<boolean>(false)
    const user = useAuthStore(state => state.user)
    const setCart = useCartStore(state => state.setCart)

    const handleAddToCart = (e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault()
        if (loading || product.stock === 0) return
        setLoading(true)
        CartService.addProductToCart(user ? user.id : null, product.id, amount).then((cart) => {
            setCart(cart)
        }).catch((error) => {
            toast.error((error as Error).message)
        }).finally(() => {
            setLoading(false)
        })
    }

    const handleChangeAmount = (e: MouseEvent<SVGSVGElement> | ChangeEvent<HTMLInputElement>, x: number) => {
        e.preventDefault()
        if (product.stock < x || x < 1 || !x) return
        setAmount(x)
    }

    return (
        <Link to={`/product?p=${product.id}`} key={product.id} className='relative flex flex-col p-4 pb-20 rounded-xl bg-gray-secondary hover:bg-gray-secondary-hover w-[95vw] lg:w-[15vw] max-w-[300px]' onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <div className='w-[100%] h-[200px] flex justify-center items-center'>
                <motion.img
                    initial={{ scale: 1 }}
                    animate={{ scale: hover ? 1.05 : 1, rotate: hover ? -1 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className='h-[200px]'
                    src={`${API_URL}/pictures/?i=${product.picturePathsMd[0] ?? ''}`}
                    alt={`Picture of ${product.name}`}
                />
            </div>
            { product.discount && <BadgePercent fill='#ff5252' size={28} className='absolute top-0 right-0 translate-y-1/3 -translate-x-1/3' /> }
            <div className='h-px w-full bg-gradient-to-r from-transparent mb-2 via-gray-400/20 to-transparent' />
            <span className='text-white font-bold text-center'>{product.brandName} {product.name}</span>
            <span className='text-white my-2 font-semibold text-xl text-center'>{product.discount ? product.discountedPrice.toFixed(2) : product.price}$</span>
            <span className='text-white/60 text-sm text-center'>{product.stock} pcs</span>
            <div className='absolute inset-x-4 bottom-4'>
                <button onMouseEnter={() => setButtonHover(true)} onMouseLeave={() => setButtonHover(false)} onClick={handleAddToCart} className={`button-add flex gap-4 h-[52px] items-center justify-center !rounded-md ${product.stock === 0 && 'button-disabled'}`}>
                    { loading ? <div className='flex h-7 w-7 items-center justify-center [&_svg]:h-4 [&_svg]:w-4'><LoadingSpinner /></div> : (
                        <div className='relative flex gap-2'>
                            <motion.span animate={{ x: buttonHover ? 10 : 0, scale: buttonHover ? 1 : 0.75 }}>
                                <ArrowRight size={28} />
                            </motion.span>
                            <motion.span animate={{ scale: buttonHover ? 1.1 : 1 }}>
                                <ShoppingCart size={28} />
                            </motion.span>
                        </div>
                    ) }
                    <div
                        onMouseEnter={() => setButtonHover(false)} onMouseLeave={() => setButtonHover(true)}
                        className='buy-button-amount-container flex justify-center items-center hover:bg-black/50 p-2 rounded-xl'
                        onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                        }}
                    >
                        <span className='hover:text-primary-cyan'><Minus onClick={(e) => handleChangeAmount(e, amount - 1)} /></span>
                        <input className='w-[40px] text-center' type='number' onClick={(e) => e.preventDefault()} onChange={(e) => handleChangeAmount(e, parseInt(e.target.value))} value={amount} />
                        <span className='hover:text-primary-cyan'><Plus onClick={(e) => handleChangeAmount(e, amount + 1)}/></span>
                    </div>
                </button>
            </div>
        </Link>
    )
}
