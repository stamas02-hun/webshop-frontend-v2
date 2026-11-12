import { motion } from 'motion/react'
import type { ReactElement } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function DeleteModal({ close, title, content, onDelete }: { close: () => void, title: string, content: ReactElement, onDelete: () => void }): ReactElement {
    return createPortal(
        <motion.div
            initial={{ scale: 0.98, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.98, opacity: 0 }}
            transition={{ ease: 'easeInOut' }}
            className='fixed inset-0 z-[100] backdrop-blur-sm flex items-center justify-center p-4'
            onClick={close}
        >
            <div className='px-6 py-4 flex flex-col gap-4 bg-gray-secondary border border-primary-cyan rounded-xl w-full max-w-[600px] text-white/80' onClick={(e) => e.stopPropagation()}>
                <div className='flex justify-between items-center'>
                    <h2 className='text-xl font-semibold'>{title}</h2>
                    <button type='button' onClick={close} aria-label='Close delete modal' className='hover:text-primary-red cursor-pointer'><X /></button>
                </div>

                <div className='h-[1px] w-full bg-gradient-to-r from-transparent via-primary-cyan to-transparent' />

                <div className='flex flex-col items-center'>
                    {content}

                    <div className='flex gap-2'>
                        <button type='button' onClick={onDelete} className='button-remove !rounded-md !text-sm !px-3 !py-2'><span>Delete</span></button>
                        <button type='button' onClick={close} className='button-add !rounded-md !text-sm !px-3 !py-2'><span>Cancel</span></button>
                    </div>
                </div>
            </div>
        </motion.div>,
        document.body
    )
}