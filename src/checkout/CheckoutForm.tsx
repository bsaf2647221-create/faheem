import { useState, type FormEvent } from 'react';
import type { PaymentMethod } from '../types';

export interface CheckoutFormValues {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  postalCode: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
}

interface CheckoutFormProps {
  disabled: boolean;
  isSubmitting: boolean;
  onSubmit: (values: CheckoutFormValues) => Promise<void>;
}

export function CheckoutForm({ disabled, isSubmitting, onSubmit }: CheckoutFormProps) {
  const [values, setValues] = useState<CheckoutFormValues>({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    deliveryAddress: '',
    city: 'Karachi',
    postalCode: '',
    deliveryNotes: '',
    paymentMethod: 'cod',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof CheckoutFormValues, string>>>({});

  function updateField<K extends keyof CheckoutFormValues>(key: K, val: CheckoutFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function validate(): boolean {
    const next: Partial<Record<keyof CheckoutFormValues, string>> = {};
    if (values.customerName.trim().length < 2) next.customerName = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.customerEmail.trim())) {
      next.customerEmail = 'Please enter a valid email address.';
    }
    if (values.customerPhone.replace(/\D/g, '').length < 10) {
      next.customerPhone = 'Please enter a valid phone number (at least 10 digits).';
    }
    if (values.deliveryAddress.trim().length < 8) {
      next.deliveryAddress = 'Please enter your complete delivery address.';
    }
    if (!values.city.trim()) {
      next.city = 'Please enter your city.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (disabled || isSubmitting) return;
    if (!validate()) return;
    await onSubmit(values);
  }

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-[#EBD8C3] bg-[#FFF5E9]/40 px-4 py-3 text-sm text-[#54352F] placeholder:text-[#7C5B54]/60 transition-colors focus:border-[#54352F] focus:bg-white focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-3xl bg-white p-6 shadow-sm shadow-[#54352F]/6 sm:p-8" noValidate>
      <div>
        <h2 className="font-display text-2xl font-semibold text-[#54352F]">Delivery Details</h2>
        <p className="mt-1 text-sm text-[#7C5B54]">We pack every order chilled in insulated bags.</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="customerName" className="block text-sm font-medium text-[#54352F]">
            Full Name *
          </label>
          <input
            id="customerName"
            type="text"
            value={values.customerName}
            onChange={(e) => updateField('customerName', e.target.value)}
            placeholder="e.g., Ayesha Khan"
            className={inputClass}
          />
          {errors.customerName ? <p className="mt-1 text-xs text-[#DC2626]">{errors.customerName}</p> : null}
        </div>

        <div>
          <label htmlFor="customerEmail" className="block text-sm font-medium text-[#54352F]">
            Email Address *
          </label>
          <input
            id="customerEmail"
            type="email"
            value={values.customerEmail}
            onChange={(e) => updateField('customerEmail', e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
          {errors.customerEmail ? <p className="mt-1 text-xs text-[#DC2626]">{errors.customerEmail}</p> : null}
        </div>

        <div>
          <label htmlFor="customerPhone" className="block text-sm font-medium text-[#54352F]">
            Phone Number *
          </label>
          <input
            id="customerPhone"
            type="tel"
            value={values.customerPhone}
            onChange={(e) => updateField('customerPhone', e.target.value)}
            placeholder="+92 300 1234567"
            className={inputClass}
          />
          {errors.customerPhone ? <p className="mt-1 text-xs text-[#DC2626]">{errors.customerPhone}</p> : null}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="deliveryAddress" className="block text-sm font-medium text-[#54352F]">
            Street Address *
          </label>
          <textarea
            id="deliveryAddress"
            rows={2}
            value={values.deliveryAddress}
            onChange={(e) => updateField('deliveryAddress', e.target.value)}
            placeholder="House/Apartment number, street, block, nearby landmark"
            className={inputClass}
          />
          {errors.deliveryAddress ? <p className="mt-1 text-xs text-[#DC2626]">{errors.deliveryAddress}</p> : null}
        </div>

        <div>
          <label htmlFor="city" className="block text-sm font-medium text-[#54352F]">
            City *
          </label>
          <input
            id="city"
            type="text"
            value={values.city}
            onChange={(e) => updateField('city', e.target.value)}
            className={inputClass}
          />
          {errors.city ? <p className="mt-1 text-xs text-[#DC2626]">{errors.city}</p> : null}
        </div>

        <div>
          <label htmlFor="postalCode" className="block text-sm font-medium text-[#54352F]">
            Postal Code (optional)
          </label>
          <input
            id="postalCode"
            type="text"
            value={values.postalCode}
            onChange={(e) => updateField('postalCode', e.target.value)}
            placeholder="75600"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="deliveryNotes" className="block text-sm font-medium text-[#54352F]">
            Delivery Instructions (optional)
          </label>
          <input
            id="deliveryNotes"
            type="text"
            value={values.deliveryNotes}
            onChange={(e) => updateField('deliveryNotes', e.target.value)}
            placeholder="Ring bell twice, leave with reception, extra spoons, etc."
            className={inputClass}
          />
        </div>
      </div>

      <fieldset className="border-t border-[#EBD8C3] pt-5">
        <legend className="text-sm font-semibold text-[#54352F]">Payment Method</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${
              values.paymentMethod === 'cod'
                ? 'border-[#54352F] bg-[#FFF5E9]'
                : 'border-[#EBD8C3] bg-white hover:bg-[#FFF5E9]/40'
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value="cod"
              checked={values.paymentMethod === 'cod'}
              onChange={() => updateField('paymentMethod', 'cod')}
              className="accent-[#54352F]"
            />
            <div>
              <p className="text-sm font-semibold text-[#54352F]">Cash on Delivery</p>
              <p className="text-xs text-[#7C5B54]">Pay in cash when your ice cream arrives</p>
            </div>
          </label>

          <label
            className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition-colors ${
              values.paymentMethod === 'card'
                ? 'border-[#54352F] bg-[#FFF5E9]'
                : 'border-[#EBD8C3] bg-white hover:bg-[#FFF5E9]/40'
            }`}
          >
            <input
              type="radio"
              name="paymentMethod"
              value="card"
              checked={values.paymentMethod === 'card'}
              onChange={() => updateField('paymentMethod', 'card')}
              className="accent-[#54352F]"
            />
            <div>
              <p className="text-sm font-semibold text-[#54352F]">Card on Delivery</p>
              <p className="text-xs text-[#7C5B54]">Swipe or tap with our rider upon arrival</p>
            </div>
          </label>
        </div>
      </fieldset>

      <button
        type="submit"
        disabled={disabled || isSubmitting}
        className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#54352F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#3F2622] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {isSubmitting ? 'Placing your order…' : 'Place Order'}
      </button>
    </form>
  );
}
