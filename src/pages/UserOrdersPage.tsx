import {type ReactElement, useEffect, useMemo, useState} from 'react'
import { toast } from 'react-hot-toast'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import type { LoginResponse, OrderDTO, Product  } from '../types/types.ts'
import OrderService from '../services/orderService.ts'
import ShopService from '../services/shopService.ts'
import { useAuthStore } from '../stores/authStore.ts'

const API_URL = import.meta.env.VITE_API_URL

const ORDER_STATUS_COLORS: Record<string, string> = {
    AWAITING_PAYMENT: 'text-[#e88f13]',
    PAID: 'text-[#28bf0d]',
    CANCELLED: 'text-[#e30b0b]',
    EXPIRED: 'text-[#e30b0b]',
    SHIPPED: 'text-[#28bf0d]'
}

export default function UserOrders (): ReactElement {
    const [orders, setOrders] = useState<OrderDTO[] | null>(null)
    const [products, setProducts] = useState<Product[] | null>(null)
    const [loading, setLoading] = useState(true)
    const user: LoginResponse | null = useAuthStore(state => state.user)
    const userId = user?.id

    const productMap: Map<number, Product> = useMemo(() => new Map(products?.map(p => [p.id, p])), [products])

    useEffect(() => {
        ShopService.fetchProductList()
            .then(resp => setProducts(resp))
            .catch(e => {
                toast.error((e as Error).message ?? 'Unknown error while fetching products')

            })
    }, []);


    useEffect(() => {
        if (!userId) return

        let ignore = false

        OrderService.fetchUserOrders(userId)
            .then((resp) => {
                console.log(resp)
                if (!ignore) setOrders(resp)
            })
            .catch((e) => {
                if (!ignore) toast.error((e as Error).message ?? 'Unknown error while fetching orders')
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })

        return () => {
            ignore = true
        }
    }, [userId])



    return (
        <div className='flex flex-col items-center w-full max-w-[1000px]'>
            <h1 className='text-4xl text-white/80 my-4'>Order history</h1>

            { loading ? (
                <div className='p-10'>
                    <LoadingSpinner />
                </div>
            ) : !orders ? (
                <span className='text-primary-red'>Failed to load order history</span>
            ) : orders.length === 0 ? (
                <span className='text-white/80'>You have no past orders</span>
            ) : orders.map((o: OrderDTO) =>
                <>
                    <div className='order-card'>
                        <div className='flex justify-between items-center'>
                            <span className='text-white/60'>#{o.orderId}</span>
                            <span className={`${ORDER_STATUS_COLORS[o.state]} text-sm`}>{o.state.replaceAll('_', ' ')}</span>
                        </div>
                        { o.items.map((item) => {
                                const product = productMap.get(item.productId)!

                                return (
                                    <div className='grid grid-cols-[100px_1fr] gap-4'>
                                        <img
                                            src={`${API_URL}/pictures/?i=${product.picturePathsSm[0]}`}
                                            alt='Product picture'/>

                                        <div className='flex justify-between items-center'>
                                            <div className=''>
                                                <p><span className='font-semibold'>{product.brandName}</span> {product.name}</p>
                                                <p>{item.quantity} pcs</p>
                                            </div>
                                            <span>{item.price * item.quantity}$</span>
                                        </div>
                                    </div>
                                )
                        })}
                        <div className='w-full order-price-container'>
                            <p className='text-right font-semibold'>{o.totalPrice}$</p>
                        </div>
                    </div>
                </>
            )}
        </div>
    )
}
