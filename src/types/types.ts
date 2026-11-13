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

export type Address ={
    id?: number
    county: string
    postalCode: string
    city: string
    street: string
    houseNumber: string
    additionalInfo: string
}

export type NewAddress = {
    userId: number
    county: string
    postalCode: string
    city: string
    street: string
    houseNumber: string
    additionalInfo: string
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

export type UserDTO = {
    id: number,
    username: string,
    email: string,
    //roles: Role[],
    roles: { role: string }[],
    addresses: Address[],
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

export type ProductDTO = {
    id?: number,
    categoryId: number,
    subCategoryId: number,
    brandId: number,
    name: string,
    description: string,
    price: number,
    stock: number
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

export type ProductReview = {
    id: number,
    userName: string,
    productName: string,
    productThumbnail: string,
    rating: number,
    comment: string,
    createdAt: Date,
    updatedAt: Date,
}

/* CART */
export type CartItem = {
    id: number
    product: Product
    quantity: number
}

export type Cart = {
    id: number
    userId: number | null
    cartItems: CartItem[]
}

/* ORDER */
export type OrderItem = {
    productId: number
    quantity: number
}

export type CreateOrderDTO = {
    orderedItems: OrderItem[]
    userId: number | null
    customerEmail: string
    customerName: string
    customerPhoneNumber: string
    addressPostalCode: string
    addressCounty: string
    addressCity: string
    addressStreet: string
    addressHouseNumber: string
    additionalInfo: string
}

export type OrderedItem = {
    productId: number
    quantity: number
    price: number
}

export type OrderDTO = {
    orderId: number
    totalPrice: number
    state: OrderState
    items: OrderedItem[]
    createdAt: Date
    paidAt: Date | null
    completedAt: Date | null
    customerEmail: string
    customerName: string
    customerPhoneNumber: string
    addressPostalCode: string
    addressCounty: string
    addressCity: string
    addressStreet: string
    addressHouseNumber: string
    additionalInfo: string
}

export type OrderState = 'AWAITING_PAYMENT' | 'PAID' | 'CANCELLED' | 'SHIPPED' | 'EXPIRED'

export type OrderResponseDTO = {
    orderResponse: Omit<OrderDTO, 'state'> & { state?: OrderState }
    cartDto: Cart
}

export type Discount = {
    id: number
    value: number
    appliesTo: string
    startTime: Date
    endTime: Date
    targetId: number
    targetName: string
}

/* PAYMENT */
export type PaymentStatus = 'PENDING' | 'SUCCESSFUL' | 'FAILED' | null

export type PaymentIntentDTO = {
    orderId: number
    clientSecret: string
    amount: number
    currency: string
}

export type OrderPaymentStatusDTO = {
    orderId: number
    orderState: OrderState
    paymentStatus: PaymentStatus
}

/* MISC */
export type LoadState = 'LOADING' | 'SUCCESS' | 'FAILED'

export type LayoutContext = {
    scrollContainerRef: RefObject<HTMLDivElement | null>
}

/* FORMS */
export type ProductForm = {
    productId: number,
    categoryId: number,
    subCategoryId: number,
    brandId: number,
    name: string,
    description: string,
    price: number,
    stock: number
}

export type DiscountForm = {
    value: number,
    type: 'PRODUCT' | 'CATEGORY',
    targetId: number | null,
    startTime: string | null
    endTime: string | null
}