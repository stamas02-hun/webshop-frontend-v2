import { Link, Outlet } from 'react-router-dom'
import { type Dispatch, type ReactElement, type RefObject, type SetStateAction, useEffect, useState } from 'react'
import { Menu, Store, X } from 'lucide-react'
import NavbarUserPanel from './NavbarUserPanel.tsx'
import { useAuthStore } from '../stores/authStore.ts'
import AuthService from '../services/authService.ts'
import MenuDropdown from './MenuDropdown.tsx'
import { useShopStore } from '../stores/shopStore.ts'
import { type Brand, type Category, type LoadState } from '../types/types.ts'
import ShoppingCartSidePanel from './ShoppingCartSidePanel.tsx'
import { motion } from 'motion/react'
import { createPortal } from 'react-dom'
import { AnimatePresence } from 'framer-motion'

function MenuContent({ categories, categoryStatus, brands, brandStatus, hasWorkerRole, hasAdminRole, setMenuOpen }: { categories: Category[], categoryStatus: LoadState, brands: Brand[], brandStatus: LoadState, hasWorkerRole: boolean, hasAdminRole: boolean, setMenuOpen: Dispatch<SetStateAction<boolean>> }): ReactElement {
    return (
        <>
            <div className='py-2' onClick={() => setMenuOpen(false)}>
                <Link to='/' className='menuitem'>Home</Link>
            </div>
            <MenuDropdown
                label={'Shop'}
                items={[
                    { title: 'All products', url: '/products', action: () => setMenuOpen(false) },
                    { title: 'Featured', url: '/products?featured=true', action: () => setMenuOpen(false) },
                    {
                        title: 'Brands',
                        status: brandStatus,
                        submenu: brandStatus === 'SUCCESS' ? brands.map((b: Brand) => {
                            return { title: b.name, url: `/products?b=${b.id}`, action: () => setMenuOpen(false) }
                        }) : undefined
                    },
                    ...(categoryStatus !== 'SUCCESS' ? [{ title: 'Categories', status: categoryStatus }] : categories.map((c) => {
                        return {
                            title: c.name,
                            submenu: c.subCategories.map((sc) => {
                                return { title: sc.name, url: `/products?c=${sc.id}`, action: () => setMenuOpen(false) }
                            })
                        }
                    }))
                ]}
            />
            { hasWorkerRole && <MenuDropdown
                label={'Worker HUB'}
                items={[
                    { title: 'Dashboard', url: '/worker-hub', action: () => setMenuOpen(false) },
                    { title: 'Manage products', url: '/worker-hub?view=stock', action: () => setMenuOpen(false) },
                    { title: 'Manage discounts', url: '/worker-hub?view=discounts', action: () => setMenuOpen(false) },
                    { title: 'Manage orders', url: '/manage-orders?state=PAID', action: () => setMenuOpen(false) }
                ]}
            /> }
            { hasAdminRole &&
                <MenuDropdown
                    label={'Admin menu'}
                    items={[
                        { title: 'Manage users', url: '/users', action: () => setMenuOpen(false) }
                    ]}
                />
            }
        </>
    )
}

function RenderMobileMenu({ close, categories, categoryStatus, brands, brandStatus, hasWorkerRole, hasAdminRole, setMenuOpen }: { close: () => void, categories: Category[], categoryStatus: LoadState, brands: Brand[], brandStatus: LoadState, hasWorkerRole: boolean, hasAdminRole: boolean, setMenuOpen: Dispatch<SetStateAction<boolean>> }): ReactElement {
    return createPortal(
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 z-[1000] bg-gray text-white/80 overflow-y-auto'
        >
            <div className='p-4 !hover:text-primary-red cursor-pointer' onClick={close}>
                <X size={30} />
            </div>
            <MenuContent categories={categories} categoryStatus={categoryStatus} brands={brands} brandStatus={brandStatus} hasWorkerRole={hasWorkerRole} hasAdminRole={hasAdminRole} setMenuOpen={setMenuOpen} />
            <NavbarUserPanel menuStyle='menuitem' closeMenu={() => setMenuOpen(false)} />
        </motion.div>,
        document.body
    )
}

export default function Layout({ ref }: { ref: RefObject<HTMLDivElement | null> }): ReactElement {
    const [menuOpen, setMenuOpen] = useState<boolean>(false)
    const loginUser = useAuthStore(state => state.login)
    const user = useAuthStore(state => state.user)
    const setLoading = useAuthStore(state => state.setLoading)
    const initShop = useShopStore(state => state.init)
    const shopStore = useShopStore()
    const hasWorkerRole = user?.roles.some(role => role.authority === 'ROLE_WORKER') ?? false
    const hasAdminRole = user?.roles.some(role => role.authority === 'ROLE_ADMIN') ?? false

    useEffect(() => {
        AuthService.verify().then(user => {
            if (user) {
                console.log('verify success')
                loginUser(user)
            }

            setLoading(false)
        })
    }, [loginUser, setLoading])

    useEffect(() => {
        initShop()
    }, [initShop]);

    return (
        <div ref={ref} className='bg-[rgb(25,25,25)] w-full h-screen flex flex-col overflow-scroll'>
            <nav className='relative z-[100] w-full p-2 border-b border-b-gray-800 bg-[rgb(25,25,25)]'>
                <div className='flex items-center px-2 justify-between lg:hidden text-white/80'>
                    <motion.div
                        initial={{ rotate: 0 }}
                        animate={{ rotate: menuOpen ? 90 : 0 }}
                        transition={{ ease: 'easeInOut' }}
                    >
                        <Menu size={25} onClick={() => setMenuOpen(prev => !prev)} />
                    </motion.div>
                    <Store size={25} className='text-primary-cyan' />
                    <ShoppingCartSidePanel />
                </div>
                <div className='hidden lg:grid lg:grid-cols-[1fr_500px]'>
                    <div className='flex items-center'>
                        <Store size={40} className='mr-2 text-primary-cyan' />

                        <MenuContent categories={shopStore.categories} categoryStatus={shopStore.categoryStatus} brands={shopStore.brands} brandStatus={shopStore.brandStatus} hasWorkerRole={hasWorkerRole} hasAdminRole={hasAdminRole} setMenuOpen={setMenuOpen} />
                    </div>
                    <div className='flex items-center justify-end'>
                        <NavbarUserPanel menuStyle='menuitem' closeMenu={() => setMenuOpen(false)} />
                        <ShoppingCartSidePanel />
                    </div>
                </div>
                <AnimatePresence>
                    { menuOpen && <RenderMobileMenu close={() => setMenuOpen(false)} brands={shopStore.brands} brandStatus={shopStore.brandStatus} categories={shopStore.categories} categoryStatus={shopStore.categoryStatus} hasAdminRole={hasAdminRole} hasWorkerRole={hasWorkerRole} setMenuOpen={setMenuOpen} /> }
                </AnimatePresence>
            </nav>

            <div className='flex-1 min-h-0 flex justify-center py-5'>
                <Outlet context={{ scrollContainerRef: ref }} />
            </div>

        </div>
    )
}
