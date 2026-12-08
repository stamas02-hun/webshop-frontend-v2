import { type ReactElement, useEffect, useState } from 'react'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import { motion } from 'framer-motion'
import type { Discount } from '../types/types.ts'
import ShopService from '../services/shopService.ts'
import { useNavigate } from 'react-router-dom'
import formatDateTime from '../utils/formatDateTime.ts'

export default function DiscountsPage(): ReactElement {
    const [loadState, setLoadState] = useState<string>('LOADING')
    const [discounts, setDiscounts] = useState<Discount[]>([])
    const navigate = useNavigate()

    useEffect(() => {
        ShopService.fetchActiveDiscounts().then((resp: Discount[]) => {
            setDiscounts(resp)
            setLoadState('DONE')
        }).catch(() => setLoadState('FAILED'))
    }, [])

    return (
        <>
            <div className='flex flex-col items-center'>
                <h1 className='text-2xl text-white my-4'>
                    Browse discounts
                </h1>

                <div className='flex flex-col lg:grid lg:grid-cols-2 gap-4'>
                    { loadState === 'LOADING' ? (
                        <div className='col-span-5 flex justify-center'>
                            <LoadingSpinner />
                        </div>
                    ) : loadState === 'FAILED' ? (
                        <motion.div
                            initial={{ y: -15, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.4, ease: 'easeInOut' }}
                            className='col-span-2 flex flex-col justify-center items-center'
                        >
                            <img src='/error-emoji.svg' alt='Failed to load products' className='max-w-[150px] w-full' />
                            <h2 className='text-2xl text-white text-nowrap'>
                                Failed to load discounts
                            </h2>
                        </motion.div>
                    ) : discounts.length === 0 ? (
                        <motion.div
                            initial={{ y: -15, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ duration: 0.4, ease: 'easeInOut' }}
                            className='col-span-2 flex flex-col justify-center items-center'
                        >
                            <img src='/confused-emoji.svg' alt='Nothing here..' className='max-w-[150px] w-full' />
                            <h2 className='text-2xl text-white text-nowrap'>
                                Nothing seems to be here
                            </h2>
                            <button
                                className='button-add'
                                onClick={() => navigate('/')}>
                                <span>Home page</span>
                            </button>
                        </motion.div>
                    ) : discounts.map((d: Discount) =>
                        <div key={d.id} className='bg-gray-secondary rounded-md flex flex-col items-center w-full p-4 text-white/80'>
                            <h2 className='font-semibold'>{d.value}% off for {d.appliesTo === 'PRODUCT' ? d.targetName : `all products within ${d.targetName} category`}</h2>
                            <p>Discount expires at <span className='text-white/50'>{formatDateTime(d.endTime)}</span></p>
                            <button onClick={() => navigate(d.appliesTo === 'PRODUCT' ? `/product?p=${d.targetId}` : `/products?c=${d.targetId}`)} className='button-add !w-fit !px-4 !py-2 !rounded-md'><span>Check product{d.appliesTo === 'CATEGORY' && 's'}</span></button>
                        </div>
                    )}
                </div>
            </div>
        </>
    )
}