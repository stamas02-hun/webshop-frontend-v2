import {
    type Dispatch,
    type MouseEvent as ReactMouseEvent,
    type PointerEvent as ReactPointerEvent,
    type ReactElement,
    type SetStateAction,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import type { LoginResponse, Product, ProductReview } from '../types/types.ts'
import ShopService from '../services/shopService.ts'
import { motion } from 'motion/react'
import { AnimatePresence } from 'framer-motion'
import { createPortal } from 'react-dom'
import formatPrice from '../utils/formatPrice.ts'
import { Minus, Plus, ShoppingCartPlus, Star, X } from 'lucide-react'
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

function RenderRatingStars({ rating, reviewCount, displayAvgRating }: { rating: number | null, reviewCount: number, displayAvgRating: boolean }): ReactElement {
    const ratingWhole = useMemo(() => rating ? rating - (rating % 1) : 0, [rating])
    const ratingFrac = useMemo(() => rating ? Math.ceil(parseFloat((rating % 1).toPrecision(2)) * 100) : 0, [rating])
    const size = displayAvgRating ? 24 : 16

    return (
        <div className='flex gap-1'>
            {
                Array.from({ length: 5 }).map((_, i) =>
                    i < ratingWhole ? (
                        <Star key={i} size={size} fill='#facc15' stroke='#facc15' strokeWidth={1} />
                    ) : i === ratingWhole ? (
                        displayAvgRating ?
                            <div key={i}>
                                <svg width='0' height='0' className='absolute'>
                                    <defs>
                                        <linearGradient id='star-gradient' x1='0%' y1='0%' x2='100%' y2='0%'>
                                            <stop offset={`${ratingFrac}%`} stopColor='#facc15' />
                                            <stop offset={`${ratingFrac}%`} stopColor='#ffffff00' />
                                        </linearGradient>
                                    </defs>
                                </svg>

                                <Star size={size} fill='url(#star-gradient)' stroke='#facc15' strokeWidth={1} />
                            </div> :
                            <Star key={i} size={size} stroke='#facc15' strokeWidth={1} />
                    ) : (
                        <Star key={i} size={size} stroke='#facc15' strokeWidth={1} />
                    )
                )
            }

            { displayAvgRating && <span>{ratingWhole}{ratingFrac > 0 && <>.{ratingFrac}</>} / 5 - {reviewCount} reviews</span> }
        </div>
    )
}

function ReviewInput({ user, productId, updateReviews, deleteReview }: { user: LoginResponse | null, productId: number, updateReviews: (r: ProductReview, editing: boolean) => void, deleteReview: (reviewId: number) => void }): ReactElement {
    const [open, setOpen] = useState<boolean>(false)
    const [rating, setRating] = useState<number>(0)
    const [hovered, setHovered] = useState<number | null>(null)
    const [comment, setComment] = useState<string>('')
    const [reviewId, setReviewId] = useState<number | null>(null)

    useEffect(() => {
        ShopService.fetchReviewByProductIdAndUserId(productId).then(r => {
            if (r) {
                setReviewId(r.id)
                setRating(r.rating)
                setComment(r.comment)
            }
        })
    }, [productId]);

    const handleSubmitReview = async () => {
        if (rating === 0) {
            toast.error('You need to provide a rating to post a review')
            return
        }

        try {
            const newReview: ProductReview = reviewId ? await ShopService.editProductReview(reviewId, rating, comment) : await ShopService.postProductReview(productId, rating, comment)
            updateReviews(newReview, !!reviewId)
            toast.success(`Review ${reviewId ? 'updated' : 'posted'} successfully`)
            setReviewId(newReview.id)
            setOpen(false)
        } catch (error) {
            toast.error((error as Error).message)
        }
    }

    const handleDeleteReview = async () => {
        try {
            await ShopService.deleteProductReview(reviewId ?? 0)
            deleteReview(reviewId ?? 0)
            setOpen(false)
            setReviewId(null)
            setRating(0)
            setComment('')
            toast.success('Review deleted successfully')
        } catch (error) {
            toast.error((error as Error).message)
        }
    }

    return (
        <div className='flex flex-col bg-gray rounded-md px-3 py-2 my-2'>
            { user ? (
                <>
                    <div className='flex justify-between items-center'>
                        { open ? (
                            <>
                                <h3 className='text-xl flex items-center'>{reviewId ? 'Edit' : 'New'} review</h3>
                                <button type='button' onClick={() => setOpen(false)} aria-label='Close review form' className='hover:text-primary-red cursor-pointer'><X /></button>
                            </>
                        ) : (
                            <span className='underline text-center w-full cursor-pointer hover:text-primary-cyan' onClick={() => setOpen(true)}>Click here to {reviewId ? 'edit your' : 'leave a'} review</span>
                        )}
                    </div>
                    <AnimatePresence>
                        { open &&
                            <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ ease: 'easeInOut' }}
                            >
                                <div className='flex gap-1 my-2'>
                                    {
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <Star
                                                key={i}
                                                size={24}
                                                stroke='#facc15'
                                                strokeWidth={1}
                                                fill={i < rating ? '#facc15' : i <= (hovered ?? -1) ? '#facc1530' : '#ffffff00'}
                                                onClick={() => setRating(i + 1)}
                                                onMouseEnter={() => setHovered(i)}
                                                onMouseLeave={() => setHovered(null)}
                                                className='cursor-pointer'
                                            />
                                        ))
                                    }

                                    <span className='mx-2'>{ rating > 0 && rating } {rating > 0 && <>star{rating > 1 && 's'}</>}</span>
                                </div>

                                <textarea placeholder='Write your thoughts about the product (optional)' value={comment} className='form-input-sm !text-left' onChange={(e) => setComment(e.target.value)} />

                                { reviewId ? (
                                    <div className='flex gap-2'>
                                        <button className={`button-add ${rating === 0 && 'button-disabled'} !rounded-md !px-4 !py-1 !w-fit`} onClick={handleSubmitReview}><span className='!text-base'>Save</span></button>
                                        <button className={`button-remove !rounded-md !px-4 !py-1 !w-fit`} onClick={handleDeleteReview}><span className='!text-base'>Delete</span></button>
                                    </div>
                                ) : (
                                    <button className={`button-add ${rating === 0 && 'button-disabled'} !rounded-md !px-4 !py-1 !w-fit`} onClick={handleSubmitReview}><span className='!text-base'>Submit</span></button>
                                ) }
                            </motion.div>
                        }
                    </AnimatePresence>
                </>
            ) : (
                <span className='text-center'><Link to='/signup' className='underline cursor-pointer hover:text-primary-cyan'>Sign up</Link> or <Link to='/login' className='underline cursor-pointer hover:text-primary-cyan'>log in</Link> to leave a review</span>
            )}

        </div>
    )
}

export default function ProductPage(): ReactElement {
    const [params] = useSearchParams()
    const [product, setProduct] = useState<Product | null>(null)
    const [displayedPicturePath, setDisplayedPicturePath] = useState<string | null>(null)
    const [openPicture, setOpenPicture] = useState<boolean>(false)
    const [quantity, setQuantity] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(false)
    const [productRating, setProductRating] = useState<number | null>(null)
    const [productReviews, setProductReviews] = useState<ProductReview[]>([])

    const user = useAuthStore(state => state.user)
    const setCart = useCartStore(state => state.setCart)

    const productId: string | null = params && params.get('p')

    useEffect(() => {
        if (productId) ShopService.fetchProduct(parseInt(productId)).then(r => {
            setProduct(r)
            setDisplayedPicturePath(r.picturePathsMd[0])
        })
    }, [productId])

    useEffect(() => {
        if (productId) {
            ShopService.fetchProductReviews(parseInt(productId!)).then(r => setProductReviews(r))
            ShopService.fetchProductRating(parseInt(productId!)).then(r => setProductRating(r))
        }
    }, [productId]);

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

    const handleNewReview = (review: ProductReview, editing: boolean) => {
        const updatedReviews = editing ? [review, ...productReviews.filter(r => r.id !== review.id)] : [review, ...productReviews]
        setProductRating(updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length)
        setProductReviews(updatedReviews)
    }

    const handleDeleteReview = (reviewId: number) => {
        const updatedReviews = productReviews.filter(r => r.id !== reviewId)
        setProductRating(updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length)
        setProductReviews(updatedReviews)
    }

    return (
        <>
            <div className='flex items-center justify-center py-4 px-8 w-full'>
                <div className='rounded-xl p-6 w-full h-full bg-gray-secondary text-white/80 overflow-y-auto'>
                    { product ?
                        <h1 className='text-xl font-semibold text-center'>{product.brandName} {product.name}</h1> :
                        <h1 className='text-xl font-semibold text-center'>Loading...</h1>
                    }

                    { product &&
                        <div className='lg:grid lg:grid-cols-[40%_1fr] gap-10'>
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

                            <div className='grid grid-cols-[20%_1fr] content-start self-start mt-10'>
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
                                        <span className='flex gap-2 items-center'><ShoppingCartPlus /> Add to cart</span>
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

                                <div className='col-span-2 flex flex-col mt-10'>
                                    <h2 className='text-xl'>Reviews</h2>
                                    <div className='rounded-md border border-gray p-4'>
                                        <RenderRatingStars rating={productRating} reviewCount={productReviews.length} displayAvgRating={true} />

                                        <div className='flex flex-col gap-2 mt-2'>
                                            {
                                                Array.from({ length: 5 }).map((_, i) => (
                                                    <div key={i} className='grid grid-cols-[50px_1fr_50px] gap-5 items-center text-nowrap'>
                                                        <span>{5 - i} star{i < 4 && 's'}</span>
                                                        <div
                                                            className='rounded-full bg-gray h-[10px] w-full'
                                                            style={{ background: `linear-gradient(to right, #facc15 ${(productReviews.filter(p => p.rating === (5 - i)).length / productReviews.length) * 100}%, #ffffff08 ${(productReviews.filter(p => p.rating === (5 - i)).length / productReviews.length) * 100}%)` }}
                                                        />
                                                        <span>{productReviews.filter(p => p.rating === (5 - i)).length}</span>
                                                    </div>
                                                ))
                                            }
                                        </div>
                                    </div>

                                    <div className='flex flex-col mt-2'>
                                        { <ReviewInput user={user} productId={parseInt(productId ?? '0')} updateReviews={handleNewReview} deleteReview={handleDeleteReview} /> }
                                        {
                                            productReviews.map(r => (
                                                <div key={r.id} className='border-t border-gray bg-gray rounded-md px-3 py-2 my-2'>
                                                    <div className='flex items-center gap-2'>
                                                        <h3 className='font-semibold'>{r.userName}</h3>
                                                        <RenderRatingStars rating={r.rating} reviewCount={0} displayAvgRating={false} />
                                                    </div>
                                                    <p>{r.comment}</p>
                                                </div>
                                            ))
                                        }
                                    </div>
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
