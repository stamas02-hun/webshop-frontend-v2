import type { ReactElement } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Store } from 'lucide-react'

const MENU_STYLE = `cursor-pointer select-none p-4 rounded-md text-2xl font-semibold text-gray-200 hover:text-[rgb(18,148,181)] hover:bg-[rgba(0,0,0,0.1)] hover:[text-shadow:0_0_15px_rgb(18,148,181)]`

export default function Layout(): ReactElement {
    return (
        <div className='bg-[rgb(56,56,56)] w-full h-screen flex flex-col'>
            <nav className='w-full h-[64px] px-2 border-b border-b-gray-800 flex items-center'>
                <Store size={40} color='rgb(18,148,181)' className='mr-2' />
                <Link to='/' className={MENU_STYLE}>Home</Link>
                <Link to='/' className={MENU_STYLE}>Store</Link>
            </nav>
            <Outlet />
        </div>
    )
}
