import authFetch from '../utils/authFetch.ts'
import type { OrderDTO } from '../types/types.ts'

const pay = async (orderId: number): Promise<OrderDTO> => {
    const response: Response = await authFetch(`/orders/${orderId}/pay`, { method: 'POST' })

    if (!response.ok) throw new Error('Payment failed')

    return await response.json()
}

const PaymentService = {
    pay
}

export default PaymentService