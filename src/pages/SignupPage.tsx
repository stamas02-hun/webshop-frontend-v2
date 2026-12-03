import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { type ReactElement, type SubmitEvent, useState } from 'react'
import toast from 'react-hot-toast'
import { UserRoundPlus } from 'lucide-react'
import AuthService from '../services/authService.ts'
import type { ApiError } from '../types/types.ts'

export default function SignupPage(): ReactElement {
    const [emailInput, setEmailInput] = useState<string>('')
    const [usernameInput, setUsernameInput] = useState<string>('')
    const [passwordInput, setPasswordInput] = useState<string>('')
    const [passwordConfirmInput, setPasswordConfirmInput] = useState<string>('')
    const [errors, setErrors] = useState<string[]>([])
    const navigate = useNavigate()

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault()
        setErrors([])

        if (passwordInput !== passwordConfirmInput) {
            setErrors(prev => [...prev, 'password'])
            toast.error('Passwords do not match')
            return
        } else if (usernameInput.length < 5 || usernameInput.length > 30) {
            setErrors(prev => [...prev, 'username'])
            toast.error('Username must be between 5 and 30 characters')
            return
        }

        try {
            await AuthService.register({ email: emailInput, username: usernameInput, password: passwordInput })
            toast.success('Successfully registered')
            navigate('/login')
        } catch (e) {
            const error = e as ApiError
            toast.error(error.message)
            setErrors(prev => [...prev, error.field])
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
                <UserRoundPlus opacity={0.4} size={70} strokeWidth={1.5} className='m-5' />

                <h2 className='text-3xl font-semibold mb-5'>Create an account</h2>

                <label htmlFor='usernameInput'>Username</label>
                <input id='usernameInput' placeholder='JohnDoe12' type='text' className={`form-input ${errors.includes('username') && 'form-input-error'}`} onChange={(e) => setUsernameInput(e.target.value)} />

                <label htmlFor='emailInput'>E-mail address</label>
                <input id='usernameInput' placeholder='example@mail.com' type='email' className={`form-input ${errors.includes('email') && 'form-input-error'}`} onChange={(e) => setEmailInput(e.target.value)} />

                <label htmlFor='passwordInput'>Password</label>
                <input id='passwordInput' placeholder='******' type='password' className={`form-input ${errors.includes('password') && 'form-input-error'}`} onChange={(e) => setPasswordInput(e.target.value)} />

                <label htmlFor='passwordConfirmInput'>Confirm password</label>
                <input id='passwordConfirmInput' placeholder='******' type='password' className={`form-input ${errors.includes('password') && 'form-input-error'}`} onChange={(e) => setPasswordConfirmInput(e.target.value)} />

                <div className='h-px w-full bg-gradient-to-r from-transparent via-gray-400/20 to-transparent' />

                <button type='submit' className='button-add mb-2'>
                    <span>Sign up</span>
                </button>

                <span>Already have an account? <Link className='url' to='/login'>Log in here!</Link></span>
            </motion.form>
        </div>
    )
}