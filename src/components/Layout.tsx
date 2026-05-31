import { Link, Outlet } from 'react-router-dom'
import { type ReactElement, type RefObject, useEffect } from 'react'
import { Store } from 'lucide-react'
import NavbarUserPanel from './NavbarUserPanel.tsx'
import { useAuthStore } from '../stores/authStore.ts'
import AuthService from '../services/authService.ts'

export default function Layout({ ref }: { ref: RefObject<HTMLDivElement | null> }): ReactElement {
    const loginUser = useAuthStore(state => state.login)
    const setLoading = useAuthStore(state => state.setLoading)

    useEffect(() => {
        AuthService.verify().then(user => {
            if (user) {
                console.log('verify success')
                loginUser(user)
            }

            setLoading(false)
        })
    }, [loginUser, setLoading])

    return (
        <div ref={ref} className='bg-[rgb(25,25,25)] w-full h-screen flex flex-col overflow-scroll'>
            <nav className='relative z-[100] w-full p-2 border-b border-b-gray-800 bg-[rgb(25,25,25)]'>
                <div className='grid grid-cols-[1fr_500px]'>
                    <div className='flex items-center'>
                        <Store size={40} className='mr-2 text-primary-cyan' />
                        <Link to='/' className='menuitem'>Home</Link>
                        <Link to='/' className='menuitem'>Store</Link>
                    </div>
                    <div className='flex items-center justify-end'>
                        <NavbarUserPanel menuStyle='menuitem'/>
                    </div>
                </div>
            </nav>

            <div className='flex-1 flex items-center justify-center py-5'>
                <Outlet />
            </div>

        </div>
    )
}
