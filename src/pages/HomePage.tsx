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
import { useNavigate } from 'react-router-dom'
import ShopService from '../services/shopService.ts'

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
                    <p>We currently have {numberOfDiscounts} discount{numberOfDiscounts > 1 && 's'} available. Click here to check them out!</p>
                </div>
            }
            <div className='flex flex-col gap-4 w-[1200px] px-5 max-w-full items-center mx-auto'>
                <img src='public/banner.png' alt='Webshop banner picture' />
                <h1 className='text-center text-2xl font-semibold'>Welcome to our webshop!</h1>

                <p>Browse products by categories</p>
                <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 w-full'>
                    {
                        categories.length > 0 ?
                            categories.map(c => (
                                <div key={c.id} className='flex flex-col gap-4 items-center p-4 rounded-md hover:shadow-md bg-gray-secondary'>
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

                <div className='p-3 border-black w-full'>
                    <h2 className='text-2xl text-semibold text-center mb-2'>Why choose us?</h2>
                    <div className='grid grid-cols-2 lg:grid-cols-4 gap-4 w-full'>
                        <div className='bg-gray-secondary rounded-md p-2 hover:shadow-md'>
                            <div className='flex w-full justify-center'><Zap size={30} /></div>
                            <h3 className='text-xl text-center mb-2'>Quick ordering process</h3>
                            <p>Order components and peripherals from your favourite brands quickly. With a registered account you can save your addresses to make the process even faster.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-2 hover:shadow-md'>
                            <div className='flex w-full justify-center'><BadgePercent size={30} /></div>
                            <h3 className='text-xl text-center mb-2'>Frequent discounts and promotions</h3>
                            <p>We offer weekly discounts for you, to get your parts cheaper than ever before.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-2 hover:shadow-md'>
                            <div className='flex w-full justify-center'><Search size={30} /></div>
                            <h3 className='text-xl text-center mb-2'>Intelligent search</h3>
                            <p>Browse products by your preferred brands and categories. Find what you need quickly. Ignore everything else.</p>
                        </div>
                        <div className='bg-gray-secondary rounded-md p-2 hover:shadow-md'>
                            <div className='flex w-full justify-center'><Boxes size={30} /></div>
                            <h3 className='text-xl text-center mb-2'>Persistent restocks</h3>
                            <p>Check our stock for your favourite products in real time. We are out of what you need? Don't worry, we restock twice a week!</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

    )
}