import {type ReactElement, useEffect, useMemo, useState} from 'react'
import { toast } from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore.ts'
import OrderService from '../services/orderService.ts'
import ShopService from '../services/shopService.ts'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import OrderDetails from '../components/OrderDetails.tsx'
import OrderProductRow from '../components/OrderProductRow.tsx'
import { ORDER_STATUS_BG, ORDER_STATUS_COLORS } from '../lib/orderStatusColors.ts'
import type { LoginResponse, OrderDTO, Product  } from '../types/types.ts'

export default function UserOrders (): ReactElement {
    const [orders, setOrders] = useState<OrderDTO[] | null>(null)
    const [products, setProducts] = useState<Product[] | null>(null)
    const [loading, setLoading] = useState(true)
    const [searchParams, setSearchParams] = useSearchParams()
    const user: LoginResponse | null = useAuthStore(state => state.user)
    const userId = user?.id

    const productMap: Map<number, Product> = useMemo(() => new Map(products && products.map(p => [p.id, p])), [products])
    const details: OrderDTO | null = useMemo(() => {
        const orderParam = searchParams.get('order')
        if (!orders || !orderParam) return null

        const orderId = Number(orderParam)
        return Number.isInteger(orderId)
            ? orders.find(order => order.orderId === orderId) ?? null
            : null
    }, [orders, searchParams])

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

    const openDetails = (order: OrderDTO) => {
        setSearchParams((params) => {
            const nextParams = new URLSearchParams(params)
            nextParams.set('order', order.orderId.toString())
            return nextParams
        })
    }

    const closeDetails = () => {
        setSearchParams((params) => {
            const nextParams = new URLSearchParams(params)
            nextParams.delete('order')
            return nextParams
        })
    }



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
            ) : orders && orders.map((o: OrderDTO) =>
                <div key={o.orderId} className='order-card' onClick={() => openDetails(o)}>
                    <div className='flex justify-between items-center'>
                        <span className='text-white/60'>#{o.orderId}</span>
                        <span className={`${ORDER_STATUS_COLORS[o.state]} text-xs py-1 px-2 rounded-full border ${ORDER_STATUS_BG[o.state]}`}>{o.state.replaceAll('_', ' ')}</span>
                    </div>
                    <div className='order-items-container min-h-0 max-h-[25dvh] overflow-y-auto'>
                        { products && o.items.map((item) => {
                            const product = productMap.get(item.productId)!

                            return (
                                <OrderProductRow key={product.id} product={product} quantity={item.quantity} price={item.price} />
                            )
                        })}
                    </div>
                    <div className='w-full pt-1 order-price-container'>
                        <p className='text-right text-white/30'>Total: <span className='font-semibold text-white/80'>{o.totalPrice}$</span></p>
                    </div>
                </div>
            )}

            { details && <OrderDetails order={details} products={productMap} close={closeDetails} /> }
        </div>
    )
}
