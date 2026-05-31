import { type Dispatch, type ReactElement, type SetStateAction, useState } from 'react'
import { Search } from 'lucide-react'

export default function Searchbar({ search, setSearch }: { search: string, setSearch: Dispatch<SetStateAction<string | undefined>> }): ReactElement {
    const [input, setInput] = useState<string>('')

    const handleSubmit = (event) => {
        event.preventDefault()
        setSearch(input)
    }

    return (
        <form onSubmit={handleSubmit} className='relative mb-3'>
            <label htmlFor='search' className='absolute top-1/2 -translate-y-1/2 text-md text-gray-400 w-full text-center text-xl'>
                { input.length === 0 && 'Search products...' }
            </label>
            <input id='search' className='form-input text-white !w-screen !max-w-[800px] !mb-0' type='text' onChange={(e) => setInput(e.target.value)} value={input} />
            <Search size={50} className='absolute top-1/2 right-1 -translate-y-1/2 text-white hover:text-primary-cyan hover:bg-gray-hover rounded-full p-2 cursor-pointer' onClick={(e) => handleSubmit(e)}/>
        </form>
    )
}