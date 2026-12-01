import { type ReactElement, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowLeft, ArrowRight, BanknoteArrowDown, BanknoteCheck, Check, ClockAlert, X } from 'lucide-react'
import OrderService from '../services/orderService.ts'
import ShopService from '../services/shopService.ts'
import { useAuthStore } from '../stores/authStore.ts'
import type { OrderDTO, OrderState, Product } from '../types/types.ts'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import OrderCard from '../components/OrderCard.tsx'
import OrderDetails from '../components/OrderDetails.tsx'

const ORDER_STATES = [ 'AWAITING_PAYMENT', 'PAID', 'CANCELLED', 'SHIPPED', 'EXPIRED' ]
const ORDER_STATE_ICONS = new Map([
    ['AWAITING_PAYMENT', <BanknoteArrowDown />],
    ['PAID', <BanknoteCheck />],
    ['CANCELLED', <X />],
    ['SHIPPED', <Check />],
    ['EXPIRED', <ClockAlert />],
])

export default function ManageOrdersPage(): ReactElement {
    const [orders, setOrders] = useState<OrderDTO[] | null>(null)
    const [products, setProducts] = useState<Product[] | null>(null)
    const [params, setParams] = useSearchParams()
    const user = useAuthStore(state => state.user)
    const navigate = useNavigate()
    const loading = !orders || !products
    const hasPermission = user && user.roles && (user.roles.find(role => role.authority === 'ROLE_WORKER') || user.roles.find(role => role.authority === 'ROLE_ADMIN'))
    const productMap = useMemo(() => new Map(products && products.map((p: Product) => [p.id, p])), [products])
    const orderMap = useMemo(() => new Map(orders && orders.map((o: OrderDTO) => [o.orderId, o])), [orders])
    const stateFilter: OrderState = useMemo(() => {
        const stateParam = params.get('state')
        if (!stateParam || !ORDER_STATES.includes(stateParam)) return 'AWAITING_PAYMENT'
        return stateParam as OrderState ?? 'AWAITING_PAYMENT'
    }, [params])
    const orderFilter: OrderDTO | null = useMemo(() => {
        if (!orderMap) return null

        const orderParam = params.get('order')
        if (!orderParam) return null

        const value = parseInt(orderParam)
        if (isNaN(value)) return null

        return orderMap.get(value) ?? null
    }, [params, orderMap])

    const changeStateFilter = (state: OrderState) => {
        const nextParams = new URLSearchParams()
        nextParams.set('state', state)
        setParams(nextParams)
    }

    const changeOrderFilter = (orderId: number | null) => {
        const nextParams = new URLSearchParams(params)
        if (orderId) nextParams.set('order', `${orderId}`)
        else nextParams.delete('order')
        setParams(nextParams)
    }

    useEffect(() => {
        ShopService.fetchProductList()
            .then((resp: Product[]) => setProducts(resp))
            .catch((e: unknown) => toast.error((e as Error).message ?? 'Unknown error while loading products'))
    }, [])

    useEffect(() => {
        OrderService.fetchOrdersByState(stateFilter)
            .then((resp: OrderDTO[]) => {
                setOrders(resp)
            })
            .catch((e: unknown) => {
                toast.error((e as Error).message ?? 'Unknown error while loading orders')
                navigate('/')
            })
    }, [stateFilter, navigate])

    useEffect(() => {
        console.log(user?.roles)
    }, [user]);

    return (
        <>
            { hasPermission ?
                <div className='relative w-full flex flex-col items-center'>
                    <div className='w-full absolute top-0 left-0 flex justify-between px-5'>
                        <button
                            type='button'
                            onClick={() => navigate('/worker-hub')}
                            className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                        >
                            <span className='flex gap-2 items-center'><ArrowLeft />HUB</span>
                        </button>
                    </div>
                    <div className='w-full lg:w-[80dvw]'>

                        <div className='flex flex-col gap-4'>
                            <h2 className='text-2xl text-white/80 text-center mt-14 lg:mt-4'>Manage orders</h2>
                            <div className='flex flex-col lg:flex-row px-2 lg:p-0 gap-2 flex-nowrap'>
                                { ORDER_STATES.map((state) =>
                                    <div
                                        key={state}
                                        onClick={() => {
                                            if (stateFilter === state) return
                                            setOrders(null)
                                            changeStateFilter(state as OrderState)
                                        }}
                                        className={`relative flex items-center justify-center gap-2 bg-gray-secondary w-full text-center rounded-md border-2 text-white/80 px-0 py-4 select-none cursor-pointer hover:bg-primary-cyan/5 hover:border-secondary-cyan/30 ${state === stateFilter ? '!border-primary-cyan bg-primary-cyan/10 font-semibold' : 'border-gray-secondary-hover'}`}
                                    >
                                        { ORDER_STATE_ICONS.get(state) }
                                        { state.replaceAll('_', ' ') }
                                        { state === stateFilter && orders && <span className='text-white/50 text-nowrap font-thin'>({orders.length})</span> }
                                        { state === stateFilter && loading &&
                                            <div onClick={(e) => e.stopPropagation()} className='absolute w-full h-full flex items-center justify-center bg-white/30 cursor-not-allowed'>
                                                <LoadingSpinner />
                                            </div>
                                        }
                                    </div>
                                )}
                            </div>

                            <div className='px-2 lg:p-0 flex flex-col items-center w-full'>
                                { !loading && orders.length > 0 && orders.map((o: OrderDTO) =>
                                    <OrderCard key={o.orderId} order={o} productMap={productMap} openDetails={() => changeOrderFilter(o.orderId)} />
                                )}
                                { !loading && productMap && orderFilter &&
                                    <OrderDetails order={orderFilter} products={productMap} close={() => changeOrderFilter(null)} isManageInstance={true} setOrders={setOrders} />
                                }
                                { !loading && orders.length === 0 && <p className='text-center my-5 text-orange-400/70'>No orders within state {stateFilter.replaceAll('-', ' ')}</p> }
                            </div>
                        </div>
                    </div>
                </div> :
                <div className='w-full h-full'>
                    <div className='h-full flex flex-col items-center justify-center'>
                        <h3 className='text-xl text-white/80'>You don't have permission to view this page</h3>
                        <button className='button-add !w-fit !px-8 !rounded-md' onClick={() => navigate('/')}><span className='flex items-center gap-2'>Home <ArrowRight /></span></button>
                    </div>
                </div>
            }
        </>
    )
}