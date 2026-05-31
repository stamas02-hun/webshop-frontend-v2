import { AnimatePresence, motion } from 'framer-motion'
import { type ReactElement, type RefObject, useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type {DropdownProps} from "../types/types.ts";
import {Link} from "react-router-dom";

export default function MenuDropdown ({ label, items }: DropdownProps): ReactElement {
    const [open, setOpen] = useState<boolean>(false)
    const [openSubMenuIndex, setOpenSubMenuIndex] = useState<number>(-1)
    const ref: RefObject<HTMLDivElement | null> = useRef(null)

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
            <button className={`group menuitem flex gap-2 items-center z-[98] ${open && 'bg-[#161616]'}`} type='button' onClick={handleToggle}>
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
                        className='absolute left-1/2 -translate-x-1/2 top-full bg-[#0D0D0D] z-[97]'
                    >
                        <ul className='text-nowrap'>
                            { items.map((item, index) => (
                                <li key={index} className='relative'>
                                    { item.url ? (
                                        <Link to={item.url} className='menuitem hover:bg-[#080808]'>
                                            {item.title}
                                        </Link>
                                    ) : (
                                        <>
                                            <button
                                                className={`menuitem hover:bg-[#080808] flex gap-2 w-full ${openSubMenuIndex === index ? 'bg-[#080808]' : ''}`}
                                                onClick={() => {
                                                    if (item.submenu) {
                                                        setOpenSubMenuIndex(prev => prev === index ? -1 : index)
                                                    } else if (item.action) {
                                                        item.action()
                                                        setOpenSubMenuIndex(-1)
                                                    }
                                                }}
                                            >
                                                {item.title}
                                                { item.submenu && (
                                                    <motion.span
                                                        animate={{ rotate: openSubMenuIndex === index ? -180 : 0 }}
                                                        transition={{ duration: 0.2, ease: 'easeInOut' }}
                                                    >
                                                        <ChevronRight size={25}/>
                                                    </motion.span>
                                                ) }
                                            </button>

                                            <AnimatePresence>
                                                { item.submenu && openSubMenuIndex === index && (
                                                    <motion.ul
                                                        initial={{ opacity: 0, x: -10, scale: 0.95 }}
                                                        animate={{ opacity: 1, x: 0, scale: 1 }}
                                                        exit={{ opacity: 0, x: -10, scale: 0.95 }}
                                                        transition={{ duration: 0.2, ease: "easeInOut" }}
                                                        className='absolute left-full top-0 bg-[#0D0D0D] origin-top'
                                                    >
                                                        { item.submenu.map((submenuItem, subIndex) => (
                                                            <li key={subIndex} id={`submenu-item-${subIndex}`} className='flex w-full items-center'>
                                                                {submenuItem.icon && <span>{submenuItem.icon}</span>}
                                                                {submenuItem.url ? (
                                                                    <Link to={submenuItem.url} className='menuitem w-full text-left hover:bg-[#080808]' onClick={() => {
                                                                        setOpen(false);
                                                                        setOpenSubMenuIndex(-1);
                                                                    }}>
                                                                        {submenuItem.title}
                                                                    </Link>
                                                                ) : (
                                                                    <button
                                                                        className='menuitem w-full text-left hover:bg-[#080808]'
                                                                        onClick={() => {
                                                                            submenuItem.action?.();
                                                                            setOpen(false);
                                                                            setOpenSubMenuIndex(-1);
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
