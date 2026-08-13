import authFetch from '../utils/authFetch.ts'
import type { OrderPaymentStatusDTO, PaymentIntentDTO } from '../types/types.ts'

const getErrorMessage = async (response: Response, fallback: string): Promise<string> => {
    const message = await response.text()
    return message || fallback
}

const createOrRetrieveIntent = async (orderId: number, signal?: AbortSignal): Promise<PaymentIntentDTO> => {
    const response = await authFetch(`/payments/orders/${orderId}/intent`, { method: 'POST', signal })

    if (!response.ok) throw new Error(await getErrorMessage(response, 'Could not initialize payment'))

    return await response.json()
}

const fetchStatus = async (orderId: number, signal?: AbortSignal): Promise<OrderPaymentStatusDTO> => {
    const response = await authFetch(`/payments/orders/${orderId}/status`, { signal })

    if (!response.ok) throw new Error(await getErrorMessage(response, 'Could not check payment status'))

    return await response.json()
}

const PaymentService = {
    createOrRetrieveIntent,
    fetchStatus
}

export default PaymentService
