import type { CreateOrderDTO, OrderDTO, OrderResponseDTO, OrderState } from '../types/types.ts'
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

const fetchUserOrders = async (): Promise<OrderDTO[]> => {
    const response: Response = await authFetch(`/orders/my-orders`)

    if (!response.ok) throw new Error(await response.text())

    return await response.json()

}

const fetchOrdersByState = async (state: OrderState): Promise<OrderDTO[]> => {
    const response: Response = await authFetch(`/orders/view-orders?s=${state}`)

    if (!response.ok) throw new Error(await response.text())

    return await response.json()
}

const postOrder = async (orderId: number): Promise<OrderDTO[]> => {
    const response: Response = await authFetch(`/orders/post?id=${orderId}`, { method: 'PUT' })

    if (!response.ok) throw new Error(await response.text())

    return await response.json()
}

const fetchOrdersByUser = async (id: number): Promise<OrderDTO[]> => {
    const response: Response = await authFetch(`/orders/users-orders?u=${id}`)

    if (!response.ok) throw new Error(await response.text())

    return await response.json()
}

const OrderService = {
    createOrder,
    fetchUserOrders,
    fetchOrdersByState,
    postOrder,
    fetchOrdersByUser,
}

export default OrderService