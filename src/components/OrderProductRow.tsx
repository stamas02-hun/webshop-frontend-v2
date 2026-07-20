import type { Product } from '../types/types.ts'
import formatPrice from '../utils/formatPrice'

const API_URL = import.meta.env.VITE_API_URL

export default function OrderProductRow({ product, quantity, price }: { product: Product; quantity: number; price: number }) {
    return (
        <div className='grid grid-cols-[100px_1fr] gap-4'>
            <img src={`${API_URL}/pictures/?i=${product.picturePathsSm[0]}`} alt='Product picture'/>

            <div className='flex justify-between items-center'>
                <div className='px-1'>
                    <p><span className='font-semibold'>{product.brandName}</span> {product.name}</p>
                    <p>{quantity} pcs</p>
                </div>
                <span className='px-1 font-semibold text-nowrap'>{formatPrice(price)}</span>
            </div>
        </div>
    )
}
