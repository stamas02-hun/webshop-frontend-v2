import { type Dispatch, type ReactElement, type SetStateAction, type SubmitEvent, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../stores/authStore.ts'
import { useCartStore } from '../stores/cartStore.ts'
import ShopService from '../services/shopService.ts'
import type { Address, Cart, CartItem, LoginResponse, OrderDTO, OrderItem } from '../types/types.ts'
import CartItemComponent from '../components/CartItemComponent.tsx'
import AuthService from '../services/authService.ts'
import CartService from '../services/cartService.ts'
import OrderService from '../services/orderService.ts'
import { Circle, CirclePlus, List, LucideCheckCircle, NotebookPen, Send } from 'lucide-react'
import AddressForm from '../components/AddressForm.tsx'
import { toast } from 'react-hot-toast'
import OrderDetails from "../components/OrderDetails.tsx";

type AddressForm = {
    county: string
    postalCode: string
    city: string
    street: string
    houseNumber: string
    additionalInfo: string
    billingCounty: string
    billingPostalCode: string
    billingCity: string
    billingStreet: string
    billingHouseNumber: string
    billingAdditionalInfo: string
    customBillingAddress: boolean
}

type CustomerForm = {
    name: string
    email: string
    phone: string
}

const emptyAddressForm = {
    county: '',
    postalCode: '',
    city: '',
    street: '',
    houseNumber: '',
    additionalInfo: '',
    billingCounty: '',
    billingPostalCode: '',
    billingCity: '',
    billingStreet: '',
    billingHouseNumber: '',
    billingAdditionalInfo: '',
    customBillingAddress: false
}

function FormStep({ title, content, nextAction, nextTitle, prevAction, prevTitle, contentStyle }: { title: string; content: ReactElement; nextAction?: () => void; nextTitle?: string; prevAction?: () => void; prevTitle?: string; contentStyle?: string; }): ReactElement {
    return (
        <div className='w-full h-full min-h-0 min-w-0 flex flex-col items-center px-3 sm:px-4'>
            <h2 className='shrink-0 text-center text-white text-xl sm:text-2xl font-semibold px-2'>{title}</h2>
            <div className={`post-order-step-content flex-1 min-h-0 min-w-0 w-full my-4 sm:my-8 overflow-y-auto overflow-x-hidden flex justify-center px-1 sm:px-2 ${contentStyle}`}>
                {content}
            </div>
            <div className='shrink-0 w-full max-w-full flex flex-wrap items-center justify-center gap-3 sm:gap-4 mx-auto px-1'>
                { prevAction &&
                    <div>
                        <button type='button' className='button-remove !px-5 sm:!px-6 !rounded-md max-w-full' onClick={prevAction}>
                            <span>{prevTitle}</span>
                        </button>
                    </div>
                }
                { nextAction &&
                    <div>
                        <button type='button' className='button-add !px-5 sm:!px-6 !rounded-md max-w-full' onClick={nextAction}>
                            <span>{nextTitle}</span>
                        </button>
                    </div>
                }
            </div>
        </div>
    )
}

function ManualAddressInputForm({ addressForm, setAddressForm, user, showSavedAddresses, setSelectedAddressId, errors }: { addressForm: AddressForm; setAddressForm: Dispatch<SetStateAction<AddressForm>>; user: LoginResponse | null; showSavedAddresses: () => void; setSelectedAddressId: Dispatch<SetStateAction<number | null>>; errors: Map<string, string> }) {
    return (
        <div className='flex flex-col items-center text-white w-full min-w-0 max-w-[600px] mx-auto px-1 sm:px-2'>
            <label htmlFor='countyInput'>County</label>
            <input id='countyInput' type='text' value={addressForm.county} placeholder='Manhattan' className={`form-input !p-1 ${errors.has('countyInput') && 'form-input-error'}`} onChange={(e) => setAddressForm({ ...addressForm, county: e.target.value })} />

            <div className='grid grid-cols-1 sm:grid-cols-2 w-full min-w-0 gap-3 sm:gap-2'>
                <div className='flex flex-col items-center'>
                    <label htmlFor='postalCodeInput'>Postal code</label>
                    <input id='postalCodeInput' type='text' value={addressForm.postalCode} placeholder='10036' className={`form-input !p-1 ${errors.has('postalCodeInput') && 'form-input-error'}`} onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })} />
                </div>
                <div className='flex flex-col items-center'>
                    <label htmlFor='cityInput'>City</label>
                    <input id='cityInput' type='text' value={addressForm.city} placeholder='New York' className={`form-input !p-1 ${errors.has('cityInput') && 'form-input-error'}`} onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })} />
                </div>

                <div className='flex flex-col items-center'>
                    <label htmlFor='streetInput'>Street</label>
                    <input id='streetInput' type='text' value={addressForm.street} placeholder='Times Square' className={`form-input !p-1 ${errors.has('streetInput') && 'form-input-error'}`} onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })} />
                </div>
                <div className='flex flex-col items-center'>
                    <label htmlFor='houseNumberInput'>House number</label>
                    <input id='houseNumberInput' type='text' value={addressForm.houseNumber} placeholder='1/A' className={`form-input !p-1 ${errors.has('houseNumberInput') && 'form-input-error'}`} onChange={(e) => setAddressForm({ ...addressForm, houseNumber: e.target.value })} />
                </div>
            </div>

            <label htmlFor='additionalInfoInput'>Additional info</label>
            <textarea id='additionalInfoInput' value={addressForm.additionalInfo} placeholder='Apartment, floor, door code, or delivery instructions' className='form-input !rounded-2xl !p-1 min-h-24 resize-y' onChange={(e) => setAddressForm({ ...addressForm, additionalInfo: e.target.value })} />

            <div className='flex items-start gap-3 w-full mb-2 text-sm sm:text-base'>
                <input id='billingAddressCheckBox' type='checkbox' defaultChecked={true} onChange={(e) => setAddressForm({ ...addressForm, customBillingAddress: e.target.checked})} />
                <span>I want to use a custom billing address</span>
            </div>

            { user &&
                <button
                    type='button'
                    onClick={() => {
                        setSelectedAddressId(null)
                        setAddressForm(emptyAddressForm)
                        showSavedAddresses()
                    }}
                    className='flex flex-col items-center gap-2 rounded-2xl border-2 border-[rgba(255,255,255,0.05)] p-4 cursor-pointer hover:bg-[rgba(255,255,255,0.03)]'>
                    <List />
                    <span>Use saved address</span>
                </button>
            }
        </div>
    )
}

export default function PostOrderPage(): ReactElement {
    const [step, setStep] = useState<number>(1)
    const [addresses, setAddresses] = useState<Address[]>([])
    const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
    const [showAddressForm, setShowAddressForm] = useState<boolean>(false)
    const [addressForm, setAddressForm] = useState<AddressForm>(emptyAddressForm)
    const [manualAddressInput, setManualAddressInput] = useState<boolean>(false)
    const [errors, setErrors] = useState<Map<string, string>>(new Map())
    const [customerForm, setCustomerForm] = useState<CustomerForm>({ name: '', email: '', phone: '' })
    const [orderDetail, setOrderDetail] = useState<ReactElement | null>(null)
    const user: LoginResponse | null = useAuthStore(state => state.user)
    const cart: Cart | null = useCartStore(state => state.cart)
    const setCart: (cart: Cart | null) => void = useCartStore(state => state.setCart)
    const navigate = useNavigate()
    const numberOfItems = useMemo(() => cart?.cartItems.reduce((accumulator, item) => accumulator + item.quantity, 0), [cart])
    const totalPrice = useMemo(() => cart?.cartItems.reduce((accumulator, item) => accumulator + (item.product.discountedPrice ?? item.product.price) * item.quantity, 0), [cart])
    const isSubmittable: boolean = useMemo(() =>
            addressForm.county !== '' && addressForm.postalCode !== '' && addressForm.city !== '' && addressForm.street !== '' && addressForm.houseNumber !== '' &&
            ( !addressForm.customBillingAddress || ( addressForm.billingCounty !== '' && addressForm.billingPostalCode !== '' && addressForm.billingCity !== '' && addressForm.billingStreet !== '' && addressForm.billingHouseNumber !== '' )) &&
            customerForm.name !== '' && customerForm.email !== '' && customerForm.phone !== '',
        [addressForm, customerForm])

    useEffect(() => {
        if (!user) return
        AuthService.fetchAddresses().then(addresses => setAddresses(addresses))
    }, [user])

    const handleNext = () => {
        const newErrors: Map<string, string> = new Map()

        switch (step) {
            case 1:
                if (!cart || cart.cartItems.length === 0) {
                    toast.error('Your cart is empty')
                    navigate('/products')
                    return
                }
                break
            case 2:
                if (user && customerForm.email === '') setCustomerForm({ ...customerForm, email: user.email })
                if (!user || manualAddressInput) {
                    if (addressForm.county.length === 0) newErrors.set('countyInput', 'Missing county')
                    if (addressForm.postalCode.length === 0) newErrors.set('postalCodeInput', 'Missing postal code')
                    if (addressForm.city.length === 0) newErrors.set('cityInput', 'Missing city')
                    if (addressForm.street.length === 0) newErrors.set('streetInput', 'Missing street')
                    if (addressForm.houseNumber.length === 0) newErrors.set('houseNumberInput', 'Missing houseNumber')
                } else if (addressForm.county === '') {
                    toast.error('Select a shipping address')
                    return
                }
                break
            case 3:
                if (!customerForm.name) newErrors.set('nameInput', 'Missing name')
                if (!customerForm.email) newErrors.set('emailInput', 'Missing email')
                if (!customerForm.phone) newErrors.set('phoneInput', 'Missing phone number')
                if (newErrors.size === 0 && addressForm.customBillingAddress) setStep(4)
                break
        }

        if (newErrors.size === 0) {
            if (step === 2 && !addressForm.customBillingAddress) setStep(step + 2)
            else setStep(step + 1)
        }
        else newErrors.forEach((value) => toast.error(value))
        setErrors(newErrors)
    }

    const handlePrev = () => {
        if (step > 1) {
            if (step === 4 && !addressForm.customBillingAddress) setStep(step - 2)
            else setStep(step - 1)
        }
        else navigate('/products')
    }

    const handleAddressChange = (id: number | null) => {
        setSelectedAddressId(id)

        const selectedAddress = addresses.find((address) => address.id === id)

        setAddressForm(selectedAddress ? {
            ...addressForm,
            county: selectedAddress.county,
            postalCode: selectedAddress.postalCode,
            city: selectedAddress.city,
            street: selectedAddress.street,
            houseNumber: selectedAddress.houseNumber,
            additionalInfo: selectedAddress.additionalInfo,
            customBillingAddress: addressForm.customBillingAddress
        } : emptyAddressForm)
    }

    const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()

        const orderItems: OrderItem[] = cart!.cartItems.map((item) => {
            return { productId: item.product.id, quantity: item.quantity }
        })

        OrderService.createOrder({
            orderedItems: orderItems,
            customerEmail: customerForm.email,
            customerName: customerForm.name,
            customerPhoneNumber: customerForm.phone,
            addressPostalCode: addressForm.postalCode,
            addressCounty: addressForm.county,
            addressCity: addressForm.city,
            addressStreet: addressForm.city,
            addressHouseNumber: addressForm.houseNumber,
            additionalInfo: addressForm.additionalInfo ?? ''
        }).then(resp => {
            toast.success(`Order #${resp.orderResponse.orderId} posted successfully`)
            if (user) {
                setCart(resp.cartDto)
                navigate(`/my-orders?order=${resp.orderResponse.orderId}`)
            }
            else {
                CartService.clearCart(null).then(resp => setCart(resp))
                ShopService.fetchProductList().then(products => {
                    const productMap = new Map(products.map(p => [p.id, p]))
                    const order: OrderDTO = { ...resp.orderResponse, state: resp.orderResponse.state ?? 'AWAITING_PAYMENT' }

                    setOrderDetail(<OrderDetails order={order} products={productMap} close={() => navigate('/products')}/>)
                })
            }


        }).catch(e => {
            toast.error((e as Error).message ?? 'Unknown error while posting order')
            navigate('/products')
        })
    }

    return (
        <div className='post-order-container w-full min-w-0 px-2 sm:px-4'>
            <form className='post-order-form w-full min-w-0 flex flex-col lg:flex-row gap-4 lg:gap-6' onSubmit={handleSubmit}>
                <div className='flex flex-col mx-auto w-full min-w-0 h-full min-h-0'>
                    { step === 1  ? (
                        <FormStep
                            title={`Double-check your cart's content`}
                            content={
                                <div className='w-full min-w-0 cart-container'>
                                    { cart ? ( cart.cartItems.length > 0 ? cart.cartItems.map((item: CartItem) => <CartItemComponent key={item.id} item={item} userId={user?.id ?? null} setCart={setCart} />) : <span>Your cart is empty</span> ) : <span>Failed to load your cart</span> }
                                </div>
                            }
                            prevAction={handlePrev} prevTitle='Cancel'
                            nextAction={handleNext} nextTitle='Continue'
                            contentStyle='w-full lg:max-w-[600px]'
                        />
                    ) : step === 2 ? (
                        <FormStep
                            title='Select shipping address'
                            content={
                                <div className='w-full min-w-0 address-container px-1 sm:px-2'>
                                    { user ? (
                                        <>
                                            { manualAddressInput ?
                                                <ManualAddressInputForm addressForm={addressForm} setAddressForm={setAddressForm} user={user} showSavedAddresses={() => setManualAddressInput(false)} setSelectedAddressId={setSelectedAddressId} errors={errors} /> :
                                                <>
                                                    <label className='checkbox-container'>I want to use a custom billing address
                                                        <input id='billingAddressCheckBox' type='checkbox' checked={addressForm.customBillingAddress} onChange={(e) => setAddressForm({ ...addressForm, customBillingAddress: e.target.checked })} />
                                                        <span className='checkbox' />
                                                    </label>
                                                    { addresses.map((address) =>
                                                        <div key={address.id} className='address-card' onClick={() => handleAddressChange(selectedAddressId === address.id ? null : address.id!)}>
                                                            <span>{address.county} - {address.postalCode}, {address.city}</span>
                                                            <span>{address.street} {address.houseNumber}</span>
                                                            <span>{address.additionalInfo}</span>
                                                            <span className='absolute top-1/2 right-0 -translate-1/2'>{ selectedAddressId === address.id ? <LucideCheckCircle stroke='green' /> : <Circle /> }</span>
                                                        </div>
                                                    )}
                                                    <div className='address-card py-0 flex-col sm:flex-row items-stretch sm:items-center justify-evenly hover:bg-transparent'>
                                                        <div className='flex flex-row sm:flex-col gap-3 sm:gap-4 p-3 sm:p-4 w-full min-w-0 items-center justify-center text-center hover:bg-[rgba(255,255,255,0.03)]' onClick={() => setShowAddressForm(true)}>
                                                            <CirclePlus />
                                                            Add new address
                                                        </div>
                                                        <div className='flex flex-row sm:flex-col gap-3 sm:gap-4 p-3 sm:p-4 w-full min-w-0 items-center justify-center text-center hover:bg-[rgba(255,255,255,0.03)]' onClick={() => setManualAddressInput(true)}>
                                                            <NotebookPen />
                                                            <span>Use { selectedAddressId ? 'edited' : 'custom' } address</span>
                                                        </div>
                                                    </div>
                                                </>
                                            }
                                        </>
                                    ) : (
                                        <ManualAddressInputForm addressForm={addressForm} setAddressForm={setAddressForm} user={user} showSavedAddresses={() => setManualAddressInput(false)} setSelectedAddressId={setSelectedAddressId} errors={errors} />
                                    )}
                                </div>
                            }
                            prevAction={handlePrev} prevTitle='Previous'
                            nextAction={handleNext} nextTitle='Continue'
                            contentStyle='max-w-[800px]'
                        />
                    ) : step === 3 ? (
                        <FormStep
                            title='Billing address'
                            content={
                                <></>
                            }
                            prevAction={handlePrev} prevTitle='Previous'
                            nextAction={handleNext} nextTitle='Continue'
                            contentStyle='max-w-[800px]'
                        />
                    ) : step === 4 && (
                        <FormStep
                            title='Customer details'
                            content={
                                <div className='flex flex-col items-center text-white w-full min-w-0 max-w-[600px] mx-auto px-1 sm:px-2'>
                                    <label htmlFor='nameInput'>Full name</label>
                                    <input id='nameInput' type='text' value={customerForm.name} placeholder='John Doe' className={`form-input !p-1 ${errors.has('nameInput') && 'form-input-error'}`} onChange={(e) => setCustomerForm({ ...customerForm, name: e.target.value })} />

                                    <label htmlFor='emailInput'>E-mail address</label>
                                    <input id='emailInput' type='email' value={customerForm.email} placeholder='johndoe@mail.com' className={`form-input !p-1 ${errors.has('emailInput') && 'form-input-error'}`} onChange={(e) => setCustomerForm({ ...customerForm, email: e.target.value })} />

                                    <label htmlFor='phoneInput'>Phone number</label>
                                    <input id='phoneInput' type='text' value={customerForm.phone} placeholder='+36/70 123-4567' className={`form-input !p-1 ${errors.has('phoneInput') && 'form-input-error'}`} onChange={(e) => setCustomerForm({ ...customerForm, phone: e.target.value })} />
                                </div>
                            }
                            prevAction={handlePrev} prevTitle='Previous'
                            contentStyle='max-w-[800px]'
                        />
                    )}
                    {

                    }
                </div>
                <div className='post-order-summary w-full min-w-0'>
                    <h2 className='shrink-0 text-center text-white text-xl sm:text-2xl font-semibold px-2'>Order summary</h2>
                    <div className='post-order-summary-content grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] content-start flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden text-white gap-x-3 sm:gap-x-5 gap-y-3 sm:gap-y-5 py-4 sm:py-5 px-1 sm:pr-2'>
                        <span className='text-white/50 min-w-0 break-words'>Ordered items</span>
                        <span className='text-right italic min-w-0 break-words'>{numberOfItems} pcs</span>

                        <span className='text-white/50 min-w-0 break-words'>Total</span>
                        <span className='text-right italic min-w-0 break-words'>{totalPrice}$</span>

                        { addressForm !== emptyAddressForm && <span className='text-center col-span-2 font-semibold'>Shipping {!addressForm.customBillingAddress && '& billing'}</span> }
                        { addressForm.county.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>County</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.county}</span>
                            </>
                        }
                        { addressForm.postalCode.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>Postal code</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.postalCode}</span>
                            </>
                        }
                        { addressForm.city.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>City</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.city}</span>
                            </>
                        }
                        { addressForm.street.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>Street</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.street}</span>
                            </>
                        }
                        { addressForm.houseNumber.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>House number</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.houseNumber}</span>
                            </>
                        }
                        { addressForm.additionalInfo && addressForm.additionalInfo.length > 0 &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>Additional info</span>
                                <span className='text-right italic min-w-0 break-words'>{addressForm.additionalInfo}</span>
                            </>
                        }
                        { addressForm.customBillingAddress &&
                            <>
                                <span className='text-center col-span-2 font-semibold'>Billing</span>
                                { addressForm.billingCounty &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>County</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingCounty}</span>
                                    </>
                                }
                                { addressForm.billingPostalCode &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>Postal code</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingPostalCode}</span>
                                    </>
                                }
                                { addressForm.billingCity &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>City</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingCity}</span>
                                    </>
                                }
                                { addressForm.billingStreet &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>Street</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingStreet}</span>
                                    </>
                                }
                                { addressForm.billingHouseNumber &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>House number</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingHouseNumber}</span>
                                    </>
                                }
                                { addressForm.billingAdditionalInfo && addressForm.billingAdditionalInfo.length > 0 &&
                                    <>
                                        <span className='text-white/50 min-w-0 break-words'>Additional info</span>
                                        <span className='text-right italic min-w-0 break-words'>{addressForm.billingAdditionalInfo}</span>
                                    </>
                                }
                            </>
                        }
                        { ( customerForm.name !== '' || customerForm.phone !== '' || customerForm.email !== '' ) && <span className='text-center col-span-2 font-semibold'>Customer</span> }
                        { customerForm.name !== '' &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>Name</span>
                                <span className='text-right italic min-w-0 break-words'>{customerForm.name}</span>
                            </>
                        }
                        { customerForm.phone !== '' &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>Phone number</span>
                                <span className='text-right italic min-w-0 break-words'>{customerForm.phone}</span>
                            </>
                        }
                        { customerForm.email !== '' &&
                            <>
                                <span className='text-white/50 min-w-0 break-words'>E-mail address</span>
                                <span className='text-right italic min-w-0 break-words'>{customerForm.email}</span>
                            </>
                        }
                    </div>
                    <div className='shrink-0 w-full sm:w-fit mx-auto px-2 sm:px-0'>
                        <button id='submit' type='submit' className={`button-add w-full sm:w-auto ${!isSubmittable && 'button-disabled'} !px-6 !rounded-md`}>
                            <span className='flex justify-center gap-3 items-center'>Post order<Send /></span>
                        </button>
                    </div>
                </div>
            </form>

            { showAddressForm && <AddressForm setOpen={setShowAddressForm} setAddresses={setAddresses} /> }
            { orderDetail && orderDetail }
        </div>
    )
}
