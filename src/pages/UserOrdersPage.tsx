import {type ReactElement, useEffect, useMemo, useState} from 'react'
import { toast } from 'react-hot-toast'
import { useSearchParams } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore.ts'
import OrderService from '../services/orderService.ts'
import ShopService from '../services/shopService.ts'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import OrderDetails from '../components/OrderDetails.tsx'
import OrderCard from '../components/OrderCard.tsx'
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
                <OrderCard key={o.orderId} order={o} openDetails={openDetails} productMap={productMap} />
            )}

            { details && <OrderDetails order={details} products={productMap} close={closeDetails} setOrders={setOrders} /> }
        </div>
    )
}
