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

export type OrderResponseDTO = {
    orderResponse: {
        orderId: number
        totalPrice: number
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
    cartDto: Cart
}

export type OrderDTO = {
    orderId: number
    totalPrice: number
    state: string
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

/*
* {
  "orderResponse": {
    "orderId": 0,
    "totalPrice": 0,
    "state": "AWAITING_PAYMENT",
    "items": [
      {
        "productId": 0,
        "quantity": 0,
        "price": 0
      }
    ],
    "createdAt": "2026-07-16T20:52:11.749Z",
    "paidAt": "2026-07-16T20:52:11.749Z",
    "completedAt": "2026-07-16T20:52:11.749Z",
    "customerEmail": "string",
    "customerName": "string",
    "customerPhoneNumber": "string",
    "addressPostalCode": "string",
    "addressCounty": "string",
    "addressCity": "string",
    "addressStreet": "string",
    "addressHouseNumber": "string",
    "additionalInfo": "string"
  },
  "cartDto": {
    "id": 0,
    "userId": 0,
    "cartItems": [
      {
        "id": 0,
        "product": {
          "id": 0,
          "categoryId": 0,
          "categoryName": "string",
          "brandId": 0,
          "brandName": "string",
          "brandPicturePath": "string",
          "name": "string",
          "description": "string",
          "picturePaths": [
            "string"
          ],
          "picturePathsSm": [
            "string"
          ],
          "picturePathsMd": [
            "string"
          ],
          "price": 0,
          "discount": 0.1,
          "discountedPrice": 0,
          "stock": 0,
          "featured": true
        },
        "quantity": 0
      }
    ]
  }
}
* */

/* MISC */
export type LoadState = 'LOADING' | 'SUCCESS' | 'FAILED'

export type LayoutContext = {
    scrollContainerRef: RefObject<HTMLDivElement | null>
}