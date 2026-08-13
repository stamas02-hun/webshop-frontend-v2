import { type Dispatch, type ReactElement, type SetStateAction, useCallback, useState } from 'react'
import { toast } from 'react-hot-toast'
import { X } from 'lucide-react'
import type { OrderDTO, OrderedItem, OrderState, Product } from '../types/types.ts'
import { ORDER_STATUS_BG, ORDER_STATUS_COLORS } from '../lib/orderStatusColors.ts'
import OrderProductRow from './OrderProductRow.tsx'
import OrderService from '../services/orderService.ts'
import formatPrice from '../utils/formatPrice.ts'
import StripePaymentForm from './StripePaymentForm.tsx'

export default function OrderDetails({ order: initialOrder, products, close, isManageInstance, setOrders }: { order: OrderDTO; products: Map<number, Product>; close: () => void, isManageInstance?: boolean; setOrders?: Dispatch<SetStateAction<OrderDTO[] | null>> }): ReactElement {
    const [paymentOrderState, setPaymentOrderState] = useState<OrderState | null>(null)
    const order = paymentOrderState ? { ...initialOrder, state: paymentOrderState } : initialOrder

    const getDateString = (date: Date): string => {
        return ((date as unknown) as string).slice(0, 10).replaceAll('-', '. ') + '. - ' + ((date as unknown) as string).slice(11).split('.')[0]
    }

    const updateOrderState = useCallback((state: OrderState) => {
        setPaymentOrderState(state)
        setOrders?.(current => current?.map(item => item.orderId === initialOrder.orderId ? { ...item, state } : item) ?? null)
    }, [initialOrder.orderId, setOrders])

    const handlePaymentCompleted = useCallback(() => {
        updateOrderState('PAID')
        toast.success(`Order #${initialOrder.orderId} paid successfully`)
        close()
    }, [close, initialOrder.orderId, updateOrderState])

    const handlePaymentNotAllowed = useCallback((state: Extract<OrderState, 'CANCELLED' | 'EXPIRED' | 'SHIPPED'>) => {
        updateOrderState(state)
        if (state === 'SHIPPED') toast(`Order #${initialOrder.orderId} has already been shipped`)
        else toast.error(`Order #${initialOrder.orderId} has been ${state.toLowerCase()}`)
    }, [initialOrder.orderId, updateOrderState])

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
                    <div className='w-fit max-w-[95dvw] max-h-[90dvh] overflow-y-auto bg-gray-secondary p-6 border border-primary-cyan rounded-xl flex flex-col' onClick={(e) => e.stopPropagation()}>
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
                                            product && <OrderProductRow key={product.id} product={product} price={item.price} quantity={item.quantity} />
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
                            <div className='flex flex-col w-full max-w-[600px] mx-auto mt-4'>
                                <span className='text-2xl text-white/80'>Total: <span className='font-semibold'>{formatPrice(order.totalPrice)}$</span></span>
                                <StripePaymentForm orderId={order.orderId} onPaid={handlePaymentCompleted} onTerminalState={handlePaymentNotAllowed} />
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
