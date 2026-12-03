import { Link, useNavigate } from 'react-router-dom'
import { type ReactElement, type SubmitEvent, useState } from 'react'
import toast from 'react-hot-toast'
import { UserRound } from 'lucide-react'
import { useAuthStore } from '../stores/authStore.ts'
import { motion } from 'motion/react'
import AuthService from '../services/authService.ts'
import type { LoginResponse } from '../types/types.ts'

export default function LoginPage(): ReactElement {
    const [usernameInput, setUsernameInput] = useState<string>('')
    const [passwordInput, setPasswordInput] = useState<string>('')
    const [hasError, setHasError] = useState<boolean>(false)
    const storeLogin = useAuthStore((state) => state.login)
    const navigate = useNavigate()

    const handleSubmit = async (e: SubmitEvent): Promise<void> => {
        e.preventDefault()

        try {
            if (usernameInput.length === 0 || passwordInput.length === 0) {
                setHasError(true)
                toast.error('Missing username or password')
                return
            }

            const result: LoginResponse = await AuthService.login({ username: usernameInput, password: passwordInput })
            storeLogin(result)
            toast.success('Logged in successfully')
            navigate('/')
        } catch (e) {
            const error = e as Error
            console.log(error)
            toast.error('Incorrect username or password')
            setHasError(true)
        }
    }

    return (
        <div className='flex-1 flex items-center justify-center'>
            <motion.form
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ ease: 'easeInOut' }}
                onSubmit={handleSubmit}
                className='bg-black/35 rounded-2xl border border-primary-cyan text-white flex flex-col p-5 items-center w-[90dvw] lg:w-[20dvw] lg:max-w-[400px]'
            >
                <UserRound opacity={0.4} size={70} strokeWidth={1.5} className='m-5' />

                <label htmlFor='usernameInput' className=''>Username</label>
                <input id='usernameInput' placeholder='JohnDoe12' type='text' className={`form-input ${hasError && 'form-input-error'}`} onChange={(e) => setUsernameInput(e.target.value)} />

                <label htmlFor='passwordInput' className=''>Password</label>
                <input id='passwordInput' placeholder='******' type='password' className={`form-input ${hasError && 'form-input-error'}`} onChange={(e) => setPasswordInput(e.target.value)} />

                <div className='h-px w-full bg-gradient-to-r from-transparent via-gray-400/20 to-transparent' />

                <button type='submit' className='button-add mb-2'>
                    <span>Log in</span>
                </button>

                <span>Don't have an account yet? <Link className='url' to='/signup'>Sign up here!</Link></span>
            </motion.form>
        </div>
    )
}
