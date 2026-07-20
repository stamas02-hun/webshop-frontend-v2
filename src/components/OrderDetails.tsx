import { type Dispatch, type ReactElement, type SetStateAction, useState } from 'react'
import { toast } from 'react-hot-toast'
import { CreditCard, X } from 'lucide-react'
import type { OrderDTO, OrderedItem, Product } from '../types/types.ts'
import { ORDER_STATUS_BG, ORDER_STATUS_COLORS } from '../lib/orderStatusColors.ts'
import OrderProductRow from './OrderProductRow.tsx'
import OrderService from '../services/orderService.ts'
import PaymentService from '../services/paymentService.ts'
import formatPrice from '../utils/formatPrice.ts'

export default function OrderDetails({ order, products, close, isManageInstance, setOrders }: { order: OrderDTO; products: Map<number, Product>; close: () => void, isManageInstance?: boolean; setOrders?: Dispatch<SetStateAction<OrderDTO[] | null>> }): ReactElement {
    const [loading, setLoading] = useState<boolean>(false)

    const getDateString = (date: Date): string => {
        return ((date as unknown) as string).slice(0, 10).replaceAll('-', '. ') + '. - ' + ((date as unknown) as string).slice(11).split('.')[0]
    }

    const handlePay = async () => {
        if (loading) return
        setLoading(true)
        try {
            const newOrder = await PaymentService.pay(order.orderId)
            toast.success(`Order ${newOrder.orderId} paid successfully`)
            close()
        } catch (e) {
            toast.error((e as Error).message ?? 'Unknown error while processing payment')
        } finally {
            setLoading(false)
        }
    }

    const handlePost = async (): Promise<void> => {
        OrderService.postOrder(order.orderId)
            .then((resp: OrderDTO[]) => {
                toast.success(`Order #${order.orderId} posted successfully`)
                if (setOrders) setOrders(resp)
                close()
            })
            .catch((error: Error) => toast.error(error.message))
    }

    const handleCancel = async (): Promise<void> => {

    }

    return (
        <>
            { order && order.state &&
                <div className='fixed inset-0 z-[160] flex items-center justify-center bg-black/30 backdrop-blur-md' onClick={close}>
                    <div className='w-fit bg-gray-secondary p-6 border border-primary-cyan rounded-xl flex flex-col' onClick={(e) => e.stopPropagation()}>
                        <div className='relative flex items-center justify-center pb-6 mb-4 order-card-header'>
                            <span className={`absolute left-0 ${ORDER_STATUS_COLORS[order.state]} text-xs py-1 px-2 rounded-full border ${ORDER_STATUS_BG[order.state]}`}>{order.state.replaceAll('_', ' ')}</span>
                            <h2 className='text-xl text-center text-white/80 font-semibold'>Order #{order.orderId}</h2>
                            <span className='absolute right-0 cursor-pointer text-white/80 hover:text-primary-red' onClick={close}><X /></span>
                        </div>

                        <div className='flex gap-8 text-white/80'>
                            <div>
                                <h3 className='font-semibold text-md text-center my-2'>Ordered items</h3>
                                <div className='flex flex-col min-h-0 px-2 max-h-[40dvh] overflow-y-auto order-items-container'>
                                    { order.items.map((item: OrderedItem) => {
                                        const product = products.get(item.productId)!

                                        return (
                                            <OrderProductRow key={product.id} product={product} price={item.price} quantity={item.quantity} />
                                        )
                                    })}
                                </div>
                            </div>

                            <div className='flex flex-col min-h-0'>
                                <h3 className='font-semibold text-md text-center my-2'>Order details</h3>
                                <div className='grid grid-cols-2 max-h-[40dvh] w-[20dvw] min-w-[400px] overflow-y-auto order-items-container px-2'>
                                    <span>Created at</span>
                                    <span className='text-right'>{getDateString(order.createdAt)}</span>
                                    { order.paidAt &&
                                        <>
                                            <span>Paid at</span>
                                            <span className='text-right'>{getDateString(order.paidAt)}</span>
                                        </>
                                    }
                                    { order.completedAt &&
                                        <>
                                            <span>Completed at</span>
                                            <span className='text-right'>{getDateString(order.completedAt)}</span>
                                        </>
                                    }

                                    <span className='mt-4'>County</span>
                                    <span className='text-right mt-4'>{order.addressCounty}</span>

                                    <span>ZIP</span>
                                    <span className='text-right'>{order.addressPostalCode}</span>

                                    <span>City</span>
                                    <span className='text-right'>{order.addressCity}</span>

                                    <span>Address</span>
                                    <span className='text-right'>{order.addressStreet} {order.addressHouseNumber}</span>

                                    { order.additionalInfo.length > 0 &&
                                        <>
                                            <span>Additional info</span>
                                            <span className='text-right'>{order.additionalInfo}</span>
                                        </>
                                    }

                                    <span className='mt-4'>Name</span>
                                    <span className='text-right mt-4'>{order.customerName}</span>

                                    <span>Phone number</span>
                                    <span className='text-right'>{order.customerPhoneNumber}</span>

                                    <span>E-mail address</span>
                                    <span className='text-right'>{order.customerEmail}</span>

                                    { (!(order.state === 'AWAITING_PAYMENT') || isManageInstance) &&
                                        <>
                                            <span className='mt-4'>Total</span>
                                            <span className='text-right mt-4'>{formatPrice(order.totalPrice)}</span>
                                        </>
                                    }
                                </div>
                            </div>
                        </div>

                        { order.state === 'AWAITING_PAYMENT' && !isManageInstance &&
                            <div className='flex flex-col mx-auto mt-4'>
                                <span className='text-2xl text-white/80'>Total: <span className='font-semibold'>{formatPrice(order.totalPrice)}$</span></span>
                                <button type='button' onClick={handlePay} className='button-add !px-6'><span className='flex gap-2 items-center justify-center'>Pay order <CreditCard /></span></button>
                            </div>
                        }
                        { isManageInstance && order.state === 'PAID' &&
                            <div className='flex mx-auto mt-4 gap-4'>
                                <button className='button-add !w-fit !px-6 !rounded-md' onClick={handlePost}><span>Post order</span></button>
                                <button className='button-remove !w-fit !px-6 !rounded-md' onClick={handleCancel}><span>Cancel order [TBD]</span></button>
                            </div>
                        }
                    </div>
                </div>
            }
        </>
    )
}
