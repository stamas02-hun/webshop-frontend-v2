import { type ReactElement, useEffect, useState } from 'react'
import type { LayoutContext, LoadState, Product, ProductPage } from '../types/types.ts'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useNavigate, useOutletContext, useSearchParams } from 'react-router-dom'
import ShopService from '../services/shopService.ts'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import ProductCard from '../components/ProductCard.tsx'
import PageControls from '../components/PageControls.tsx'
import Searchbar from "../components/Searchbar.tsx";

const PAGE_SIZE = 10

export default function ShopPage(): ReactElement {
    const [productPage, setProductPage] = useState<ProductPage | undefined>(undefined)
    const [pageNumber, setPageNumber] = useState<number>(0)
    const [loadState, setLoadState] = useState<LoadState>('LOADING')
    const [search, setSearch] = useState<string>('')
    const [searchParams] = useSearchParams()
    const navigate = useNavigate()
    const { scrollContainerRef } = useOutletContext<LayoutContext>()

    const brandId = searchParams.get('b') ? parseInt(searchParams.get('b')!) : undefined
    const categoryId = searchParams.get('c') ? parseInt(searchParams.get('c')!) : undefined
    const featured = searchParams.get('featured') ? searchParams.get('featured') === 'true' : undefined

    useEffect(() => {
        let cancelled = false

        ShopService.fetchProductPage(pageNumber, PAGE_SIZE, categoryId, brandId, search, featured)
            .then((resp: ProductPage) => {
                if (cancelled) return
                setProductPage(resp)
                setLoadState('SUCCESS')
                scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
            })
            .catch((e) => {
                console.log(e)
                if (cancelled) return
                toast.error('Error fetching products')
                setProductPage(undefined)
                setLoadState('FAILED')
            })

        return () => {
            cancelled = true
        }
    }, [pageNumber, search, categoryId, brandId, featured, scrollContainerRef])

    useEffect(() => {
        const resetPageNumber = () => setPageNumber(0)
        
        void resetPageNumber()
    }, [searchParams, search]);

    const handleNext = () => {
        if (pageNumber < productPage!.totalPages - 1) {
            setPageNumber(prev => prev + 1)
        }
    }

    const handlePrev = () => {
        if (pageNumber > 0) setPageNumber(prev => prev - 1)
    }

    return (
        <div className='flex flex-col items-center'>
            <h1 className='text-4xl text-white my-4'>
                Browse products
            </h1>

            <Searchbar search={search} setSearch={setSearch} placeHolder='Search products...' />

            <div className='flex flex-col lg:grid lg:grid-cols-[1fr_1fr_1fr_1fr_1fr] gap-4'>
                { loadState === 'LOADING' ? (
                    <div className='col-span-5 flex justify-center'>
                        <LoadingSpinner />
                    </div>
                ) : loadState === 'FAILED' ? (
                    <motion.div
                        initial={{ y: -15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                        className='col-span-5 flex flex-col justify-center items-center'
                    >
                        <img src='/error-emoji.svg' alt='Failed to load products' className='max-w-[150px] w-full' />
                        <h2 className='text-2xl text-white text-nowrap'>
                            Failed to load products
                        </h2>
                    </motion.div>
                ) : productPage!.content.length === 0 ? (
                    <motion.div
                        initial={{ y: -15, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.4, ease: 'easeInOut' }}
                        className='col-span-5 flex flex-col justify-center items-center'
                    >
                        <img src='/confused-emoji.svg' alt='Nothing here..' className='max-w-[150px] w-full' />
                        <h2 className='text-2xl text-white text-nowrap'>
                            Nothing seems to be here
                        </h2>
                        <button
                            className='button-add'
                            onClick={() => {
                                setSearch('')
                                navigate('/products')
                            }
                        }>
                            <span>Store home page</span>
                        </button>
                    </motion.div>
                ) : productPage!.content.map((product: Product) => <ProductCard key={product.id} product={product} />
                )}
            </div>
            { productPage && productPage.content.length > 0 && <PageControls page={pageNumber} totalPages={productPage?.totalPages ?? 0} handleNext={handleNext} handlePrev={handlePrev}/> }
        </div>
    )
}
