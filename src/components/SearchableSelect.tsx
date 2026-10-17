import { type ReactElement, useEffect, useRef, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { motion } from 'framer-motion'

type Option = {
    value: string
    label: string
}

export default function SearchableSelect({ value, options, placeholder, emptyLabel, onChange }: { value: string, options: Array<{ value: string, label: string }>, placeholder: string, emptyLabel: string, onChange: (value: string) => void }): ReactElement {
    const [open, setOpen] = useState<boolean>(false)
    const [search, setSearch] = useState<string>('')
    const searchInputRef = useRef<HTMLInputElement>(null)

    const selected: Option | undefined = options.find(option => option.value === value)
    const filtered: Option[] = options.filter(option => option.label.toLowerCase().includes(search.trim().toLowerCase()))

    const select = (val: string) => {
        onChange(val)
        setOpen(false)
        setSearch('')
    }

    useEffect(() => {
        if (open) searchInputRef.current?.focus()
    }, [open])

    return (
        <div
            className='relative'
            onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                    setOpen(false)
                    setSearch('')
                }
            }}
        >
            <button type='button' onClick={() => setOpen(prev => !prev)} className={`w-full p-2 rounded-md border border-white/10 cursor-pointer ${open ? 'bg-gray !border-primary-cyan' : ''} hover:bg-white/10`}>
                <span className='w-full flex items-center justify-between'>
                    { selected?.label ?? emptyLabel }
                    <motion.span
                        animate={{ rotate: open ? '180deg' : '0' }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                    >
                        <ChevronDown size={15} />
                    </motion.span>
                </span>
            </button>
            { open &&
                <div className='absolute top-full mt-2 flex flex-col gap-2 w-full bg-gray z-10'>
                    <input type='text' ref={searchInputRef} value={search} onChange={(e) => setSearch(e.target.value)} placeholder={placeholder} className='form-input-sm' />
                    <div className='grid gap-2 max-h-[25dvh] overflow-y-auto'>
                        { filtered.length === 0 ? (
                            <span className='text-center p-2'>No results</span>
                        ) : (
                            filtered.map((option: Option) => (
                                <button key={option.value} type='button' onClick={() => select(option.value)} className='rounded-md hover:bg-white/15'>
                                    {option.label}
                                </button>
                            ))
                        )}
                    </div>
                </div>
            }
        </div>
    )
}

//flex items-center justify-center p-2 border-white/80 rounded-md