/* AUTH */
export type LoginRequest = {
    username: string
    password: string
}

export type Role = {
    authority: string
}

export type LoginResponse = {
    id: number
    username: string
    email: string
    roles: Role[]
    token: string
    type: string
}