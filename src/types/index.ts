export interface Product {
  id: string | number;
  image: string;
  title: string;
  description: string;
  price: number;
  rating: number;
  category: string;
  currency?: string;
  maxRating?: number;
}

export interface CartItem extends Product {
  quantity: number;
}

export type PaymentMethod = 'credit_card' | 'debit_card' | 'paypal' | 'bank_transfer';

export interface PaymentDetails {
  method: PaymentMethod;
  customerEmail: string;
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
  cardHolderName?: string;
  paypalEmail?: string;
  bankAccount?: string;
}

export interface OrderConfirmation {
  items: CartItem[];
  summary: OrderSummary;
  email: string;
}

export interface OrderSummary {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  itemCount: number;
}
