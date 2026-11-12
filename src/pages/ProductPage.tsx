import { type Dispatch, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactElement, type SetStateAction, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Product } from '../types/types.ts'
import ShopService from '../services/shopService.ts'
import { motion } from 'motion/react'
import { AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import formatPrice from '../utils/formatPrice.ts'
import { Minus, Plus, ShoppingCartPlus, X } from 'lucide-react'
import CartService from '../services/cartService.ts'
import toast from 'react-hot-toast'
import { useAuthStore } from '../stores/authStore.ts'
import { useCartStore } from '../stores/cartStore.ts'

const API_URL = import.meta.env.VITE_API_URL

function ImageViewer({ setOpenPicture, displayedPicturePath, product }: { setOpenPicture: Dispatch<SetStateAction<boolean>>, displayedPicturePath: string, product: Product }): ReactElement {
    const [zoom, setZoom] = useState<boolean>(false)
    const dragStart = useRef({ x: 0, y: 0, scrollLeft: 0, scrollTop: 0 })
    const didDrag = useRef(false)
    const suppressClick = useRef(false)

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>): void => {
        event.stopPropagation()
        if (!zoom) return

        const viewer = event.currentTarget
        viewer.setPointerCapture(event.pointerId)
        dragStart.current = {
            x: event.clientX,
            y: event.clientY,
            scrollLeft: viewer.scrollLeft,
            scrollTop: viewer.scrollTop,
        }
        didDrag.current = false
    }

    const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>): void => {
        if (!zoom || !event.currentTarget.hasPointerCapture(event.pointerId)) return

        const deltaX = event.clientX - dragStart.current.x
        const deltaY = event.clientY - dragStart.current.y
        didDrag.current ||= Math.abs(deltaX) > 8 || Math.abs(deltaY) > 8
        event.currentTarget.scrollLeft = dragStart.current.scrollLeft - deltaX
        event.currentTarget.scrollTop = dragStart.current.scrollTop - deltaY
    }

    const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>): void => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }

        if (zoom && !didDrag.current) {
            suppressClick.current = true
            setZoom(false)
        }
    }

    const handleViewerClick = (event: ReactMouseEvent<HTMLDivElement>): void => {
        event.stopPropagation()
        didDrag.current = false
    }

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed z-[1000] inset-0 backdrop-blur-sm flex items-center justify-center p-4 cursor-pointer'
            onClick={() => {
                setOpenPicture(false)
                setZoom(false)
            }}
        >
            <div
                className={`relative flex items-center justify-center h-[90dvh] w-[90dvw] overflow-auto rounded-xl bg-gray-secondary select-none ${zoom ? 'cursor-grab active:cursor-grabbing' : ''}`}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onClick={handleViewerClick}
            >
                <img
                    src={`${API_URL}/pictures/?i=${(displayedPicturePath ?? '').replace('-md.', '.')}`}
                    alt={`Picture of ${product?.brandName ?? ''} ${product?.name ?? ''}`}
                    className={`max-h-[90dvh] ${zoom ? 'scale-150' : 'scale-100 cursor-zoom-in'}`}
                    draggable={false}
                    onClick={(e) => {
                        e.stopPropagation()
                        if (suppressClick.current) {
                            suppressClick.current = false
                            return
                        }
                        if (didDrag.current) {
                            return
                        }
                        setZoom(prev => !prev)
                    }}
                />
                { !zoom && <X className='absolute top-0 right-0 -translate-x-3 translate-y-3 text-white hover:text-primary-red' onClick={() => setOpenPicture(false)} /> }
            </div>
        </motion.div>,
        document.body
    )
}

export default function ProductPage(): ReactElement {
    const [params, setParams] = useSearchParams()
    const [product, setProduct] = useState<Product | null>(null)
    const [displayedPicturePath, setDisplayedPicturePath] = useState<string | null>(null)
    const [openPicture, setOpenPicture] = useState<boolean>(false)
    const [quantity, setQuantity] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(false)
    const user = useAuthStore(state => state.user)
    const setCart = useCartStore(state => state.setCart)

    const productId: string | null = params && params.get('p')

    useEffect(() => {
        if (productId) ShopService.fetchProduct(parseInt(productId)).then(r => {
            setProduct(r)
            setDisplayedPicturePath(r.picturePathsMd[0])
        })
    }, [productId])

    const handleAddToCart = () => {
        if (loading || product!.stock === 0) return
        setLoading(true)
        CartService.addProductToCart(user ? user.id : null, product!.id, quantity).then((cart) => {
            setCart(cart)
        }).catch((error) => {
            toast.error((error as Error).message)
        }).finally(() => {
            setLoading(false)
        })
    }

    return (
        <>
            <div className='flex items-center justify-center py-4 px-8 w-full'>
                <div className='rounded-xl p-6 w-full h-full bg-gray-secondary text-white/80'>
                    { product ?
                        <h1 className='text-xl font-semibold text-center'>{product.brandName} {product.name}</h1> :
                        <h1 className='text-xl font-semibold text-center'>Loading...</h1>
                    }

                    { product &&
                        <div className='grid grid-cols-[40%_1fr] gap-10'>
                            <div className='flex flex-col items-center w-full'>
                                <div className='relative w-full max-w-[500px] aspect-square my-5'>
                                    <img
                                        className='w-full h-full object-contain cursor-zoom-in'
                                        src={`${API_URL}/pictures/?i=${displayedPicturePath ?? ''}`}
                                        alt={`Picture of ${product.brandName} ${product.name}`}
                                        onClick={() => setOpenPicture(true)}
                                    />
                                    <div className=' w-full overflow-x-auto px-1 pb-2 opacity-25 hover:opacity-100'>
                                        <div className='flex w-max min-w-full items-center justify-center gap-2'>
                                            { product.picturePathsMd.map(p => (
                                                <img
                                                    key={p}
                                                    className='h-15 w-15 shrink-0 cursor-pointer object-cover hover:scale-110 transition-all duration-300'
                                                    src={`${API_URL}/pictures/?i=${p.replace('-md.', '-sm.')}`}
                                                    alt={`Picture of ${product.brandName} ${product.name}`}
                                                    onClick={() => setDisplayedPicturePath(p)}
                                                />
                                            )) }
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className='grid grid-cols-[20%_1fr] content-start self-start mt-[50px]'>
                                <p>Brand</p>
                                <p>{product.brandName}</p>

                                <p>Name</p>
                                <p>{product.name}</p>

                                <p>Stock</p>
                                <p>{product.stock}</p>

                                <p>Description</p>
                                <p>{product.description}</p>

                                <p>{product.discount ? 'Original price' : 'Price'}</p>
                                <p className={`${!product.discount ? 'font-semibold text-xl' : 'text-white/40 line-through'}`}>{product.price}$</p>

                                { product.discount && (
                                    <>
                                        <p>Discount</p>
                                        <p>-{product.discount}%</p>

                                        <p>Discounted price</p>
                                        <p className='font-semibold text-xl'>{formatPrice(product.discountedPrice)}</p>
                                    </>
                                ) }

                                <div className='col-span-2 flex items-center'>
                                    <button onClick={handleAddToCart} className='button-add !rounded-md !px-10 !py-2 !w-fit flex gap-4'>
                                        <span className='flex gap-2'><ShoppingCartPlus /> Add to cart</span>
                                        <div className='flex items-center quantity-input'>
                                            <Minus
                                                className='text-white/70 hover:text-white hover:scale-110'
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setQuantity(prev => prev > 1 ? prev - 1 : 1)
                                                }}
                                            />
                                            <input type='number' min={1} max={product.stock} className='w-[40px] text-center' value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value))} />
                                            <Plus
                                                className='text-white/70 hover:text-white hover:scale-110'
                                                onClick={(e) => {
                                                    e.stopPropagation()
                                                    setQuantity(prev => prev < product.stock ? prev + 1 : prev)
                                                }}
                                            />
                                        </div>
                                    </button>
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
            <AnimatePresence>
                { openPicture &&
                    <ImageViewer setOpenPicture={setOpenPicture} displayedPicturePath={displayedPicturePath!} product={product!} />
                }
            </AnimatePresence>
        </>
    )
}
