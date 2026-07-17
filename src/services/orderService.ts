import type { CreateOrderDTO, OrderDTO, OrderResponseDTO } from '../types/types.ts'
import authFetch from '../utils/authFetch.ts'

const createOrder = async (dto: CreateOrderDTO): Promise<OrderResponseDTO> => {
    const response: Response = await authFetch('/orders/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dto)
    })

    if (!response.ok) throw new Error(await response.text())

    return await response.json()
}

const fetchUserOrders = async (userId: number): Promise<OrderDTO[]> => {
    const response: Response = await authFetch(`/orders/my-orders?u=${userId}`)

    if (!response.ok) throw new Error(await response.text())

    return await response.json()

}

const OrderService = {
    createOrder,
    fetchUserOrders
}

export default OrderService