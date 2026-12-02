import { AnimatePresence, motion } from 'framer-motion'
import { type ReactElement, type RefObject, useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { DropdownProps, LoadState } from '../types/types.ts'
import { Link } from 'react-router-dom'

export default function MenuDropdown ({ label, items }: DropdownProps): ReactElement {
    const [open, setOpen] = useState<boolean>(false)
    const [openSubMenuIndex, setOpenSubMenuIndex] = useState<number>(-1)
    const ref: RefObject<HTMLDivElement | null> = useRef(null)

    const renderTitle = (title: string, status: LoadState) => {
        if (status === 'SUCCESS') return <span>{title}</span>
        if (status === 'FAILED') return (
            <span className='text-gray-500 cursor-not-allowed'>
                {title}
            </span>
        )

        return (
            <span className='relative inline-grid overflow-hidden text-gray-500'>
                <span className='col-start-1 row-start-1'>{title}</span>
                <motion.span
                    aria-hidden='true'
                    className='col-start-1 row-start-1 bg-clip-text text-transparent'
                    style={{
                        backgroundImage: 'linear-gradient(120deg, transparent 0%, transparent 44%, #ffffff 50%, transparent 56%, transparent 100%)',
                        backgroundSize: '300% 100%',
                    }}
                    animate={{ backgroundPosition: ['150% 0', '-150% 0'] }}
                    transition={{ duration: 3, ease: 'linear', repeat: Infinity }}
                >
                    {title}
                </motion.span>
            </span>
        )
    }

    const getItemClassName = (loading?: boolean, className = '') => {
        const baseClassName = loading
            ? 'cursor-default select-none p-3 rounded-md text-sm font-semibold text-gray-500'
            : 'menuitem text-sm hover:bg-[#080808]'

        return `${baseClassName} ${className}`
    }

    useEffect(() => {
        if (!open) return

        const handler = (e: MouseEvent | TouchEvent) => {
            if (ref.current && !ref.current.contains(e.target as Element)) {
                setOpen(false)
                setOpenSubMenuIndex(-1)
            }
        }

        document.addEventListener('mousedown', handler)
        document.addEventListener('touchstart', handler)

        return () => {
            document.removeEventListener('mousedown', handler)
            document.removeEventListener('touchstart', handler)
        }
    }, [open])

    const handleToggle = () => {
        setOpen(prev => !prev)
        setOpenSubMenuIndex(-1)
    }

    return (
        <div className='relative' ref={ref}>
            <button className={`group menuitem text-md flex gap-2 items-center z-[98] ${open && 'bg-[#161616]'}`} type='button' onClick={handleToggle}>
                {label}
                <motion.span
                    animate={{ rotate: open ? -180 : 0 }}
                    transition={{ duration: 0.2, ease: 'easeInOut' }}
                >
                    <ChevronDown size={25} />
                </motion.span>
            </button>
            <AnimatePresence>
                { open && (
                    <motion.div
                        initial={{ opacity: 0, y: -10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10, scale: 0.95 }}
                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                        className='lg:absolute lg:left-1/2 lg:-translate-x-1/2 top-full mt-2 bg-[#0D0D0D] rounded-md p-1 shadow-lg z-[97]'
                    >
                        <ul className='flex flex-col gap-1 text-nowrap'>
                            { items.map((item, index) => (
                                <li key={index} className='relative'>
                                    { item.url ? (
                                        <Link
                                            to={item.url}
                                            className={getItemClassName(item.status === 'LOADING', 'block')}
                                            onClick={(event) => {
                                                if (item.status === 'LOADING') {
                                                    event.preventDefault()
                                                    return
                                                }

                                                item.action?.()
                                                setOpen(false)
                                                setOpenSubMenuIndex(-1)
                                            }}
                                        >
                                            {renderTitle(item.title, item.status ?? 'SUCCESS')}
                                        </Link>
                                    ) : (
                                        <>
                                            <button
                                                className={getItemClassName(
                                                    item.status === 'LOADING',
                                                    `flex items-center justify-between gap-4 w-full ${openSubMenuIndex === index && !(item.status === 'LOADING') ? 'bg-[#080808]' : ''}`,
                                                )}
                                                disabled={item.status === 'LOADING'}
                                                onClick={() => {
                                                    if (item.submenu) {
                                                        setOpenSubMenuIndex(prev => prev === index ? -1 : index)
                                                    } else if (item.action) {
                                                        item.action()
                                                        setOpenSubMenuIndex(-1)
                                                    }
                                                }}
                                            >
                                                {renderTitle(item.title, item.status ?? 'SUCCESS')}
                                                { !(item.status === 'LOADING') && item.submenu && (
                                                        <motion.span
                                                            animate={{ rotate: openSubMenuIndex === index ? -180 : 0 }}
                                                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                                                        >
                                                            <ChevronRight size={20}/>
                                                        </motion.span>
                                                )}
                                            </button>

                                            <AnimatePresence>
                                                { item.submenu && openSubMenuIndex === index && (
                                                    <motion.ul
                                                        initial={{ opacity: 0, x: -10, scale: 0.95 }}
                                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                                        exit={{ opacity: 0, x: -10, scale: 0.95 }}
                                                        transition={{ duration: 0.2, ease: "easeInOut" }}
                                                        className='lg:absolute left-[calc(100%+0.25rem)] top-0 flex flex-col gap-1 bg-[#0D0D0D] rounded-md px-5 py-1 lg:p-1 shadow-lg origin-top'
                                                    >
                                                        { item.submenu.map((submenuItem, subIndex) => (
                                                            <li key={subIndex} id={`submenu-item-${subIndex}`} className='flex w-full items-center gap-2'>
                                                                {submenuItem.icon && <span>{submenuItem.icon}</span>}
                                                                {submenuItem.url ? (
                                                                    <Link to={submenuItem.url} className='menuitem text-sm w-full text-left hover:bg-[#080808]' onClick={() => {
                                                                        setOpen(false)
                                                                        setOpenSubMenuIndex(-1)
                                                                        submenuItem.action?.()
                                                                    }}>
                                                                        {submenuItem.title}
                                                                    </Link>
                                                                ) : (
                                                                    <button
                                                                        className='menuitem text-sm w-full text-left hover:bg-[#080808]'
                                                                        onClick={() => {
                                                                            submenuItem.action?.()
                                                                            setOpen(false)
                                                                            setOpenSubMenuIndex(-1)
                                                                        }}>
                                                                        {submenuItem.title}
                                                                    </button>
                                                                )}
                                                            </li>
                                                        ))}
                                                    </motion.ul>
                                                )}
                                            </AnimatePresence>

                                        </>
                                    )}
                                </li>
                            ))
                            }
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}
