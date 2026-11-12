import { Link, Outlet } from 'react-router-dom'
import { type ReactElement, type RefObject, useEffect } from 'react'
import { Store } from 'lucide-react'
import NavbarUserPanel from './NavbarUserPanel.tsx'
import { useAuthStore } from '../stores/authStore.ts'
import AuthService from '../services/authService.ts'
import MenuDropdown from './MenuDropdown.tsx'
import { useShopStore } from '../stores/shopStore.ts'
import { type Brand } from '../types/types.ts'
import ShoppingCartSidePanel from './ShoppingCartSidePanel.tsx'

export default function Layout({ ref }: { ref: RefObject<HTMLDivElement | null> }): ReactElement {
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
                <div className='grid grid-cols-[1fr_500px]'>
                    <div className='flex items-center'>
                        <Store size={40} className='mr-2 text-primary-cyan' />
                        <Link to='/' className='menuitem'>Home</Link>
                        <MenuDropdown
                            label={'Shop'}
                            items={[
                                { title: 'All products', url: '/products' },
                                { title: 'Featured', url: '/products?featured=true' },
                                {
                                    title: 'Brands',
                                    status: shopStore.brandStatus,
                                    submenu: shopStore.brandStatus === 'SUCCESS' ? shopStore.brands.map((b: Brand) => {
                                        return { title: b.name, url: `/products?b=${b.id}` }
                                    }) : undefined
                                },
                                ...shopStore.categoryStatus !== 'SUCCESS' ? [{ title: 'Categories', status: shopStore.categoryStatus }] : shopStore.categories.map((c) => {
                                    return {
                                        title: c.name,
                                        submenu: c.subCategories.map((sc) => {
                                            return { title: sc.name, url: `/products?c=${sc.id}` }
                                        })
                                    }
                                })
                            ]}
                        />'
                        { hasWorkerRole && <MenuDropdown
                            label={'Worker HUB'}
                            items={[
                                { title: 'Dashboard', url: '/worker-hub' },
                                { title: 'Manage products', url: '/worker-hub?view=stock' },
                                { title: 'Manage discounts', url: '/worker-hub?view=discounts' },
                                { title: 'Manage orders', url: '/manage-orders?state=PAID' }
                            ]}
                        /> }
                        { hasAdminRole &&
                            <MenuDropdown
                                label={'Admin menu'}
                                items={[
                                    { title: 'Manage users', url: '/users' }
                                ]}
                            />
                        }
                    </div>
                    <div className='flex items-center justify-end'>
                        <NavbarUserPanel menuStyle='menuitem'/>
                        <ShoppingCartSidePanel />
                    </div>
                </div>
            </nav>

            <div className='flex-1 min-h-0 flex justify-center py-5'>
                <Outlet context={{ scrollContainerRef: ref }} />
            </div>

        </div>
    )
}
