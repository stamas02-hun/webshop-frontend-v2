/* AUTH */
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