/* AUTH */
import type { ReactElement, RefObject } from 'react'

export type Role = {
    authority: string
}

export type LoginRequest = {
    username: string
    password: string
}

export type LoginResponse = {
    id: number
    username: string
    email: string
    roles: Role[]
    token: string
    type: string
}

export type RegisterRequest = {
    email: string
    username: string
    password: string
}

/* ERROR */
export type ApiError = {
    message: string
    field: string
}

/* DROPDOWN MENU */
export type DropdownProps = {
    label: string
    items: {
        title: string
        status?: LoadState
        url?: string
        action?: () => void
        submenu?: {
            title: string
            icon?: ReactElement
            url?: string
            action?: () => void
        }[]
    }[]
}

/* SHOP */
type SubCategory = {
    id: number
    name: string
}

export type Category = {
    id: number
    name: string
    icon: string
    iconImport: string
    subCategories: SubCategory[]
}

export type Brand = {
    id: number
    name: string
    picture: {
        id: number
        path: string
    }
}

export type Product = {
    id: number
    categoryId: number
    categoryName: string
    brandId: number
    brandName: string
    brandPicturePath: string
    name: string
    description: string
    picturePaths: string[]
    picturePathsMd: string[]
    picturePathsSm: string[]
    price: number
    discount: number
    discountedPrice: number
    stock: number
    featured: boolean
}

export type ProductPage = {
    totalElements: number
    totalPages: number
    pageable: {
        paged: boolean
        pageNumber: number
        pageSize: number
        unpaged: boolean
        offset: number
        sort: {
            sorted: boolean
            unsorted: boolean
            empty: boolean
        }
    }
    first: boolean
    last: boolean
    size: number
    content: Product[]
}

/* MISC */
export type LoadState = 'LOADING' | 'SUCCESS' | 'FAILED'

export type LayoutContext = {
    scrollContainerRef: RefObject<HTMLDivElement | null>
}