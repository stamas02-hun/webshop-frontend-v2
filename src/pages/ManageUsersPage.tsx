import { type MouseEvent, type ReactElement, useEffect, useMemo, useState } from 'react'
import type { UserDTO } from '../types/types.ts'
import { History, Mail, Trash, User, X } from 'lucide-react'
import AuthService from '../services/authService.ts'
import Searchbar from '../components/Searchbar.tsx'
import PageControls from '../components/PageControls.tsx'
import { AnimatePresence, motion } from 'framer-motion'
import toast from 'react-hot-toast'
import DeleteModal from '../components/DeleteModal.tsx'

export default function ManageUsersPage(): ReactElement {
    const [users, setUsers] = useState<UserDTO[]>([])
    const [search, setSearch] = useState<string>('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState<number>(10)
    const [selectedUser, setSelectedUser] = useState<UserDTO | null>(null)
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<boolean>(false)

    useEffect(() => {
        AuthService.fetchUsers().then(r => setUsers(r))
    }, [])

    const filteredUsers: UserDTO[] = useMemo(() => users ? users.filter((u: UserDTO) => `${u.id} ${u.username} ${u.email}`.toLowerCase().includes(search.toLowerCase())).sort((a, b) => a.id - b.id) : [], [users, search])

    const paginatedUsers: UserDTO[] = useMemo(() => filteredUsers ? filteredUsers.slice((page - 1) * pageSize, page * pageSize) : [], [filteredUsers, pageSize, page])

    const pageCount = useMemo(() => Math.ceil(filteredUsers.length / pageSize), [filteredUsers, pageSize])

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

    const handleHistory = () => {
        toast('Not yet implemented')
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

    return (
        <div className='flex flex-col items-center w-dvw' onClick={() => setSelectedUser(null)}>
            <h1 className='text-4xl text-white my-4'>
                Manage users
            </h1>

            <div className='flex gap-8 items-center text-white/80'>
                <Searchbar search={search} setSearch={setSearch} placeHolder='Search users...' />
                <div className='flex items-center gap-3'>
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
                                        <button onClick={handleHistory} title='Order history' className='h-fit p-2 rounded-md bg-primary-cyan hover:bg-secondary-cyan'><History /></button>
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
            </AnimatePresence>
        </div>

    )
}
