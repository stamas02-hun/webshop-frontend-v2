import type {ReactElement} from "react";
import { Outlet } from "react-router-dom";

export default function Layout(): ReactElement {
    return (
        <div className='bg-[rgb(56,56,56)] w-full h-screen flex'>
            <nav className='w-full h-[64px] border border-b-gray-500'>
            </nav>
            <Outlet />
        </div>
    )
}