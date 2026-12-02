import { type ReactElement, useEffect, useRef, useState } from 'react'
import { useAuthStore } from '../stores/authStore.ts'
import { useNavigate } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import LoadingSpinner from './LoadingSpinner.tsx'

export default function NavbarUserPanel({ menuStyle, closeMenu }: { menuStyle: string, closeMenu: () => void }): ReactElement {
    const [menuOpen, setMenuOpen] = useState(false)
    const AuthStore = useAuthStore()
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate()
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!menuOpen) return

        const handleClick = (event: MouseEvent | TouchEvent) => {
            if (menuOpen && ref.current && !ref.current.contains(event.target as Node)) {
                setMenuOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClick)
        document.addEventListener('touchstart', handleClick)

        return () => {
            document.removeEventListener('mousedown', handleClick)
            document.removeEventListener('touchstart', handleClick)
        }
    }, [menuOpen])

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <div className='flex items-center select-none'>
            { AuthStore.loading ? (
                <div className='flex m-2'>
                    <LoadingSpinner />
                </div>
            ) : AuthStore.user ? (
                <div ref={ref} className='relative w-full lg:w-fit' onClick={() => setMenuOpen((prev) => !prev)}>
                    <div className={`${menuStyle} flex items-center`}>
                        <UserRound className='mr-2' size={25} />
                        <span>{AuthStore.user!.username}</span>
                    </div>
                    <AnimatePresence>
                        { menuOpen && (
                            <motion.div
                                initial={{ y: -10, scale: 0.98, opacity: 0 }}
                                animate={{ y: 0, scale: 1, opacity: 1 }}
                                exit={{ y: -10, scale: 0.98, opacity: 0 }}
                                transition={{ duration: 0.4, ease: 'easeInOut' }}
                                className='lg:absolute lg:top-full lg:right-0 flex flex-col rounded-md bg-gray-secondary w-full lg:w-fit'
                            >
                                <span
                                    onClick={() => {
                                        navigate('/profile')
                                        closeMenu()
                                    }}
                                    className={`${menuStyle} text-nowrap text-base`}
                                >
                                    Manage profile
                                </span>
                                <span
                                    onClick={() => {
                                        navigate('/my-orders')
                                        closeMenu()
                                    }}
                                    className={`${menuStyle} text-nowrap text-base`}
                                >
                                    My orders
                                </span>
                                <span
                                    className={`${menuStyle} text-nowrap text-base`}
                                    onClick={() => {
                                        handleLogout()
                                        closeMenu()
                                    }}
                                >
                                    Log out
                                </span>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            ) : (
                <div className='flex flex-col lg:flex-row'>
                    <span
                        className={menuStyle}
                        onClick={() => {
                            navigate('/login')
                            closeMenu()
                        }}
                    >
                        Log in
                    </span>
                    <span
                        className={menuStyle}
                        onClick={() => {
                            navigate('/signup')
                            closeMenu()
                        }}
                    >
                        Register
                    </span>
                </div>
            )}
        </div>
    )
}