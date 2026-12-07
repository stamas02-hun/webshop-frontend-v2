import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect, useRef, useState } from 'react'
import HomePage from './pages/HomePage.tsx'
import Layout from './components/Layout.tsx'
import LoginPage from './pages/LoginPage.tsx'
import SignupPage from './pages/SignupPage.tsx'
import './App.css'
import ShopPage from './pages/ShopPage.tsx'
import ProfilePage from './pages/ProfilePage.tsx'
import PostOrderPage from './pages/PostOrderPage.tsx'
import UserOrdersPage from './pages/UserOrdersPage.tsx'
import ManageOrdersPage from './pages/ManageOrdersPage.tsx'
import ManageProductsPage from './pages/ManageProductsPage.tsx'
import ProductPage from './pages/ProductPage.tsx'
import ManageUsersPage from './pages/ManageUsersPage.tsx'
import DiscountsPage from './pages/DiscountsPage.tsx'

function App() {
    const [topOffset, setTopOffset] = useState(64)
    const containerRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (containerRef.current === null) return;

        const handleScroll = () => {
            const scrollY = containerRef.current!.scrollTop
            setTopOffset(scrollY > 64 ? 0 : 64 - scrollY)
        }

        containerRef.current.addEventListener('scroll', handleScroll)
        handleScroll()

        return () => window.removeEventListener('scroll', handleScroll)
    }, [containerRef])

    return (
        <>
            <BrowserRouter>
                <Routes>
                    <Route path='/' element={<Layout ref={containerRef}/>} >
                        <Route index element={<HomePage />} />
                        <Route path='login' element={<LoginPage />} />
                        <Route path='signup' element={<SignupPage />} />
                        <Route path='products' element={<ShopPage />} />
                        <Route path='profile' element={<ProfilePage />} />
                        <Route path='order' element={<PostOrderPage />} />
                        <Route path='my-orders' element={<UserOrdersPage />} />
                        <Route path='manage-orders' element={<ManageOrdersPage />} />
                        <Route path='worker-hub' element={<ManageProductsPage />} />
                        <Route path='product' element={<ProductPage />} />
                        <Route path='users' element={<ManageUsersPage />} />
                        <Route path='discounts' element={<DiscountsPage />} />
                    </Route>
                </Routes>
            </BrowserRouter>
            <Toaster
                position='top-right'
                reverseOrder={ true }
                containerStyle={{ top: topOffset + 16, zIndex: 200 }}
                toastOptions={{
                    duration: 2500,
                    removeDelay: 500,
                    className: '!bg-black/35 !text-white my-1',
                    success: {
                        className: '![background:var(--background-primary-green)] !text-white my-1'
                    },
                    error: {
                        className: '![background:var(--background-primary-red)] !text-white my-1'
                    }
                }}
            />
        </>
    )
}

export default App
