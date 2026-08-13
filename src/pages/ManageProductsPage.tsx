import { type ReactElement, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { ArrowLeft, ArrowRight, Boxes, ChevronLeft, ChevronRight, Package, Plus, PackagePlus } from 'lucide-react'
import ShopService from '../services/shopService.ts'
import { useAuthStore } from '../stores/authStore.ts'
import type { LoginResponse, Product, Role } from '../types/types.ts'
import formatPrice from '../utils/formatPrice.ts'

const API_URL = import.meta.env.VITE_API_URL

function RenderView({ title, content, goBack }: { title: string; content: ReactElement; goBack: () => void }): ReactElement {
    return (
        <div className='w-full h-full relative'>
            <div className='w-fit absolute top-0 left-0 translate-x-1/2'>
                <button
                    type='button'
                    onClick={goBack}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><ArrowLeft />Go back</span>
                </button>
            </div>

            <div className='flex flex-col w-full max-w-[1200px] mx-auto'>
                <h2 className='text-2xl text-white/80 text-center my-4'>{title}</h2>
                {content}
            </div>
        </div>
    )
}

function RenderManageProductsView({ products, goBack }: { products: Product[] | null; goBack: () => void }): ReactElement {
    const [pageSize, setPageSize] = useState<number>(10)
    const [page, setPage] = useState<number>(1)
    const [search, setSearch] = useState<string>('')

    const filteredProducts: Product[] | null = useMemo(() => products && products.filter((product: Product) => `${product.brandName.toLowerCase()} ${product.name.toLowerCase()}`.includes(search.toLowerCase())).sort((a, b) => a.id - b.id), [products, search])

    const paginatedProducts: Product[] | null = useMemo(() => filteredProducts && filteredProducts.slice((page - 1) * pageSize, page * pageSize), [filteredProducts, page, pageSize])

    const PAGES = useMemo(() => Math.ceil((filteredProducts?.length ?? 0) / pageSize), [filteredProducts, pageSize])

    useEffect(() => {
        console.log('PAGES', PAGES)
    }, [PAGES]);

    useEffect(() => console.log('page', page), [page])

    return (
        <div className='w-full h-full relative'>
            <div className='w-fit absolute top-0 left-0 translate-x-1/2'>
                <button
                    type='button'
                    onClick={goBack}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><ArrowLeft />Go back</span>
                </button>
            </div>

            <div className='flex flex-col w-full max-w-[1200px] mx-auto text-white/80'>
                <h2 className='text-2xl text-center my-4'>Manage stock</h2>
                <div className='w-full rounded-xl overflow-hidden bg-gray-secondary'>
                    <table className='w-full table-fixed product-table rounded-xl'>
                        <colgroup>
                            <col className='w-[7%]' />
                            <col className='w-[10%]' />
                            <col className='w-[18%]' />
                            <col className='w-[30%]' />
                            <col className='w-[18%]' />
                            <col className='w-[17%]' />
                        </colgroup>
                        <thead>
                            <tr className='text-center'>
                                <td>#</td>
                                <td>Picture</td>
                                <td>Brand</td>
                                <td>Name</td>
                                <td>Details</td>
                                <td>Actions</td>
                            </tr>
                        </thead>
                        <tbody>
                            { paginatedProducts && paginatedProducts.map((p: Product) =>
                                <tr key={p.id} className='hover:bg-white/5'>
                                    <td>{p.id}</td>
                                    <td>
                                        <img className='w-[75px] h-[75px]' src={`${API_URL}/pictures/?i=${p.picturePathsSm[0]}`} alt={`Picture of ${p.name}`} />
                                    </td>
                                    <td className='text-center'>{p.brandName}</td>
                                    <td>{p.name}</td>
                                    <td className='text-center'>
                                        <p>{formatPrice(p.price)}</p>
                                        <p>{p.stock} pcs</p>
                                    </td>
                                    <td className=''>
                                        <div className='bg-red-800 flex gap-2 items-center justify-center'>
                                            <button
                                                type='button'
                                                className='cursor-pointer'
                                                onClick={() => {}}
                                                aria-label='Add stock'
                                                title='Add stock'
                                            >
                                                <Plus />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                    <div className='flex justify-between items-center px-2'>
                        <span className='text-sm text-white/50'>{(page - 1) * pageSize + 1} - {Math.min(page * pageSize, filteredProducts?.length ?? 0)} / {filteredProducts?.length ?? 0}</span>
                        <div className='flex items-center justify-center gap-6 py-2'>
                            <button
                                type='button'
                                onClick={() => setPage(prev => prev === 1 ? 1 : prev - 1)}
                                className='border-2 border-white/20 p-2 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                            >
                                <ChevronLeft size={14} />
                            </button>
                            <span>{page} / {PAGES}</span>
                            <button
                                type='button'
                                onClick={() => setPage(prev => prev === PAGES ? PAGES : prev + 1)}
                                className='border-2 border-white/20 p-2 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                            >
                                <ChevronRight size={14} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function ManageProductsPage() {
    const [products, setProducts] = useState<Product[] | null>(null)
    const [params, setParams] = useSearchParams()
    const user: LoginResponse | null = useAuthStore(state => state.user)
    const hasPermission: Role | null | undefined = user && user.roles && (user.roles.find(role => role.authority === 'ROLE_WORKER') || user.roles.find(role => role.authority === 'ROLE_ADMIN'))
    const navigate = useNavigate()
    const view: string | null = params && params.get('view')

    const handleChangeView = (view: string | null) => {
        const nextParams = new URLSearchParams()
        if (view) nextParams.set('view', view)
        setParams(nextParams)
    }

    useEffect(() => {
        ShopService.fetchProductList()
            .then(products => setProducts(products))
            .catch(error => toast.error(error.message))
    }, []);

    return (
        <>
            { hasPermission ? (
                !view ? (
                    <div className='h-full w-full flex items-center justify-center'>
                        <div className='grid grid-cols-3 w-full max-w-[1000px] gap-6'>
                            <button
                                type='button'
                                onClick={() => handleChangeView('stock')}
                                className='menu-tile'
                            >
                                <Boxes size={25} />
                                <span>Manage stock</span>
                            </button>
                            <button
                                type='button'
                                onClick={() => handleChangeView('edit-product')}
                                className='menu-tile'
                            >
                                <Package size={25} />
                                <span>Manage products</span>
                            </button>
                            <button
                                type='button'
                                onClick={() => handleChangeView('new-product')}
                                className='menu-tile'
                            >
                                <PackagePlus size={25} />
                                <span>New product</span>
                            </button>
                        </div>

                    </div>
                ) : view === 'stock' ? (
                    <RenderManageProductsView products={products} goBack={() => handleChangeView(null)} />
                ) : view === 'new-product' ? (
                    <RenderView title='New product' content={<></>} goBack={() => handleChangeView(null)} />
                ) : view === 'edit-product' && (
                    <RenderView title='Manage products' content={<></>} goBack={() => handleChangeView(null)} />
                )
            ) : (
                <div className='w-full h-full'>
                    <div className='h-full flex flex-col items-center justify-center'>
                        <h3 className='text-xl text-white/80'>You don't have permission to view this page</h3>
                        <button className='button-add !w-fit !px-8 !rounded-md' onClick={() => navigate('/')}><span className='flex items-center gap-2'>Home <ArrowRight /></span></button>
                    </div>
                </div>
            )}
        </>
    )
}
