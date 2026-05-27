import type { ReactElement } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { Store } from 'lucide-react'
import { useAuthStore } from "../stores/authStore.ts";

const MENU_STYLE = `cursor-pointer select-none p-4 rounded-md text-2xl font-semibold text-gray-200 hover:text-primary-cyan hover:bg-[rgba(0,0,0,0.1)] hover:[text-shadow:0_0_15px_var(--color-primary-cyan)]`

export default function Layout(): ReactElement {
    const user = useAuthStore((state) => state.user)
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <div className='bg-[rgb(25,25,25)] w-full h-screen flex flex-col'>
            <nav className='w-full h-[64px] px-2 border-b border-b-gray-800'>
                <div className='grid grid-cols-[1fr_500px]'>
                    <div className='flex items-center'>
                        <Store size={40} className='mr-2 text-primary-cyan' />
                        <Link to='/' className={MENU_STYLE}>Home</Link>
                        <Link to='/' className={MENU_STYLE}>Store</Link>
                    </div>
                    <div className='flex items-center justify-end'>
                        {
                            user ? (
                                <span onClick={handleLogout} className={MENU_STYLE}>Log out</span>
                            ) : (
                                <Link to='login' className={MENU_STYLE}>Log in</Link>
                            )
                        }
                    </div>
                </div>
            </nav>

            <div className='flex-1 flex items-center justify-center'>
                <Outlet />
            </div>

        </div>
    )
}
