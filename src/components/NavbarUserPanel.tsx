import { type ReactElement, useState } from "react";
import { useAuthStore } from "../stores/authStore.ts";
import { useNavigate } from "react-router-dom";
import { UserRound } from "lucide-react";

export default function NavbarUserPanel({ menuStyle }: { menuStyle: string }): ReactElement {
    const [menuOpen, setMenuOpen] = useState(false);
    const user = useAuthStore((state) => state.user)
    const logout = useAuthStore((state) => state.logout)
    const navigate = useNavigate();

    const handleLogout = () => {
        logout()
        navigate('/')
    }

    return (
        <div className='flex items-center select-none'>
            { user ? (
                <div className='relative' onClick={() => setMenuOpen((prev) => !prev)}>
                    <div className={`${menuStyle} flex items-center`}>
                        <UserRound className='mr-2' size={25} />
                        <span>{user.username}</span>
                    </div>
                    { menuOpen && (
                        <div className='absolute top-full right-0 flex flex-col bg-black'>
                            <span className={`${menuStyle} text-nowrap text-base`}>Manage profile</span>
                            <span className={`${menuStyle} text-nowrap text-base`}>My orders</span>
                            <span className={`${menuStyle} text-nowrap text-base`} onClick={handleLogout}>Log out</span>
                        </div>
                    )}
                </div>
            ) : (
                <>
                    <span className={menuStyle} onClick={() => navigate('/login')}>Log in</span>
                    <span className={menuStyle} onClick={() => navigate('/signup')}>Register</span>
                </>
            )
            }
        </div>
    )
}