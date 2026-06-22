import type { Product } from '../types/types.ts'
import { type ReactElement, useState } from 'react'
import { motion } from 'framer-motion'

const API_URL = import.meta.env.VITE_API_URL

export default function ProductCard ({ product }: { product: Product }): ReactElement {
    const [hover, setHover] = useState<boolean>(false)

    return (
        <div key={product.id} className='relative flex flex-col p-4 pb-20 rounded-xl bg-gray-secondary hover:bg-gray-secondary-hover w-[15vw] max-w-[250px]' onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
            <div className='w-[100%] h-[200px] flex justify-center items-center'>
                <motion.img
                    initial={{ scale: 1 }}
                    animate={{ scale: hover ? 1.05 : 1, rotate: hover ? -1 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                    className='h-[200px]'
                    src={`${API_URL}/pictures/?i=${product.picturePathsMd[0] ?? ''}`}
                    alt={`Picture of ${product.name}`}
                />
            </div>
            <div className='h-px w-full bg-gradient-to-r from-transparent mb-2 via-gray-400/20 to-transparent' />
            <span className='text-white font-bold text-center'>{product.brandName} {product.name}</span>
            <span className='text-white/80 text-xl font-semibold text-center'>{product.price}$</span>
            <div className='absolute inset-x-4 bottom-4'>
                <button className='button-add !rounded-md'>
                    <span>Add to cart</span>
                </button>
            </div>
        </div>
    )
}
