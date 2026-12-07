import { type ReactElement, useEffect, useState } from 'react'
import {
    Computer,
    Monitor,
    Gamepad,
    Music,
    BadgePercent,
    Search,
    Boxes,
    Zap,
} from 'lucide-react'
import { useShopStore } from '../stores/shopStore.ts'
import { type NavigateFunction, useNavigate } from 'react-router-dom'
import ShopService from '../services/shopService.ts'
import type { Product } from '../types/types.ts'
import { AnimatePresence, motion } from 'framer-motion'
import formatPrice from '../utils/formatPrice.ts'

const API_URL = import.meta.env.VITE_API_URL

function FeaturedProductsSlide({ navigate }: { navigate: NavigateFunction }): ReactElement {
    const [products, setProducts] = useState<Product[]>([])
    const [displayed, setDisplayed] = useState<number>(0)
    const [hover, setHover] = useState<boolean>(false)
    const [progress, setProgress] = useState<number>(0)
    const [elapsed, setElapsed] = useState<number>(0)

    useEffect(() => {
        ShopService.fetchFeaturedProducts(6).then(p => setProducts(p))
    }, [])

    useEffect(() => {
        if (hover) return

        const duration = 4000
        const updateInterval = 15

        const interval = setInterval(() => {
            setElapsed(prev => prev +updateInterval)

            setProgress(elapsed / duration * 100)

            if (elapsed >= duration) {
                setDisplayed(prev => prev === products.length - 1 ? 0 : prev + 1)
                setElapsed(0)
            }
        }, updateInterval)

        return () => clearInterval(interval)
    }, [products, hover, elapsed]);

    const handleChangeDisplayed = (index: number) => {
        setDisplayed(index)
        setProgress(0)
        setElapsed(0)
    }

    return (
        <>
            { products.length > 0 &&
                <div className='relative flex flex-col items-center justify-center w-full bg-gray-secondary rounded-md overflow-hidden' onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
                    <h2 className='text-xl font-semibold my-4'>Featured products</h2>
                    <AnimatePresence mode='wait'>
                        <motion.div
                            key={products[displayed].id}
                            className='flex flex-col lg:grid lg:grid-cols-[500px_1fr] w-full'
                            initial={{ x: 100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -100, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                        >
                            <div className='flex justify-center'>
                                <img src={`${API_URL}/pictures/?i=${products[displayed].picturePathsMd[0] ?? ''}`} height={300} width={300} alt='Product picture' />
                            </div>
                            <div className='flex flex-col items-center justify-center gap-2'>
                                <h3 className='text-xl'>{products[displayed].brandName} {products[displayed].name}</h3>
                                <p>{formatPrice(products[displayed].discountedPrice > 0 ? products[displayed].discountedPrice : products[displayed].price)}</p>
                                <button className='button-add !px-6 !py-2 !w-fit !rounded-md' onClick={() => navigate(`/product?p=${products[displayed].id}`)}>
                                    <span>Details</span>
                                </button>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                    <div className='flex gap-2 my-2'>
                        { products.map((p, index) =>
                            <motion.div
                                key={p.id}
                                initial={{ opacity: 0.5 }}
                                animate={{ opacity: p.id === products[displayed].id ? 1 : 0.5 }}
                                transition={{ duration: 0.3, ease: 'easeInOut' }}
                                className='rounded-full h-[8px] w-[8px] bg-primary-cyan cursor-pointer hover:scale-125'
                                onClick={() => handleChangeDisplayed(index)}
                            />
                        )}
                    </div>
                    <div
                        className='bg-primary-cyan w-full h-[4px]'
                        style={{ transformOrigin: 'left', transform: `scaleX(${progress / 100})` }}
                    />
                </div>
            }
        </>
    )
}

export default function HomePage(): ReactElement {
    const [numberOfDiscounts, setNumberOfDiscounts] = useState<number>(0)

    const categories = useShopStore((state) => state.categories)

    const navigate = useNavigate()

    const iconMap: Map<string, ReactElement> = new Map([
        [ 'computer', <Computer size={30} /> ],
        [ 'gamepad', <Gamepad size={30} /> ],
        [ 'display', <Monitor size={30} /> ],
        [ 'music', <Music size={30} /> ],
    ])

    useEffect(() =>
    {
        ShopService.fetchNumberOfDiscounts().then(resp => setNumberOfDiscounts(resp))
    }, [])

    return (
        <div className='relative w-full text-white/80'>
            {
                numberOfDiscounts > 0 &&
                <div className='absolute top-0 w-full p-1 bg-primary-red/50 shadow-xl backdrop-blur-md text-white text-center cursor-pointer hover:underline'>
                    <p onClick={() => navigate('/discounts')}>We currently have {numberOfDiscounts} discount{numberOfDiscounts > 1 && 's'} available. Click here to check them out!</p>
                </div>
            }
            <div className='flex flex-col gap-4 w-[1200px] px-5 max-w-full items-center mx-auto'>
                <img src='public/banner.png' alt='Webshop banner picture' />
                <h1 className='text-center text-2xl font-semibold'>Welcome to our webshop!</h1>

                <FeaturedProductsSlide navigate={navigate} />

                <p>Browse products by categories</p>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 w-full'>
                    {
                        categories.length > 0 ?
                            categories.map(c => (
                                <div key={c.id} className='flex flex-col gap-4 items-center p-4 rounded-md hover:shadow-md bg-gray-secondary text-center'>
                                    <div className='flex flex-col items-center gap-2'>
                                        { iconMap.get(c.icon) }
                                        <h2 className='text-xl'>{c.name}</h2>
                                    </div>
                                    <div className='flex flex-col items-center'>
                                        { c.subCategories.map(subCategory => <span key={subCategory.id} onClick={() => navigate(`/products?c=${subCategory.id}`)} className='hover:underline cursor-pointer'>{subCategory.name}</span>) }
                                    </div>
                                </div>
                            ))
                            : Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className='rounded-md flex flex-col bg-gray-secondary animate-pulse h-[250px]'></div>
                        ))
                    }
                </div>

                <div className='p-3 border-black w-full text-center'>
                    <h2 className='text-2xl text-semibold text-center mb-2'>Why choose us?</h2>
                    <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 w-full'>
                        <div className='bg-gray-secondary rounded-md p-4 hover:shadow-md'>
                            <div className='flex w-full justify-center my-2 '><Zap size={30} /></div>
                            <h3 className='text-xl text-center my-2'>Quick ordering process</h3>
                            <p>Order components and peripherals from your favourite brands quickly. With a registered account you can save your addresses to make the process even faster.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-4 hover:shadow-md'>
                            <div className='flex w-full justify-center my-2'><BadgePercent size={30} /></div>
                            <h3 className='text-xl text-center my-2'>Frequent discounts and promotions</h3>
                            <p>We offer weekly discounts for you, to get your parts cheaper than ever before.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-4 hover:shadow-md'>
                            <div className='flex w-full justify-center my-2'><Search size={30} /></div>
                            <h3 className='text-xl text-center my-2'>Intelligent search</h3>
                            <p>Browse products by your preferred brands and categories. Find what you need quickly. Ignore everything else.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-4 hover:shadow-md'>
                            <div className='flex w-full justify-center my-2'><Boxes size={30} /></div>
                            <h3 className='text-xl text-center my-2'>Persistent restocks</h3>
                            <p>Check our stock for your favourite products in real time. We are out of what you need? Don't worry, we restock twice a week!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

    )
}