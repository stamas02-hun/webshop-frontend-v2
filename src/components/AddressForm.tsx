import { type Dispatch, type SubmitEvent, type ReactElement, type SetStateAction, useState } from 'react'
import { motion } from 'framer-motion'
import { HousePlus } from 'lucide-react'
import { toast } from 'react-hot-toast'
import AuthService from '../services/authService.ts'
import type { Address } from '../types/types.ts'
import LoadingSpinner from './LoadingSpinner.tsx'

function InputField({ label, fieldKey, field, setField, placeholder, errors, type, className }: { label: string; fieldKey: string, field: string, setField: Dispatch<SetStateAction<string>>, placeholder: string, errors: string[], type?: string, className?: string }): ReactElement {
    return (
        <div className={`flex flex-col gap-1 ${className}`}>
            <label htmlFor={fieldKey}>{label}</label>
            <input className={`profile-settings-form-input !rounded-md ${errors.includes(fieldKey) ? '!border-primary-red' : ''}`} id={fieldKey} type={type ?? 'text'} value={field} onChange={(e) => setField(e.target.value)} placeholder={placeholder} />
        </div>
    )
}

export default function AddressForm({ setOpen, setAddresses }: { setOpen: Dispatch<SetStateAction<boolean>>, setAddresses: Dispatch<SetStateAction<Address[]>> }): ReactElement {
    const [county, setCounty] = useState<string>('')
    const [zip, setZip] = useState<string>('')
    const [city, setCity] = useState<string>('')
    const [street, setStreet] = useState<string>('')
    const [houseNumber, setHouseNumber] = useState<string>('')
    const [additionalInfo, setAdditionalInfo] = useState<string>('')
    const [errors, setErrors] = useState<string[]>([])
    const [loading, setLoading] = useState<boolean>(false)

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (loading) return

        setLoading(true)

        const fields: Map<string, string> = new Map([
            ['county', county],
            ['zip', zip],
            ['city', city],
            ['street', street],
            ['houseNumber', houseNumber]
        ])
        const newErrors: string[] = []

        for (const key of fields.keys()) {
            if (fields.get(key)?.length === 0) {
                newErrors.push(key)
                toast.error(`Missing ${key === 'houseNumber' ? 'house number' : key}`)
            }
        }

        if (newErrors.length === 0) {
            try {
                const newAddresses: Address[] = await AuthService.saveAddress({
                    county: county,
                    postalCode: zip,
                    city: city,
                    street: street,
                    houseNumber: houseNumber,
                    additionalInfo: additionalInfo
                })

                setAddresses(newAddresses)
                setOpen(false)
            } catch (error) {
                toast.error((error as Error).message)
            }
        }

        setErrors(newErrors)
        setLoading(false)
    }

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ease: 'easeInOut' }}
            onClick={() => setOpen(false)}
            className='fixed inset-0 z-[150] flex items-center justify-center bg-black/30 p-4 backdrop-blur-md'
        >
            <motion.form
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ ease: 'easeInOut' }}
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSubmit}
                className='flex flex-col items-center min-h-[200px] w-full max-w-[500px] rounded-2xl bg-gray-secondary border border-primary-cyan p-6 text-gray-200 shadow-2xl'
            >
                <div className='my-4 flex flex-col items-center justify-center'>
                    <HousePlus size={35} />
                    <h2 className='text-2xl'>Save new address</h2>
                </div>

                <div className='grid grid-cols-2 gap-2'>
                    <InputField label={'County'} fieldKey='county' field={county} setField={setCounty} placeholder={'Manhattan'} errors={errors} />
                    <InputField label={'ZIP code'} fieldKey='zip' field={zip} setField={setZip} placeholder={'NY 10036'} errors={errors} />
                    <InputField label={'City'} fieldKey='city' field={city} setField={setCity} placeholder={'New York'} errors={errors} />
                    <InputField label={'Street'} fieldKey='street' field={street} setField={setStreet} placeholder={'Times Square'} errors={errors} />
                    <InputField label={'House number'} fieldKey='houseNumber' field={houseNumber} setField={setHouseNumber} placeholder={'1/A'} errors={errors} />
                    <div className='col-span-2 flex flex-col gap-1'>
                        <label htmlFor='additionalInfo'>Additional information</label>
                        <textarea
                            id='additionalInfo'
                            className='profile-settings-form-input h-[4.75rem] resize-none overflow-y-auto !rounded-md text-left'
                            value={additionalInfo}
                            onChange={(e) => setAdditionalInfo(e.target.value)}
                            placeholder={`The doorbell doesn't work..`}
                        />
                    </div>
                    <div className='col-span-2 flex items-center justify-center'>
                        <button type='submit' className={`button-add !w-fit !px-8 !rounded-md ${loading && 'button-disabled'}`}>{ loading ? <div className='h-7'><LoadingSpinner /></div> : <span>Save address</span> }</button>
                    </div>
                </div>
            </motion.form>
        </motion.div>
    )
}
