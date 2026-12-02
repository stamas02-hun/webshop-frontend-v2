import { type ChangeEvent, type Dispatch, type ReactElement, type SetStateAction, type SubmitEvent, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import {
    ArrowLeft, ArrowRight, BadgeDollarSign, BadgePercent, Box, Boxes, Calendar, ChevronLeft, ChevronRight,
    List, Package, Pencil, Plus, StarPlus, StarX, Trash2, X,
} from 'lucide-react'
import ShopService from '../services/shopService.ts'
import { useAuthStore } from '../stores/authStore.ts'
import type { Brand, Category, Discount, DiscountForm, LoginResponse, Product, ProductForm, Role } from '../types/types.ts'
import formatPrice from '../utils/formatPrice.ts'
import Searchbar from '../components/Searchbar.tsx'
import SearchableSelect from '../components/SearchableSelect.tsx'
import { AnimatePresence, motion } from 'framer-motion'
import formatDateTime from '../utils/formatDateTime.ts'
import DeleteModal from '../components/DeleteModal.tsx'
import PageControls from '../components/PageControls.tsx'

const API_URL = import.meta.env.VITE_API_URL

const emptyProductForm: ProductForm = {
    productId: 0,
    categoryId: 0,
    subCategoryId: 0,
    brandId: 0,
    name: '',
    description: '',
    price: 0,
    stock: 0
}

const emptyDiscountForm: DiscountForm = {
    value: 0,
    type: 'PRODUCT',
    targetId: null,
    startTime: null,
    endTime: null
}

const getInitialProductForm = (products: Product[], categories: Category[], editingId: number | null): ProductForm => {
    if (editingId === null) return { ...emptyProductForm }

    const product = products.find(product => product.id === editingId)
    if (!product) return { ...emptyProductForm }

    const category = categories.find(category => category.subCategories.some(subCategory => subCategory.id === product.categoryId))

    return {
        productId: product.id,
        categoryId: category?.id ?? 0,
        subCategoryId: product.categoryId,
        brandId: product.brandId,
        name: product.name,
        description: product.description,
        price: product.price,
        stock: product.stock
    }
}

function AddStockForm({ close, product, setProducts }: { close: () => void, product: Product, setProducts: Dispatch<SetStateAction<Product[]>> }): ReactElement {
    const [value, setValue] = useState<number>(0)

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        try {
            await ShopService.updateStock(product.id, value)
            setProducts(prev => prev?.map(p => p.id === product.id ? { ...p, stock: p.stock + value } : p) ?? [product])
            toast.success(`Added ${value} pcs to stock for ${product.brandName} ${product.name}`)
            close()
        } catch (error) {
            toast.error(`Failed to update stock for ${product.brandName} ${product.name}: ${(error as Error).message}`)
        }
    }

    return createPortal (
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 backdrop-blur-sm flex items-center justify-center' onClick={close}
        >
            <form className='px-6 py-3 flex flex-col gap-2 items-center bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[400px] text-white/80' onClick={(e) => e.stopPropagation()} onSubmit={(e) => handleSubmit(e)}>
                <div className='flex justify-between items-center w-full mt-1'>
                    <h2 className='text-xl font-semibold'>Add stock</h2>
                    <X className='hover:text-primary-red cursor-pointer' onClick={close} />
                </div>

                <div className='h-px w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent my-1' />

                <p>{product.brandName} {product.name}</p>
                <img src={`${API_URL}/pictures/?i=${product.picturePathsSm[0]}`} alt={product.name} width={100} />

                <input type='number' min={0} value={value} className='border border-white/20 rounded-md w-[100px] text-center p-1' onChange={(e) => setValue(parseInt(e.target.value))} />

                <div className='flex gap-4 w-full'>
                    <button type='submit' className='button-add !rounded-md !text-sm !px-3 !py-2 text-nowrap'><span>Add stock</span></button>
                    <button type='button' onClick={close} className='button-remove !rounded-md !text-sm !px-3 !py-2 text-nowrap'><span>Cancel</span></button>
                </div>
            </form>
        </motion.div>,
        document.body
    )
}

function ProductForm({ brands, categories, products, setProducts, editingId, close, setPictureFormTarget }: { brands: Brand[], categories: Category[], products: Product[], setProducts: Dispatch<SetStateAction<Product[]>>, editingId: number | null, close: () => void, setPictureFormTarget: Dispatch<SetStateAction<Product | null>> }): ReactElement {
    const [form, setForm] = useState<ProductForm>(() => getInitialProductForm(products, categories, editingId))
    const [submitting, setSubmitting] = useState<boolean>(false)

    const selectedCategory = categories.find(category => category.id === form.categoryId)

    const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        setSubmitting(true)
        let newProduct: Product

        try {
            if (editingId === null) {
                newProduct = await ShopService.createProduct(form)
                toast.success('Product created successfully')
            } else {
                console.log(form)
                newProduct = await ShopService.updateProduct(form)
                toast.success('Product updated successfully')
            }

            if (!editingId) {
                setProducts(prev => [ ...prev, newProduct ])
                setPictureFormTarget(newProduct)
            } else {
                setProducts(prev => prev.map((p: Product) =>  p.id === editingId ? newProduct : p ))
            }

            close()
        } catch (error) {
            toast.error(`Failed to ${editingId === null ? 'create' : 'update'} product: ${(error as Error).message}`)
        } finally {
            setSubmitting(false)
        }
    }

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <form className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[600px] text-white/80' onClick={event => event.stopPropagation()} onSubmit={handleSubmit}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>{editingId === null ? 'New product' : 'Edit product'}</h2>
                    <button type='button' onClick={close} aria-label='Close product form' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='h-px w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent' />

                <div className='grid grid-cols-2 gap-4'>
                    <label className='flex flex-col gap-1'>
                        Brand
                        <SearchableSelect
                            value={String(form.brandId)}
                            options={brands.map(brand => ({ value: String(brand.id), label: brand.name }))}
                            placeholder='Search brands'
                            emptyLabel='Select a brand'
                            onChange={value => setForm(current => ({ ...current, brandId: Number(value) }))}
                        />
                    </label>

                    <label className='flex flex-col gap-1'>
                        Category
                        <SearchableSelect
                            value={String(form.categoryId)}
                            options={categories.map(category => ({ value: String(category.id), label: category.name }))}
                            placeholder='Search categories'
                            emptyLabel='Select a category'
                            onChange={value => setForm(current => ({ ...current, categoryId: Number(value), subCategoryId: 0 }))}
                        />
                    </label>

                    <label className='flex flex-col gap-1'>
                        Subcategory
                        <SearchableSelect
                            value={String(form.subCategoryId)}
                            options={(selectedCategory?.subCategories ?? []).map(subCategory => ({ value: String(subCategory.id), label: subCategory.name }))}
                            placeholder='Search subcategories'
                            emptyLabel='Select a subcategory'
                            onChange={value => setForm(current => ({ ...current, subCategoryId: Number(value) }))}
                        />
                    </label>

                    <label className='flex flex-col gap-1'>
                        Price
                        <input type='number' min={0} step='0.01' required value={form.price} className='form-input-sm' onChange={event => setForm(current => ({ ...current, price: Number(event.target.value) }))} />
                    </label>

                    <label className='flex flex-col gap-1 col-span-2'>
                        Name
                        <input type='text' required value={form.name} className='form-input-sm' onChange={event => setForm(current => ({ ...current, name: event.target.value }))} />
                    </label>

                    <label className='flex flex-col gap-1 col-span-2'>
                        Description
                        <textarea required value={form.description} className='form-input-sm min-h-24 resize-y' onChange={event => setForm(current => ({ ...current, description: event.target.value }))} />
                    </label>

                    <label className='flex flex-col gap-1'>
                        Stock
                        <input type='number' min={0} required value={form.stock} className='form-input-sm' onChange={event => setForm(current => ({ ...current, stock: Number(event.target.value) }))} />
                    </label>
                </div>

                <div className='flex gap-4'>
                    <button type='submit' disabled={submitting} className='button-add !rounded-md !text-sm !px-3 !py-2'><span>{submitting ? 'Saving...' : editingId === null ? 'Create product' : 'Update product'}</span></button>
                    <button type='button' onClick={close} className='button-remove !rounded-md !text-sm !px-3 !py-2'><span>Cancel</span></button>
                </div>
            </form>
        </motion.div>,
        document.body
    )
}

function PictureForm({ product, close, setProducts }: { product: Product, close: () => void, setProducts: Dispatch<SetStateAction<Product[]>> }): ReactElement {
    const [pictures, setPictures] = useState<File[]>([])

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        const newProduct: Product = await ShopService.uploadProductPictures(pictures, product.id)
        setProducts(prev => prev.map((p: Product) =>  p.id === product.id ? newProduct : p ))
        toast.success(`Pictures uploaded successfully for ${newProduct.brandName} ${newProduct.name}`)
        close()
    }

    const handlePictureChange = (e: ChangeEvent<HTMLInputElement>): void => {
        if (e.target.files && e.target.files[0]) {
            const newPictures: File[] = []

            for (const file of e.target.files) {
                newPictures.push(file)
            }

            setPictures(newPictures)
        }
    }

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <form className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[600px] text-white/80' onClick={event => event.stopPropagation()} onSubmit={handleSubmit}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>Upload pictures</h2>
                    <button type='button' onClick={close} aria-label='Close picture form' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='h-px w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent' />

                <span>Click below to choose pictures for {product.brandName} {product.name}</span>

                <input
                    type='file'
                    multiple
                    onChange={handlePictureChange}
                    className='form-input-sm cursor-pointer'
                />

                <div className='flex'>
                    <button className='button-add !rounded-md !text-sm !px-3 !py-2'><span>Upload</span></button>
                </div>
            </form>
        </motion.div>,
        document.body
    )
}

function DisableDiscountModal({ close, disableDiscount }: { close: () => void, disableDiscount: () => void }): ReactElement {
    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <div className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[600px] text-white/80' onClick={(e) => e.stopPropagation()}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>Disable discount</h2>
                    <button type='button' onClick={close} aria-label='Close disable discount modal' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='h-[1px] w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent' />

                <div className='flex flex-col items-center'>
                    <p>Are you sure you want to remove the following product from the store?</p>

                    <div className='flex gap-2'>
                        <button type='button' onClick={disableDiscount} className='button-remove !rounded-md !text-sm !px-3 !py-2'><span>Disable</span></button>
                        <button type='button' onClick={close} className='button-add !rounded-md !text-sm !px-3 !py-2'><span>Cancel</span></button>
                    </div>
                </div>
            </div>
        </motion.div>,
        document.body
    )
}

function DiscountForm({ products, categories, setDiscounts, close }: { products: Product[], categories: Category[], setDiscounts: Dispatch<SetStateAction<Discount[]>>, close: () => void }): ReactElement {
    const [form, setForm] = useState<DiscountForm>(emptyDiscountForm)

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        try {
            const discount = await ShopService.createDiscount(form)
            setDiscounts(prev => [ ...prev, discount ])
            close()
        }
        catch (e) {
            toast.error((e as Error).message)
        }
    }

    const productMap = products.map(p => ({ value: String(p.id), label: `${p.brandName} ${p.name}` }))

    const categoryMap = categories.flatMap(category => category.subCategories.map(c => ({ value: String(c.id), label: c.name })))

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <form className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[600px] text-white/80' onClick={e => e.stopPropagation()} onSubmit={handleSubmit}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>New discount</h2>
                    <button type='button' onClick={close} aria-label='Close product form' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='h-px w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent' />

                <div className='flex flex-col gap-4 items-center justify-center'>
                    <div className='flex flex-col lg:grid lg:grid-cols-2 gap-4'>
                        <label className='col-span-2'>Discount type</label>
                        <button type='button' className={`flex flex-col items-center gap-2 py-4 w-[250px] cursor-pointer border ${form.type === 'PRODUCT' ? 'border-primary-cyan bg-primary-cyan/10' : 'border-white/20 hover:border-white/40'} rounded-md`} onClick={() => setForm({ ...form, type: 'PRODUCT', targetId: null })}>
                            <Box />
                            <span>Product</span>
                        </button>
                        <button type='button' className={`flex flex-col items-center gap-2 py-4 w-[250px] cursor-pointer border ${form.type === 'CATEGORY' ? 'border-primary-cyan bg-primary-cyan/10' : 'border-white/20 hover:border-white/40'} rounded-md`} onClick={() => setForm({ ...form, type: 'CATEGORY', targetId: null })}>
                            <List />
                            <span>Category</span>
                        </button>
                    </div>

                    <div className='flex flex-col lg:grid lg:grid-cols-2 gap-4'>
                        <label className='flex flex-col gap-1 w-[250px]'>
                            Target {form.type.toLowerCase()}
                            <SearchableSelect
                                value={String(form.targetId)}
                                options={form.type === 'PRODUCT' ? productMap : categoryMap }
                                placeholder={`Search ${form.type === 'CATEGORY' ? 'categories' : 'products'}`}
                                emptyLabel='Select target'
                                onChange={value => setForm({ ...form, targetId: Number(value) })}
                            />
                        </label>

                        <label className='flex flex-col gap-1 w-[250px]'>
                            Value (%)
                            <input type='number' min={1} max={99} value={form.value} className='p-2 rounded-md border border-white/10' onChange={(e) => setForm({ ...form, value: Number(e.target.value)})} />
                        </label>

                        <label className='flex flex-col gap-1 w-[250px]'>
                            From
                            <input type='datetime-local' value={String(form.startTime)} className='p-2 rounded-md border border-white/10' onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
                        </label>

                        <label className='flex flex-col gap-1 w-[250px]'>
                            To
                            <input type='datetime-local' value={String(form.endTime)} className='p-2 rounded-md border border-white/10' onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
                        </label>
                    </div>

                    <div className='grid grid-cols-2 gap-4'>
                        <button type='submit' className='button-add !rounded-md !text-sm !px-3 !py-2'><span>Save</span></button>
                        <button type='button' className='button-remove !rounded-md !text-sm !px-3 !py-2' onClick={close}><span>Cancel</span></button>
                    </div>
                </div>
            </form>
        </motion.div>,
        document.body
    )
}

function RenderManageProductsView({ products, setProducts, brands, categories, goBack }: { products: Product[], setProducts: Dispatch<SetStateAction<Product[]>>, brands: Brand[], categories: Category[], goBack: () => void }): ReactElement {
    const [pageSize, setPageSize] = useState<number>(10)
    const [page, setPage] = useState<number>(1)
    const [search, setSearch] = useState<string>('')
    const [showStockForm, setShowStockForm] = useState<boolean>(false)
    const [showProductForm, setShowProductForm] = useState<boolean>(false)
    const [showDeleteModal, setShowDeleteModal] = useState<boolean>(false)
    const [pictureFormTarget, setPictureFormTarget] = useState<Product | null>(null)
    const [editingId, setEditingId] = useState<number | null>(null)
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

    const filteredProducts: Product[] | null = useMemo(() => products && products.filter((product: Product) => `${product.brandName.toLowerCase()} ${product.name.toLowerCase()}`.includes(search.toLowerCase())).sort((a, b) => a.id - b.id), [products, search])

    const paginatedProducts: Product[] | null = useMemo(() => filteredProducts && filteredProducts.slice((page - 1) * pageSize, page * pageSize), [filteredProducts, page, pageSize])

    const PAGES = useMemo(() => Math.ceil((filteredProducts?.length ?? 0) / pageSize), [filteredProducts, pageSize])

    const handleSetPageSize = (size: number) => {
        setPage(1)
        setPageSize(size)
    }

    const openEdit = (id: number) => {
        setEditingId(id)
        setShowProductForm(true)
    }

    const openDelete = (id: number) => {
        setSelectedProduct(products.find((product) => product.id === id) ?? null)
        setShowDeleteModal(true)
    }

    const closeProductForm = () => {
        setEditingId(null)
        setShowProductForm(false)
    }

    const closeDeleteModal = () => {
        setShowDeleteModal(false)
        setSelectedProduct(null)
    }

    const toggleFeatured = async (id: number) => {
        try {
            const response: Product = await ShopService.toggleFeatured(id)
            setProducts(prev => prev.map(p => p.id === id ? { ...p, featured: response.featured } : p))
            toast.success(`Toggled featured state of ${response.brandName} ${response.name}`)
        }
        catch (e) {
            const error = e as Error
            toast.error(error.message)
        }
    }

    const handleDeleteProduct = async (): Promise<void> => {
        try {
            const product: Product = await ShopService.deleteProduct(selectedProduct!.id)
            setProducts(prev => prev.filter(product => product.id !== selectedProduct!.id))
            toast.success(`Product '${product.brandName} ${product.name}' deleted successfully.`)
        }
        catch (e) {
            const error = e as Error
            toast.error(error.message)
        }
        finally {
            setSelectedProduct(null)
            setShowDeleteModal(false)
        }
    }

    return (
        <div className='w-full h-full relative'>
            <div className='w-full absolute top-0 left-0 flex justify-between px-5'>
                <button
                    type='button'
                    onClick={goBack}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><ArrowLeft />HUB</span>
                </button>
                <button
                    type='button'
                    onClick={() => setShowProductForm(true)}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><Plus />New product</span>
                </button>
            </div>

            <div className='flex flex-col w-full max-w-[1200px] mx-auto text-white/80 mt-10 lg:mt-0'>
                <h2 className='text-2xl text-center my-4'>Manage products</h2>
                <div className='flex flex-col lg:flex-row items-center justify-center relative'>
                    <Searchbar search={search} setSearch={setSearch} placeHolder='Search products...' />
                    <div className='lg:absolute lg:top-1/2 lg:right-0 lg:-translate-y-1/2 flex gap-4'>
                        <span>Page size</span>
                        <select className='border border-white/20 p-1 rounded-md' onChange={(e) => handleSetPageSize(parseInt(e.target.value))}>
                            <option value={10}>10</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                    </div>
                </div>
                <div className='hidden lg:block w-full rounded-xl overflow-hidden bg-gray-secondary'>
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
                                    <td className='text-center relative'>
                                        <p>{formatPrice(p.discount ? p.discountedPrice : p.price)}</p>
                                        <p>{p.stock} pcs</p>
                                        { p.discount && <BadgePercent fill='#ff5252' stroke='#000' className='absolute top-1/2 right-0 -translate-y-1/2 -translate-x-10' aria-label='This product is discounted' /> }
                                    </td>
                                    <td className=''>
                                        <div className='flex gap-2 items-center justify-center'>
                                            <button
                                                type='button'
                                                className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-green hover:border-primary-green/50'
                                                onClick={() => {
                                                    setSelectedProduct(p)
                                                    setShowStockForm(true)
                                                }}
                                                aria-label='Add stock'
                                                title='Add stock'
                                            >
                                                <Plus size={16} />
                                            </button>
                                            <button
                                                type='button'
                                                className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-cyan hover:border-primary-cyan/50'
                                                onClick={() => openEdit(p.id)}
                                                aria-label='Edit product'
                                                title='Edit product'
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type='button'
                                                className={`cursor-pointer border border-white/20 p-1 rounded-md hover:text-yellow-400 hover:border-yellow-400`}
                                                onClick={() => toggleFeatured(p.id)}
                                                aria-label={`${p.featured ? 'Remove from featured' : 'Set as featured'}`}
                                                title={`${p.featured ? 'Remove from featured' : 'Set as featured'}`}
                                            >
                                                { p.featured ? <StarX size={16} /> : <StarPlus size={16} /> }
                                            </button>
                                            <button
                                                type='button'
                                                className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-red hover:border-primary-red/50'
                                                onClick={() => openDelete(p.id)}
                                                aria-label='Remove product'
                                                title='Remove product'
                                            >
                                                <Trash2 size={16} />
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

                <div className='lg:hidden flex flex-col gap-2 px-2 my-2'>
                    { paginatedProducts && paginatedProducts.map((p: Product) =>
                        <div className='bg-gray-secondary rounded-xl'>
                            <div className='flex gap-2 items-center'>
                                <div key={p.id} className=''>
                                    <img src={`${API_URL}/pictures/?i=${p.picturePathsSm[0]}`} alt='Product picture' height={100} width={100} />
                                </div>
                                <div className='flex flex-col'>
                                    <span>{p.brandName} {p.name}</span>
                                    <span>{formatPrice(p.discountedPrice ? p.discountedPrice : p.price)}</span>
                                    <span>{p.stock} pcs</span>
                                </div>
                            </div>

                            <div className='w-full flex items-center justify-center gap-4 mb-2'>
                                <button
                                    type='button'
                                    className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-green hover:border-primary-green/50'
                                    onClick={() => {
                                        setSelectedProduct(p)
                                        setShowStockForm(true)
                                    }}
                                    aria-label='Add stock'
                                    title='Add stock'
                                >
                                    <Plus size={25} />
                                </button>
                                <button
                                    type='button'
                                    className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-cyan hover:border-primary-cyan/50'
                                    onClick={() => openEdit(p.id)}
                                    aria-label='Edit product'
                                    title='Edit product'
                                >
                                    <Pencil size={25} />
                                </button>
                                <button
                                    type='button'
                                    className={`cursor-pointer border border-white/20 p-1 rounded-md hover:text-yellow-400 hover:border-yellow-400`}
                                    onClick={() => toggleFeatured(p.id)}
                                    aria-label={`${p.featured ? 'Remove from featured' : 'Set as featured'}`}
                                    title={`${p.featured ? 'Remove from featured' : 'Set as featured'}`}
                                >
                                    { p.featured ? <StarX size={25} /> : <StarPlus size={25} /> }
                                </button>
                                <button
                                    type='button'
                                    className='cursor-pointer border border-white/20 p-1 rounded-md hover:text-primary-red hover:border-primary-red/50'
                                    onClick={() => openDelete(p.id)}
                                    aria-label='Remove product'
                                    title='Remove product'
                                >
                                    <Trash2 size={25} />
                                </button>
                            </div>
                        </div>
                    )}
                    <PageControls page={page - 1} totalPages={Math.ceil(products.length / pageSize)} handlePrev={() => setPage(prev => prev === 1 ? prev : prev - 1)} handleNext={() => setPage(prev => prev < Math.ceil(products.length / pageSize) ? prev + 1 : prev)} />
                </div>
            </div>
            <AnimatePresence mode='wait'>
                { showStockForm && <AddStockForm key='stock-form' close={() => setShowStockForm(false)} product={selectedProduct!} setProducts={setProducts} /> }
                { showProductForm && <ProductForm brands={brands} categories={categories} products={products} setProducts={setProducts} editingId={editingId} close={closeProductForm} setPictureFormTarget={setPictureFormTarget} /> }
                { showDeleteModal &&
                    <DeleteModal
                        close={closeDeleteModal}
                        title='Delete product'
                        onDelete={handleDeleteProduct}
                        content={
                            <>
                                <img className='w-[100px] h-[100px]' src={`${API_URL}/pictures/?i=${selectedProduct!.picturePathsSm[0]}`} alt={`Picture of ${selectedProduct!.brandName} ${selectedProduct!.name}`} />

                                <p>Are you sure you want to remove the following product from the store?</p>
                                <p>{selectedProduct!.brandName} {selectedProduct!.name}</p>
                            </>
                        }
                    />
                }
                { pictureFormTarget && <PictureForm product={pictureFormTarget} close={() => setPictureFormTarget(null)} setProducts={setProducts} /> }
            </AnimatePresence>

        </div>
    )
}

function RenderManageDiscountsView({ products, categories, discounts, setDiscounts, goBack }: { products: Product[], categories: Category[], discounts: Discount[], setDiscounts: Dispatch<SetStateAction<Discount[]>>, goBack: () => void }): ReactElement {
    const [showDiscountForm, setShowDiscountForm] = useState<boolean>(false);
    const [deletingId, setDeletingId] = useState<number | null>(null);

    const handleDisable = async () => {
        try {
            const resp = await ShopService.disableDiscount(deletingId!)
            setDiscounts(discounts.filter(d => d.id !== deletingId))
            toast.success('Discount disabled successfully');
        }
        catch {
            toast.error('Failed to disable discount');
        }
        finally {
            setDeletingId(null);
        }
    }

    return (
        <div className='w-full h-full relative'>
            <div className='w-full absolute top-0 left-0 flex justify-between px-5'>
                <button
                    type='button'
                    onClick={goBack}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><ArrowLeft />HUB</span>
                </button>
                <button
                    type='button'
                    onClick={() => setShowDiscountForm(true)}
                    className='border-2 border-white/20 py-2 px-6 rounded-md text-white/80 hover:bg-primary-cyan/5 hover:border-primary-cyan/20 cursor-pointer'
                >
                    <span className='flex gap-2 items-center'><Plus />New discount</span>
                </button>
            </div>

            <div className='text-white/80'>
                <h2 className='text-2xl text-center my-4 mt-14 lg:m-0'>Manage discounts</h2>
                <div className='flex flex-col lg:grid lg:grid-cols-2 gap-2 w-full px-2 lg:p-0 lg:w-[80%] mx-auto'>
                    { discounts.map(d => (
                        <div key={d.id} className='bg-gray-secondary p-4 rounded-xl flex flex-col gap-4 relative group hover:border-1 hover:border-primary-cyan'>
                            <span className='font-semibold text-center'>{`${d.value}% off for ${d.appliesTo === 'CATEGORY' ? `all ${d.targetName.toLowerCase()}(s)` : d.targetName}`}</span>
                            <span className='flex items-center justify-center gap-2'><Calendar size={18} /> {formatDateTime(d.startTime)} - {formatDateTime(d.endTime)}</span>
                            <Trash2 size={18} className='block mx-auto scale-150 text-primary-red lg:text-white lg:scale-100 lg:m-0 lg:absolute top-1.5 right-1.5 lg:hidden cursor-pointer hover:text-primary-red group-hover:block' onClick={() => setDeletingId(d.id)} />
                        </div>
                    )) }
                </div>
            </div>
            <AnimatePresence mode='wait'>
                { deletingId && <DisableDiscountModal close={() => setDeletingId(null)} disableDiscount={handleDisable} /> }
                { showDiscountForm && <DiscountForm products={products} categories={categories} setDiscounts={setDiscounts} close={() => setShowDiscountForm(false)}/> }
            </AnimatePresence>
        </div>
    )
}

export default function ManageProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [brands, setBrands] = useState<Brand[]>([])
    const [categories, setCategories] = useState<Category[]>([])
    const [discounts, setDiscounts] = useState<Discount[]>([])
    const [loading, setLoading] = useState<boolean>(false)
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
        const fetchData = async () => {
            const [brands, categories, products, discounts] = await Promise.all([
                ShopService.fetchBrands(),
                ShopService.fetchCategories(),
                ShopService.fetchProductList(),
                ShopService.fetchRelevantDiscounts()
            ])

            setBrands(brands)
            setCategories(categories)
            setProducts(products)
            setDiscounts(discounts)
            setLoading(false)
        }

        void fetchData()
    }, []);

    return (
        <>
            { hasPermission ? (
                !loading ? (
                    !view ? (
                        <div className='h-full w-full flex items-center justify-center'>
                            <div className='flex flex-col lg:grid lg:grid-cols-3 w-[90dvw] lg:w-full max-w-[1000px] gap-6'>
                                <button
                                    type='button'
                                    onClick={() => handleChangeView('stock')}
                                    className='menu-tile'
                                >
                                    <Boxes size={25} />
                                    <span>Manage products</span>
                                </button>
                                <button
                                    type='button'
                                    onClick={() => navigate('/manage-orders?state=PAID')}
                                    className='menu-tile'
                                >
                                    <Package size={25} />
                                    <span>Manage orders</span>
                                </button>
                                <button
                                    type='button'
                                    onClick={() => handleChangeView('discounts')}
                                    className='menu-tile'
                                >
                                    <BadgeDollarSign size={25} />
                                    <span>Manage discounts</span>
                                </button>
                            </div>

                        </div>
                    ) : view === 'stock' ? (
                        <RenderManageProductsView products={products} setProducts={setProducts} brands={brands} categories={categories} goBack={() => handleChangeView(null)} />
                    ) : view === 'discounts' && (
                        <RenderManageDiscountsView products={products} categories={categories} discounts={discounts} setDiscounts={setDiscounts} goBack={() => handleChangeView(null)} />
                    )
                ) : (
                    <span>Loading...</span>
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
