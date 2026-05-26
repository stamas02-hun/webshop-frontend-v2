import { type ReactElement, type SubmitEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { UserRound } from 'lucide-react'

const INPUT_STYLE = 'p-3 mb-4 border-2 border-gray-200/5 rounded-full focus:border-[var(--color-primary-cyan)] focus:outline-none focus:ring-0 text-center text-xl'

export default function LoginPage(): ReactElement {
    const [usernameInput, setUsernameInput] = useState<string>('')
    const [passwordInput, setPasswordInput] = useState<string>('')
    const [hasError, setHasError] = useState<boolean>(false)
    const navigate = useNavigate()

    const handleSubmit = async (e: SubmitEvent) => {
        e.preventDefault()
        console.log(`username: ${usernameInput}; pw: ${passwordInput}`)
    }

    return (
        <form onSubmit={handleSubmit} className='bg-black/35 rounded-2xl border border-black/10 text-white flex flex-col p-5 items-center'>
            <UserRound opacity={0.4} size={70} strokeWidth={1.5} className='m-5' />

            <label htmlFor='usernameInput' className=''>Username</label>
            <input id='usernameInput' placeholder='JohnDoe12' type='text' className={INPUT_STYLE} onChange={(e) => setUsernameInput(e.target.value)} />

            <label htmlFor='passwordInput' className=''>Password</label>
            <input id='passwordInput' placeholder='******' type='password' className={INPUT_STYLE} onChange={(e) => setPasswordInput(e.target.value)} />

            <div className='h-px w-full bg-gradient-to-r from-transparent via-gray-400/20 to-transparent' />

            <button type='submit' className='button-add mb-2'>
                <span>Log in</span>
            </button>

            <span>Don't have an account yet? <Link className='url' to='/register'>Sign up here!</Link></span>
        </form>
    )
}
