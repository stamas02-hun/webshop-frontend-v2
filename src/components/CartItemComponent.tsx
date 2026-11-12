import type { Cart, CartItem } from '../types/types.ts'
import CartService from '../services/cartService.ts'
import { X } from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL;

export default function CartItemComponent({ item, userId, setCart }: { item: CartItem, userId: number | null, setCart: (cart: Cart | null) => void }) {
    const handleRemove = () => {
        CartService.removeProductFromCart(userId, item.product.id).then((resp) => setCart(resp))
    }

    return (
        <div className='grid grid-cols-[100px_1fr_20px] cart-item'>
            <div className='w-[100px]'>
                <img src={`${API_URL}/pictures/?i=${item.product.picturePathsSm[0]}`} alt={`${item.product.name}`} />
            </div>
            <div className='p-1 flex flex-col'>
                <span className='text-gray-200'><span className='font-semibold'>{item.product.brandName}</span> {item.product.name}</span>
                <span className='text-gray-200'>{item.quantity} x {item.product.discountedPrice ? item.product.discountedPrice.toFixed(2) : item.product.price}$</span>
            </div>
            <div className='p-2'>
                <span onClick={handleRemove} className='text-gray-200 hover:text-primary-red cursor-pointer'><X size={15}/></span>
            </div>
        </div>
    )
}