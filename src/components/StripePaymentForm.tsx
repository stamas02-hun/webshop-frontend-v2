import { type FormEvent, type ReactElement, useEffect, useRef, useState } from 'react'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import { loadStripe } from '@stripe/stripe-js'
import type { Appearance } from '@stripe/stripe-js'
import { CreditCard, RefreshCw } from 'lucide-react'
import LoadingSpinner from './LoadingSpinner.tsx'
import PaymentService from '../services/paymentService.ts'
import type { OrderPaymentStatusDTO, OrderState } from '../types/types.ts'

const stripeKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY?.trim()
const stripePromise = stripeKey ? loadStripe(stripeKey) : null
const POLL_INTERVAL_MS = 2_000
const MAX_POLL_ATTEMPTS = 15

const appearance: Appearance = {
    theme: 'night',
    variables: {
        colorPrimary: '#17abd1',
        colorBackground: '#101010',
        colorText: '#ffffff',
        colorDanger: '#dc3545',
        borderRadius: '6px',
        fontFamily: 'Inter, sans-serif'
    }
}

type PaymentOutcome = 'success' | 'failed' | 'cancelled' | 'expired' | 'shipped' | 'pending'

const getOutcome = ({ orderState, paymentStatus }: OrderPaymentStatusDTO): PaymentOutcome => {
    if (orderState === 'SHIPPED') return 'shipped'
    if (orderState === 'CANCELLED') return 'cancelled'
    if (orderState === 'EXPIRED') return 'expired'
    if (orderState === 'PAID' || paymentStatus === 'SUCCESSFUL') return 'success'
    if (paymentStatus === 'FAILED') return 'failed'
    return 'pending'
}

const delay = (milliseconds: number, signal: AbortSignal) => new Promise<void>((resolve, reject) => {
    const timeout = window.setTimeout(resolve, milliseconds)
    signal.addEventListener('abort', () => {
        window.clearTimeout(timeout)
        reject(new DOMException('Payment status polling stopped', 'AbortError'))
    }, { once: true })
})

function StripeConfirmationForm({ orderId, onPaid, onTerminalState }: {
    orderId: number
    onPaid: () => void
    onTerminalState: (state: Extract<OrderState, 'CANCELLED' | 'EXPIRED' | 'SHIPPED'>) => void
}): ReactElement {
    const stripe = useStripe()
    const elements = useElements()
    const pollController = useRef<AbortController | null>(null)
    const mounted = useRef(true)
    const [complete, setComplete] = useState(false)
    const [confirming, setConfirming] = useState(false)
    const [checkingStatus, setCheckingStatus] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [messageType, setMessageType] = useState<'error' | 'info'>('info')

    useEffect(() => () => {
        mounted.current = false
        pollController.current?.abort()
    }, [])

    const handleOutcome = (status: OrderPaymentStatusDTO): boolean => {
        const outcome = getOutcome(status)

        if (outcome === 'success') {
            onPaid()
            return true
        }
        if (outcome === 'failed') {
            setMessageType('error')
            setMessage('Payment failed. Check your payment details and try again.')
            return true
        }
        if (outcome === 'cancelled' || outcome === 'expired' || outcome === 'shipped') {
            setMessageType('error')
            setMessage(`This order has been ${outcome}. A new payment can no longer be started.`)
            onTerminalState(outcome.toUpperCase() as Extract<OrderState, 'CANCELLED' | 'EXPIRED' | 'SHIPPED'>)
            return true
        }
        return false
    }

    const pollPaymentStatus = async () => {
        pollController.current?.abort()
        const controller = new AbortController()
        pollController.current = controller
        setCheckingStatus(true)
        setMessageType('info')
        setMessage('Payment submitted. Waiting for confirmation from the store...')

        try {
            for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
                const status = await PaymentService.fetchStatus(orderId, controller.signal)
                if (handleOutcome(status)) return
                if (attempt < MAX_POLL_ATTEMPTS - 1) await delay(POLL_INTERVAL_MS, controller.signal)
            }

            setMessageType('info')
            setMessage('Confirmation is taking longer than expected. You can check the status again safely; your payment will not be submitted twice.')
        } catch (error) {
            if ((error as Error).name !== 'AbortError') {
                setMessageType('error')
                setMessage((error as Error).message || 'Could not verify the payment status. Please try again.')
            }
        } finally {
            if (pollController.current === controller) {
                pollController.current = null
                setCheckingStatus(false)
            }
        }
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!stripe || !elements || confirming || checkingStatus) return
        if (!complete) {
            setMessageType('error')
            setMessage('Complete the payment details before continuing.')
            return
        }

        setConfirming(true)
        setMessage(null)

        try {
            const result = await stripe.confirmPayment({
                elements,
                redirect: 'if_required'
            })

            if (!mounted.current) return

            if (result.error) {
                setMessageType('error')
                setMessage(result.error.message || 'Stripe could not confirm the payment. Please try again.')
                return
            }

            await pollPaymentStatus()
        } catch (error) {
            setMessageType('error')
            setMessage((error as Error).message || 'Unexpected error while confirming payment.')
        } finally {
            setConfirming(false)
        }
    }

    const busy = confirming || checkingStatus

    return (
        <form className='mt-5 w-full max-w-[600px] mx-auto' onSubmit={handleSubmit}>
            <PaymentElement
                onChange={(event) => {
                    setComplete(event.complete)
                    if (!busy) setMessage(null)
                }}
                options={{ layout: 'tabs' }}
            />

            { message && (
                <p role={messageType === 'error' ? 'alert' : 'status'} className={`mt-3 text-sm text-center ${messageType === 'error' ? 'text-primary-red' : 'text-white/60'}`}>
                    {message}
                </p>
            )}

            <div className='flex gap-3'>
                <button disabled={!stripe || !elements || !complete || busy} type='submit' className={`button-add !px-6 ${(!stripe || !elements || !complete || busy) && 'button-disabled'}`}>
                    <span className='flex gap-2 items-center justify-center'>
                        { busy ? <><LoadingSpinner /> {confirming ? 'Confirming...' : 'Verifying...'}</> : <>Pay securely <CreditCard /></> }
                    </span>
                </button>
                { message && !busy && messageType === 'info' && (
                    <button type='button' onClick={pollPaymentStatus} className='button-add !w-fit !px-5' aria-label='Check payment status again'>
                        <span><RefreshCw /></span>
                    </button>
                )}
            </div>
        </form>
    )
}

export default function StripePaymentForm({ orderId, onPaid, onTerminalState }: {
    orderId: number
    onPaid: () => void
    onTerminalState: (state: Extract<OrderState, 'CANCELLED' | 'EXPIRED' | 'SHIPPED'>) => void
}): ReactElement {
    const [clientSecret, setClientSecret] = useState<string | null>(null)
    const [initializing, setInitializing] = useState(true)
    const [initializationError, setInitializationError] = useState<string | null>(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        const controller = new AbortController()

        const initialize = async () => {
            try {
                const status = await PaymentService.fetchStatus(orderId, controller.signal)
                if (controller.signal.aborted) return

                const outcome = getOutcome(status)
                if (outcome === 'success') {
                    onPaid()
                    return
                }
                if (outcome === 'cancelled' || outcome === 'expired' || outcome === 'shipped') {
                    onTerminalState(outcome.toUpperCase() as Extract<OrderState, 'CANCELLED' | 'EXPIRED' | 'SHIPPED'>)
                    return
                }

                const intent = await PaymentService.createOrRetrieveIntent(orderId, controller.signal)
                if (!controller.signal.aborted) setClientSecret(intent.clientSecret)
            } catch (error) {
                if ((error as Error).name !== 'AbortError' && !controller.signal.aborted) {
                    setInitializationError((error as Error).message || 'Could not initialize Stripe. Please try again.')
                }
            } finally {
                if (!controller.signal.aborted) setInitializing(false)
            }
        }

        void initialize()
        return () => controller.abort()
    }, [attempt, onPaid, onTerminalState, orderId])

    if (!stripeKey || !stripePromise) {
        return <p role='alert' className='mt-4 text-center text-primary-red'>Stripe is not configured. Set VITE_STRIPE_PUBLISHABLE_KEY to the publishable key for this frontend.</p>
    }

    if (initializing) {
        return <div className='flex flex-col items-center gap-2 mt-5 text-white/60'><LoadingSpinner /><span>Preparing secure payment...</span></div>
    }

    if (initializationError || !clientSecret) {
        return (
            <div className='flex flex-col items-center mt-4'>
                <p role='alert' className='text-center text-primary-red'>{initializationError || 'Payment is unavailable for this order.'}</p>
                <button type='button' onClick={() => {
                    setInitializing(true)
                    setInitializationError(null)
                    setClientSecret(null)
                    setAttempt(value => value + 1)
                }} className='button-add !w-fit !px-6'>
                    <span className='flex gap-2 items-center'>Try again <RefreshCw /></span>
                </button>
            </div>
        )
    }

    return (
        <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
            <StripeConfirmationForm orderId={orderId} onPaid={onPaid} onTerminalState={onTerminalState} />
        </Elements>
    )
}
