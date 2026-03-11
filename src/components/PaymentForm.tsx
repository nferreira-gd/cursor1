import React, { useState } from 'react';
import type { PaymentMethod, PaymentDetails } from '../types';

export interface PaymentFormProps {
  onSubmit: (details: PaymentDetails) => void;
  onCancel: () => void;
  isLoading?: boolean;
  error?: string;
}

const PAYMENT_METHODS: { id: PaymentMethod; label: string; icon: string }[] = [
  { id: 'credit_card', label: 'Credit Card', icon: '💳' },
  { id: 'debit_card', label: 'Debit Card', icon: '🏦' },
  { id: 'paypal', label: 'PayPal', icon: '🅿️' },
  { id: 'bank_transfer', label: 'Bank Transfer', icon: '🏛️' },
];

const PaymentForm: React.FC<PaymentFormProps> = ({
  onSubmit,
  onCancel,
  isLoading = false,
  error = '',
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('credit_card');
  const [formData, setFormData] = useState({
    customerEmail: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardHolderName: '',
    paypalEmail: '',
    bankAccount: '',
  });
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.customerEmail || !formData.customerEmail.match(emailRegex)) {
      errors.customerEmail = 'Valid email is required for order confirmation';
    }

    if (selectedMethod === 'credit_card' || selectedMethod === 'debit_card') {
      const cardRegex = /^\d{4}\s?\d{4}\s?\d{4}\s?\d{4}$/;
      if (!formData.cardNumber || !formData.cardNumber.replace(/\s/g, '').match(cardRegex)) {
        errors.cardNumber = 'Card number must be 16 digits';
      }
      if (!formData.expiryDate || !formData.expiryDate.match(/^(0[1-9]|1[0-2])\/\d{2}$/)) {
        errors.expiryDate = 'Use MM/YY format';
      }
      if (!formData.cvv || !formData.cvv.match(/^\d{3,4}$/)) {
        errors.cvv = 'CVV must be 3-4 digits';
      }
      const cardHolderNameRegex = /^[a-zA-Z\s']+$/;
      if (!formData.cardHolderName.trim()) {
        errors.cardHolderName = 'Card holder name is required';
      } else if (!cardHolderNameRegex.test(formData.cardHolderName)) {
        errors.cardHolderName = 'Only letters, spaces, and apostrophes (\') are allowed';
      }
    } else if (selectedMethod === 'paypal') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!formData.paypalEmail || !formData.paypalEmail.match(emailRegex)) {
        errors.paypalEmail = 'Valid email is required';
      }
    } else if (selectedMethod === 'bank_transfer') {
      if (!formData.bankAccount.trim() || formData.bankAccount.length < 8) {
        errors.bankAccount = 'Valid account number is required';

      }
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm() || isLoading) return;

    const details: PaymentDetails = {
      method: selectedMethod,
      customerEmail: formData.customerEmail,
      cardNumber: formData.cardNumber || undefined,
      expiryDate: formData.expiryDate || undefined,
      cvv: formData.cvv || undefined,
      cardHolderName: formData.cardHolderName || undefined,
      paypalEmail: formData.paypalEmail || undefined,
      bankAccount: formData.bankAccount || undefined,
    };
    onSubmit(details);
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ').trim();
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 2) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const formatCardHolderName = (value: string) => {
    return value.replace(/[^a-zA-Z\s']/g, '');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" aria-label="Payment form">
      <h3 className="text-xl font-bold text-gray-900">Payment Method</h3>

      {/* Payment Method Selection */}
      <fieldset aria-describedby="payment-method-description">
        <legend className="sr-only">Select payment method</legend>
        <div id="payment-method-description" className="sr-only">
          Choose your preferred payment method
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {PAYMENT_METHODS.map((method) => (
            <label
              key={method.id}
              className={`
                flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer transition-all duration-300
                hover:border-emerald-200 hover:shadow-md
                ${selectedMethod === method.id
                  ? 'border-emerald-500 bg-emerald-50 shadow-md'
                  : 'border-gray-200 bg-white'
                }
              `}
            >
              <input
                type="radio"
                name="paymentMethod"
                value={method.id}
                checked={selectedMethod === method.id}
                onChange={() => setSelectedMethod(method.id)}
                className="sr-only"
                aria-label={`Select ${method.label}`}
              />
              <span className="text-2xl mb-2">{method.icon}</span>
              <span className="text-sm font-medium text-gray-700">{method.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Order Confirmation Email */}
      <div>
        <label htmlFor="customerEmail" className="block text-sm font-medium text-gray-700 mb-1">
          Email for order confirmation
        </label>
        <input
          id="customerEmail"
          type="email"
          value={formData.customerEmail}
          onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
          placeholder="your@email.com"
          required
          className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
            validationErrors.customerEmail ? 'border-red-500' : 'border-gray-300'
          }`}
          aria-invalid={!!validationErrors.customerEmail}
          aria-describedby={validationErrors.customerEmail ? 'customerEmail-error' : undefined}
        />
        {validationErrors.customerEmail && (
          <p id="customerEmail-error" className="mt-1 text-sm text-red-600" role="alert">
            {validationErrors.customerEmail}
          </p>
        )}
      </div>

      {/* Payment Details */}
      <div className="space-y-4">
        {(selectedMethod === 'credit_card' || selectedMethod === 'debit_card') && (
          <>
            <div>
              <label htmlFor="cardHolderName" className="block text-sm font-medium text-gray-700 mb-1">
                Card Holder Name
              </label>
              <input
                id="cardHolderName"
                type="text"
                value={formData.cardHolderName}
                onChange={(e) => setFormData({ ...formData, cardHolderName: formatCardHolderName(e.target.value) })}
                placeholder="John Doe or O'Brien"
                className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                  validationErrors.cardHolderName ? 'border-red-500' : 'border-gray-300'
                }`}
                aria-invalid={!!validationErrors.cardHolderName}
                aria-describedby={validationErrors.cardHolderName ? 'cardHolderName-error' : undefined}
              />
              {validationErrors.cardHolderName && (
                <p id="cardHolderName-error" className="mt-1 text-sm text-red-600" role="alert">
                  {validationErrors.cardHolderName}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 mb-1">
                Card Number
              </label>
              <input
                id="cardNumber"
                type="text"
                value={formData.cardNumber}
                onChange={(e) => setFormData({ ...formData, cardNumber: formatCardNumber(e.target.value) })}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                  validationErrors.cardNumber ? 'border-red-500' : 'border-gray-300'
                }`}
                aria-invalid={!!validationErrors.cardNumber}
                aria-describedby={validationErrors.cardNumber ? 'cardNumber-error' : undefined}
              />
              {validationErrors.cardNumber && (
                <p id="cardNumber-error" className="mt-1 text-sm text-red-600" role="alert">
                  {validationErrors.cardNumber}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Expiry Date
                </label>
                <input
                  id="expiryDate"
                  type="text"
                  value={formData.expiryDate}
                  onChange={(e) => setFormData({ ...formData, expiryDate: formatExpiry(e.target.value) })}
                  placeholder="MM/YY"
                  maxLength={5}
                  className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                    validationErrors.expiryDate ? 'border-red-500' : 'border-gray-300'
                  }`}
                  aria-invalid={!!validationErrors.expiryDate}
                  aria-describedby={validationErrors.expiryDate ? 'expiryDate-error' : undefined}
                />
                {validationErrors.expiryDate && (
                  <p id="expiryDate-error" className="mt-1 text-sm text-red-600" role="alert">
                    {validationErrors.expiryDate}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 mb-1">
                  CVV
                </label>
                <input
                  id="cvv"
                  type="password"
                  value={formData.cvv}
                  onChange={(e) => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  placeholder="123"
                  maxLength={4}
                  className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                    validationErrors.cvv ? 'border-red-500' : 'border-gray-300'
                  }`}
                  aria-invalid={!!validationErrors.cvv}
                  aria-describedby={validationErrors.cvv ? 'cvv-error' : undefined}
                />
                {validationErrors.cvv && (
                  <p id="cvv-error" className="mt-1 text-sm text-red-600" role="alert">
                    {validationErrors.cvv}
                  </p>
                )}
              </div>
            </div>
          </>
        )}

        {selectedMethod === 'paypal' && (
          <div>
            <label htmlFor="paypalEmail" className="block text-sm font-medium text-gray-700 mb-1">
              PayPal Email
            </label>
            <input
              id="paypalEmail"
              type="email"
              value={formData.paypalEmail}
              onChange={(e) => setFormData({ ...formData, paypalEmail: e.target.value })}
              placeholder="you@example.com"
              className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                validationErrors.paypalEmail ? 'border-red-500' : 'border-gray-300'
              }`}
              aria-invalid={!!validationErrors.paypalEmail}
              aria-describedby={validationErrors.paypalEmail ? 'paypalEmail-error' : undefined}
            />
            {validationErrors.paypalEmail && (
              <p id="paypalEmail-error" className="mt-1 text-sm text-red-600" role="alert">
                {validationErrors.paypalEmail}
              </p>
            )}
          </div>
        )}

        {selectedMethod === 'bank_transfer' && (
          <div>
            <label htmlFor="bankAccount" className="block text-sm font-medium text-gray-700 mb-1">
              Bank Account Number
            </label>
            <input
              id="bankAccount"
              type="text"
              value={formData.bankAccount}
              onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
              placeholder="Enter account number"
              className={`w-full px-4 py-3 rounded-lg border focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                validationErrors.bankAccount ? 'border-red-500' : 'border-gray-300'
              }`}
              aria-invalid={!!validationErrors.bankAccount}
              aria-describedby={validationErrors.bankAccount ? 'bankAccount-error' : undefined}
            />
            {validationErrors.bankAccount && (
              <p id="bankAccount-error" className="mt-1 text-sm text-red-600" role="alert">
                {validationErrors.bankAccount}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Error Display */}
      {(error || Object.keys(validationErrors).length > 0) && (
        <div
          className="p-4 rounded-lg bg-red-50 border border-red-200"
          role="alert"
          aria-live="assertive"
        >
          <p className="text-sm text-red-700 font-medium">
            {error || 'Please fix the errors above before submitting.'}
          </p>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex gap-4 pt-4">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 px-6 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          aria-label="Cancel payment"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="flex-1 py-3 px-6 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={isLoading ? 'Sending order' : 'Send order by email'}
          aria-busy={isLoading}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" aria-hidden="true" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Processing...
            </span>
          ) : (
            'Send Order by Email'
          )}
        </button>
      </div>
    </form>
  );
};

export default PaymentForm;
