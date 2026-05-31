import type { ReactElement } from 'react'
import { ChevronRight, ChevronLeft } from 'lucide-react'

export default function PageControls({ page, totalPages, handlePrev, handleNext }: { page: number, totalPages: number, handlePrev: () => void, handleNext: () => void }): ReactElement {
    return (
        <div className='flex items-center justify-center text-white text-xl gap-2 w-screen py-4'>
            <div className='hover:text-primary-cyan cursor-pointer p-2 bg-gray-secondary hover:bg-gray-secondary-hover rounded-md' onClick={handlePrev}>
                <ChevronLeft size={25} strokeWidth={4} />
            </div>
            <span>{page + 1} / {totalPages}</span>
            <div className='hover:text-primary-cyan cursor-pointer p-2 bg-gray-secondary hover:bg-gray-secondary-hover rounded-md' onClick={handleNext}>
                <ChevronRight size={25} strokeWidth={4} />
            </div>
        </div>
    )
}