import { type ReactElement, type SubmitEvent, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import AuthService from "../services/authService.ts"
import type { LoginResponse } from "../types/types.ts"
import { useAuthStore } from "../stores/authStore.ts"
import { motion } from "motion/react"

export default function LoginPage(): ReactElement {
    const [usernameInput, setUsernameInput] = useState<string>('')
    const [passwordInput, setPasswordInput] = useState<string>('')
    const [hasError, setHasError] = useState<boolean>(false)
    const storeLogin = useAuthStore((state) => state.login)
    const navigate = useNavigate()

    const handleSubmit = async (e: SubmitEvent): Promise<void> => {
        e.preventDefault()

        try {
            const result: LoginResponse = await AuthService.login({ username: usernameInput, password: passwordInput })
            storeLogin(result)
            navigate('/')
        } catch (error) {
            console.log(error)
            setHasError(true)
        }
    }

    useEffect(() => console.log(hasError), [hasError])

    return (
        <motion.form
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ ease: 'easeInOut' }}
            onSubmit={handleSubmit}
            className='bg-black/35 rounded-2xl border border-black/10 text-white flex flex-col p-5 items-center w-[20vw] max-w-[400px]'
        >
            <UserRound opacity={0.4} size={70} strokeWidth={1.5} className='m-5' />

            <label htmlFor='usernameInput' className=''>Username</label>
            <input id='usernameInput' placeholder='JohnDoe12' type='text' className={`form-input ${hasError ? 'form-input-error' : ''}`} onChange={(e) => setUsernameInput(e.target.value)} />

            <label htmlFor='passwordInput' className=''>Password</label>
            <input id='passwordInput' placeholder='******' type='password' className={`form-input ${hasError ? 'form-input-error' : ''}`} onChange={(e) => setPasswordInput(e.target.value)} />

            <div className='h-px w-full bg-gradient-to-r from-transparent via-gray-400/20 to-transparent' />

            <button type='submit' className='button-add mb-2'>
                <span>Log in</span>
            </button>

            <span>Don't have an account yet? <Link className='url' to='/signup'>Sign up here!</Link></span>
        </motion.form>
    )
}
