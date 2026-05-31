/* AUTH */
import type { ReactElement } from 'react'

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
    email: string,
    username: string,
    password: string,
}

/* ERROR */
export type ApiError = {
    message: string,
    field: string,
}

/* DROPDOWN MENU */
export type DropdownProps = {
    label: string
    items: {
        title: string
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