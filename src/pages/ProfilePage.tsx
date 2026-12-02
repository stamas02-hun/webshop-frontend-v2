import { type Dispatch, type ReactElement, type SetStateAction, type SubmitEvent, useEffect, useState } from 'react'
import { toast } from 'react-hot-toast'
import AuthService from '../services/authService.ts'
import { ChevronDown, House, HousePlus, LucideLock, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import LoadingSpinner from '../components/LoadingSpinner.tsx'
import type { Address } from '../types/types.ts'
import AddressForm from '../components/AddressForm.tsx'

function SettingsComponent({ icon, label, content }: { icon: ReactElement, label: string, content: ReactElement }): ReactElement {
    const [open, setOpen] = useState<boolean>(false)

    return (
        <div onClick={() => setOpen(prev => !prev)} className='profile-setting-container'>
            <div className='flex items-center justify-between'>
                <h2 className='flex gap-4 items-center'>{icon} {label}</h2>
                <motion.span
                    animate={{ rotate: open ? '-180deg' : '0deg' }}
                    transition={{ ease: 'easeInOut' }}
                >
                    <ChevronDown />
                </motion.span>
            </div>
            <AnimatePresence initial={false}>
                { open &&
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ ease: 'easeInOut' }}
                        className='overflow-hidden'
                    >
                        {content}
                    </motion.div>
                }
            </AnimatePresence>
        </div>
    )
}

function ConfirmModal({ setOpen, confirmAction }: { setOpen: Dispatch<SetStateAction<number>>, confirmAction: () => void }): ReactElement {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ease: 'easeInOut' }}
            onClick={() => setOpen(0)}
            className='fixed inset-0 z-[160] flex items-center justify-center bg-black/30 p-4 backdrop-blur-md'
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ ease: 'easeInOut' }}
                onClick={(e) => e.stopPropagation()}
                className='w-full max-w-[420px] rounded-md bg-gray-secondary p-4 text-center text-gray-200 shadow-2xl'
            >
                <div className='flex flex-col items-center justify-center gap-4 my-2'>
                    <Trash2 size={35} />
                    <h2 className='text-xl'>Confirm action</h2>
                </div>

                <span>Are you sure you want to delete the address?</span>

                <div className='flex gap-4'>
                    <button onClick={confirmAction} className='button-remove'><span>Delete</span></button>
                    <button onClick={() => setOpen(0)} className='button-add'><span>Cancel</span></button>
                </div>
            </motion.div>
        </motion.div>
    )
}

function ChangePasswordComponent() {
    const [password, setPassword] = useState<string>('')
    const [newPassword, setNewPassword] = useState<string>('')
    const [newPasswordConfirm, setNewPasswordConfirm] = useState<string>('')
    const [errors, setErrors] = useState<string[]>([])
    const [loading, setLoading] = useState<boolean>(false)

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (loading) return

        const newErrors: string[] = []

        if (password.length === 0) {
            toast.error('Missing password')
            newErrors.push('password')
        } if (newPassword.length === 0) {
            toast.error('Missing new password')
            newErrors.push('newPassword')
        } if (newPassword !== newPasswordConfirm) {
            toast.error('New passwords do not match')
            newErrors.push('newPassword')
            setNewPassword('')
            setNewPasswordConfirm('')
        }

        setErrors(newErrors)

        if (newErrors.length > 0) return

        setLoading(true)
        AuthService.updatePassword(password, newPassword).then((resp) => {
            const updatedErrors: string[] = []
            if (!resp) {
                updatedErrors.push('password')
            }
            setPassword('')
            setNewPassword('')
            setNewPasswordConfirm('')
            setErrors(updatedErrors)
        }).finally(() => setLoading(false))
    }

    return (
        <SettingsComponent
            icon={<LucideLock />}
            label='Change password'
            content={
                <motion.form
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.95 }}
                    transition={{ ease: 'easeInOut' }}
                    onSubmit={handleSubmit}
                    onClick={(e) => e.stopPropagation()}
                    className='profile-settings-form'
                >
                    <label htmlFor='passwordInput' className='text-base'>Current password</label>
                    <input onClick={(e) => e.stopPropagation()} className={`profile-settings-form-input ${errors.includes('password') && 'form-input-error'}`} id='passwordInput' onChange={(e) => setPassword(e.target.value)} type='password' value={password} placeholder='********' />

                    <label htmlFor='newPasswordInput' className='text-base'>New password</label>
                    <input onClick={(e) => e.stopPropagation()} className={`profile-settings-form-input ${errors.includes('newPassword') && 'form-input-error'}`} id='newPasswordInput' onChange={(e) => setNewPassword(e.target.value)} type='password' value={newPassword} placeholder='********' />

                    <label htmlFor='newPasswordConfirmInput' className='text-base'>Confirm new password</label>
                    <input onClick={(e) => e.stopPropagation()} className={`profile-settings-form-input ${errors.includes('newPassword') && 'form-input-error'}`} id='newPasswordConfirmInput' onChange={(e) => setNewPasswordConfirm(e.target.value)} type='password' value={newPasswordConfirm} placeholder='********' />

                    <button type='submit' disabled={loading} className={`button-add !w-fit !rounded-xl ${loading && 'button-disabled'}`}>
                        <span>{loading ? <div className='h-7'><LoadingSpinner /></div> : 'Submit'}</span>
                    </button>
                </motion.form>
            }
        />
    )
}

function ManageAddressesComponent() {
    const [addresses, setAddresses] = useState<Address[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [formOpen, setFormOpen] = useState<boolean>(false)
    const [pendingDelete, setPendingDelete] = useState<number>(0)

    useEffect(() => {
        AuthService.fetchAddresses().then((resp) => {
            setAddresses(resp)
        }).catch((e) => {
            toast.error((e as Error).message)
        }).finally(() => setLoading(false))
    }, [])

    const handleDeleteAddress = async (id: number) => {
        try {
            setAddresses(await AuthService.deleteAddress(id))
            toast.success('Address deleted successfully.')
        } catch (error) {
            toast.error((error as Error).message)
        } finally {
            setPendingDelete(0)
        }
    }

    return (
        <>
            <SettingsComponent
                icon={<House />}
                label='Manage addresses'
                content={
                    loading ? <LoadingSpinner /> : (
                        <motion.div
                            initial={{ scale: 0.95 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0.95 }}
                            transition={{ ease: 'easeInOut' }}
                            onClick={(e) => e.stopPropagation()}
                            className='profile-settings-form !w-full lg:!w-[50%] !justify-start max-h-[70vh] overflow-y-scroll'
                        >
                            <button
                                onClick={() => setFormOpen(true)}
                                className='rounded-md p-4 w-full text-base border border-primary-green cursor-pointer flex items-center justify-center gap-2 hover:bg-[rgba(255,255,255,0.05)]'
                            >
                                <HousePlus />
                                Add new address
                            </button>
                            { addresses.length === 0 ? (
                                <span className='p-4 text-gray-700 font-light'>No stored addresses</span>
                            ) : addresses.map((a: Address) => (
                                <div key={a.id} className='relative group flex flex-col p-4 w-full items-center justify-center text-gray-200 text-base rounded-md border border-gray-primary hover:bg-[rgba(255,255,255,0.05)]'>
                                    <span>{a.county} {a.postalCode} {a.city}</span>
                                    <span>{a.street} {a.houseNumber}</span>
                                    <span>{a.additionalInfo}</span>
                                    <span onClick={() => setPendingDelete(a.id ?? 0)} className='hidden absolute top-0 right-0 -translate-x-1/2 translate-y-1/2 group-hover:block hover:text-primary-red'>
                                        <Trash2 size={20} />
                                    </span>
                                </div>
                            ))}
                        </motion.div>
                    )
                }
            />
            { formOpen && <AddressForm setOpen={setFormOpen} setAddresses={setAddresses} /> }
            { pendingDelete !== 0 && <ConfirmModal setOpen={setPendingDelete} confirmAction={() => handleDeleteAddress(pendingDelete)} /> }
        </>

    )
}

export default function ProfilePage() {
    return (
        <div className='flex flex-col gap-4 items-center w-full px-2 lg:p-0 lg:w-[80dvw] lg:max-w-[800px]'>
            <ChangePasswordComponent />
            <ManageAddressesComponent />
        </div>
    )
}
