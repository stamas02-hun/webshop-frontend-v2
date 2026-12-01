import { type MouseEvent, type ReactElement, useEffect, useMemo, useState } from 'react'
import type { OrderDTO, Product, UserDTO } from '../types/types.ts'
import { History, Mail, Trash, User, UserShield, X } from 'lucide-react'
import AuthService from '../services/authService.ts'
import Searchbar from '../components/Searchbar.tsx'
import PageControls from '../components/PageControls.tsx'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import DeleteModal from '../components/DeleteModal.tsx'
import { createPortal } from 'react-dom'
import OrderService from '../services/orderService.ts'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import ShopService from '../services/shopService.ts'
import OrderCard from '../components/OrderCard.tsx'
import OrderDetails from '../components/OrderDetails.tsx'

function RenderUserOrders({ close, user, productMap }: { close: () => void, user: UserDTO, productMap: Map<number, Product> }): ReactElement {
    const [orders, setOrders] = useState<OrderDTO[] | null>(null)
    const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null)

    useEffect(() => {
        OrderService.fetchOrdersByUser(user.id).then(r => setOrders(r))
    }, [user]);

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 z-[100] backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <div className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[800px] max-h-[80dvh] text-white/80' onClick={(e) => e.stopPropagation()}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>{user.username}'s orders</h2>
                    <button type='button' onClick={close} aria-label='Close delete modal' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='flex flex-col items-center gap-2 w-full overflow-y-auto'>
                    {
                        !orders ? <LoadingSpinner /> :
                            orders.length > 0 ? orders.map(o => <OrderCard order={o} openDetails={(o) => {setSelectedOrder(o)}} productMap={productMap} />) :
                                <p>No previous orders found</p>
                    }
                </div>
            </div>

            { selectedOrder &&
                <div onClick={(e) => e.stopPropagation()}>
                    <OrderDetails order={selectedOrder} products={productMap} close={() => setSelectedOrder(null)} />
                </div>
            }

        </motion.div>,
        document.body
    )
}

function RenderUserRoles({ close, user, updateUser }: { close: () => void, user: UserDTO, updateUser: (u: UserDTO) => void }) {
    const [disabled, setDisabled] = useState<boolean>(false)
    const hasAdminRole = user.roles.some(r => r.role === 'ROLE_ADMIN')
    const hasWorkerRole = user.roles.some(r => r.role === 'ROLE_WORKER')

    useEffect(() => console.log(user), [user])

    const handleToggleRole = async (role: 'ROLE_WORKER' | 'ROLE_ADMIN', value: boolean): Promise<void> => {
        if (disabled) return

        setDisabled(true)

        try {
            const updatedUser = await AuthService.setRole(user.id, role, value)
            toast.success(`Role ${role.replace('ROLE_', '').toLowerCase()} ${value ? 'granted to' : 'revoked from'} ${user.username}`)
            updateUser(updatedUser)
        } catch (e) {
            toast.error((e as Error).message)
        } finally {
            setDisabled(false)
        }
    }

    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 z-[100] backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <div className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[550px] max-h-[80dvh] text-white/80' onClick={(e) => e.stopPropagation()}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>{user.username}'s roles</h2>
                    <button type='button' onClick={close} aria-label='Close delete modal' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className="flex flex-col items-center gap-2 w-full overflow-y-auto">
                    <div className='flex items-center gap-2'>
                        <span className={`rounded-full h-[10px] w-[10px] border-2 ${hasWorkerRole ? 'border-primary-green bg-primary-green' : 'border-primary-red'}`} />
                        <span>{hasWorkerRole ? 'Has worker role' : `Doesn't have worker role`}</span>
                    </div>

                    <div className='flex items-center gap-2'>
                        <span className={`rounded-full h-[10px] w-[10px] border-2 ${hasAdminRole ? 'border-primary-green bg-primary-green' : 'border-primary-red'}`} />
                        <span>{hasWorkerRole ? 'Has admin role' : `Doesn't have admin role`}</span>
                    </div>
                </div>

                <div className='flex flex-col lg:flex-row lg:gap-2'>
                    <button onClick={() => handleToggleRole('ROLE_WORKER', !hasWorkerRole)} className={`${disabled ? 'button-disabled' : hasWorkerRole ? 'button-remove' : 'button-add'} !rounded-md !text-sm !px-3 !py-2 text-nowrap`}><span>{hasWorkerRole ? 'Revoke' : 'Add'}  worker role</span></button>
                    <button onClick={() => handleToggleRole('ROLE_ADMIN', !hasAdminRole)} className={`${disabled ? 'button-disabled' : hasAdminRole ? 'button-remove' : 'button-add'} !rounded-md !text-sm !px-3 !py-2 text-nowrap`}><span>{hasAdminRole ? 'Revoke' : 'Add'} admin role</span></button>
                    <button onClick={close} className='button-remove !rounded-md !text-sm !px-3 !py-2 text-nowrap'><span>Close</span></button>
                </div>
            </div>
        </motion.div>,
        document.body,
    )
}

export default function ManageUsersPage(): ReactElement {
    const [users, setUsers] = useState<UserDTO[]>([])
    const [products, setProducts] = useState<Product[] | null>(null)
    const [search, setSearch] = useState<string>('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState<number>(10)
    const [selectedUser, setSelectedUser] = useState<UserDTO | null>(null)
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<boolean>(false)
    const [showUserOrders, setShowUserOrders] = useState<boolean>(false)
    const [showUserRoles, setShowUserRoles] = useState<boolean>(false)

    useEffect(() => {
        AuthService.fetchUsers().then(r => setUsers(r))
        ShopService.fetchProductList().then(r => setProducts(r))
    }, [])

    const filteredUsers: UserDTO[] = useMemo(() => users ? users.filter((u: UserDTO) => `${u.id} ${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => a.id - b.id) : [], [users, search])

    const paginatedUsers: UserDTO[] = useMemo(() => filteredUsers ? filteredUsers.slice((page - 1) * pageSize, page * pageSize) : [], [filteredUsers, pageSize, page])

    const pageCount = useMemo(() => Math.ceil(filteredUsers.length / pageSize), [filteredUsers, pageSize])

    const productMap: Map<number, Product> = useMemo(() => new Map(products && products.map(p => [p.id, p])), [products])

    const handleSetPageSize = (size: number) => {
        setPage(1)
        setPageSize(size)
    }

    const handleNextPage = () => {
        if (page < pageCount) setPage(page + 1)
    }

    const handlePrevPage = () => {
        if (page > 1) setPage(page - 1)
    }

    const handleClickOnUserTile = (e: MouseEvent<HTMLDivElement>, user: UserDTO) => {
        e.stopPropagation()
        setSelectedUser(prev => (prev?.id ?? -1) === user.id ? null : user)
    }

    const handleDeleteUser = async () => {
        try {
            await AuthService.deleteUser(selectedUser!.id)
            setShowDeleteConfirmation(false)
            setUsers(prev => prev.filter(u => u.id !== selectedUser!.id))
            setSelectedUser(null)
            toast.success('User deleted successfully.')
        } catch (e) {
            toast.error((e as Error).message)
            setShowDeleteConfirmation(false)
        }
    }

    const handleUpdateUser = (updatedUser: UserDTO) => {
        setSelectedUser(updatedUser)
        setUsers(prev => prev.map(u => u.id === updatedUser.id ? updatedUser : u))
    }

    return (
        <div className='flex flex-col items-center w-dvw' onClick={() => setSelectedUser(null)}>
            <h1 className='text-4xl text-white my-4'>
                Manage users
            </h1>

            <div className='flex flex-col lg:flex-row lg:gap-8 items-center text-white/80'>
                <Searchbar search={search} setSearch={setSearch} placeHolder='Search users...' />
                <div className='flex items-center gap-3 mb-3 lg:m-0'>
                    <span>Page size</span>
                    <select className='border border-white/20 p-1 rounded-md' onChange={(e) => handleSetPageSize(parseInt(e.target.value))}>
                        <option value={10}>10</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
            </div>

            <div className='grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-3 w-[80dvw]'>
                { users ?
                    paginatedUsers.map(u => (
                        <div key={u.id} onClick={(e: MouseEvent<HTMLDivElement>) => handleClickOnUserTile(e, u)} className={`relative min-w-[300px] bg-gray-secondary rounded-md py-2 px-4 text-white/80 grid grid-cols-[50px_1fr] border ${selectedUser && selectedUser.id === u.id ? 'border-primary-cyan' : 'border-gray-secondary'}`}>
                            <div className='flex items-center'>
                                <User />
                            </div>
                            <div>
                                <p className='font-semibold'><span className='text-white/50 text-sm mr-1'>#{u.id}</span> {u.username}</p>
                                <p>{u.email}</p>
                            </div>
                            <AnimatePresence>
                                { selectedUser && selectedUser.id === u.id &&
                                    <motion.div
                                        initial={{ scale: 0.98, opacity: 0 }}
                                        animate={{ scale: 1, opacity: 1 }}
                                        exit={{ scale: 0.98, opacity: 0 }}
                                        transition={{ ease: 'easeInOut', duration: 0.2 }}
                                        className='absolute inset-0 z-10 flex items-center justify-center gap-3 backdrop-blur-sm rounded-md'
                                        onClick={(e) => e.stopPropagation()}
                                    >
                                        <button onClick={() => setShowUserOrders(true)} title='Order history' className='h-fit p-2 rounded-md bg-primary-cyan hover:bg-secondary-cyan'><History /></button>
                                        <button onClick={() => setShowUserRoles(true)} title='Manage roles' className='h-fit p-2 rounded-md bg-primary-cyan hover:bg-secondary-cyan'><UserShield /></button>
                                        <button onClick={() => setShowDeleteConfirmation(true)} title='Delete user' className='h-fit p-2 rounded-md bg-secondary-red hover:bg-primary-red'><Trash /></button>
                                        <button onClick={() => setSelectedUser(null)} title='Close' className='h-fit p-2 rounded-md bg-secondary-red hover:bg-primary-red'><X /></button>
                                    </motion.div>
                                }
                            </AnimatePresence>

                        </div>
                    )) :
                    <span>Loading...</span>
                }
            </div>

            { pageCount > 0 && <PageControls page={page - 1} totalPages={pageCount} handlePrev={handlePrevPage} handleNext={handleNextPage} /> }

            <AnimatePresence>
                { showDeleteConfirmation &&
                    <DeleteModal
                        close={() => setShowDeleteConfirmation(false)}
                        title='Delete user'
                        onDelete={handleDeleteUser}
                        content={
                            <>
                                <p>Are you sure you want to delete the following user?</p>
                                <p className='flex gap-2'><User /> {selectedUser!.username}</p>
                                <p className='flex gap-2'><Mail /> {selectedUser!.email}</p>
                            </>
                        }
                    />
                }
                { showUserOrders &&
                    <RenderUserOrders close={() => setShowUserOrders(false)} user={selectedUser!} productMap={productMap} />
                }
                { showUserRoles &&
                    <RenderUserRoles close={() => setShowUserRoles(false)} user={selectedUser!} updateUser={handleUpdateUser} />
                }
            </AnimatePresence>
        </div>

    )
}
