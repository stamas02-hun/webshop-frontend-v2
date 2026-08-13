import type { ReactElement } from 'react'
import OrderProductRow from './OrderProductRow.tsx'
import formatPrice from '../utils/formatPrice.ts'
import { ORDER_STATUS_BG, ORDER_STATUS_COLORS } from '../lib/orderStatusColors.ts'
import type { OrderDTO, Product } from '../types/types.ts'

export default function OrderCard({ order, openDetails, productMap }: { order: OrderDTO; openDetails: (o: OrderDTO) => void; productMap: Map<number, Product> }): ReactElement {
    return (
        <>
            { order && productMap &&
                <div key={order.orderId} className='order-card' onClick={() => openDetails(order)}>
                    <div className='flex justify-between items-center'>
                        <span className='text-white/60'>#{order.orderId}</span>
                        <span className={`${ORDER_STATUS_COLORS[order.state]} text-xs py-1 px-2 rounded-full border ${ORDER_STATUS_BG[order.state]}`}>{order.state.replaceAll('_', ' ')}</span>
                    </div>
                    <div className='order-items-container min-h-0 max-h-[25dvh] overflow-y-auto'>
                        { order.items.map((item) => {
                            const product = productMap.get(item.productId)!

                            return (
                                product && <OrderProductRow key={product.id} product={product} quantity={item.quantity} price={item.price} />
                            )
                        })}
                    </div>
                    <div className='w-full pt-1 order-price-container'>
                        <p className='text-right text-white/30'>Total: <span className='font-semibold text-white/80'>{formatPrice(order.totalPrice)}</span></p>
                    </div>
                </div>
            }
        </>
    )
}