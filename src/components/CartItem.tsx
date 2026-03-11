import React from 'react';
import type { CartItem as CartItemType } from '../types';

export interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (productId: string | number, quantity: number) => void;
  onRemove: (productId: string | number) => void;
}

const CartItem: React.FC<CartItemProps> = ({ item, onUpdateQuantity, onRemove }) => {
  const currency = item.currency ?? '$';

  const handleQuantityChange = (delta: number) => {
    const newQuantity = Math.max(1, Math.min(99, item.quantity + delta));
    onUpdateQuantity(item.id, newQuantity);
  };

  return (
    <article
      className="flex gap-4 p-4 bg-white rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300"
      aria-label={`${item.title}, quantity ${item.quantity}, price ${currency}${(item.price * item.quantity).toFixed(2)}`}
    >
      <div className="flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 truncate">{item.title}</h3>
        <p className="text-sm text-gray-500 mt-0.5">{currency}{item.price.toFixed(2)} each</p>

        <div className="flex items-center gap-2 mt-2">
          <div className="flex items-center border border-gray-200 rounded-lg">
            <button
              onClick={() => handleQuantityChange(-1)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuantityChange(-1)}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-l-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
              aria-label={`Decrease quantity of ${item.title}`}
            >
              <span className="sr-only">Decrease</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
              </svg>
            </button>
            <span className="w-10 text-center font-medium" aria-live="polite">
              {item.quantity}
            </span>
            <button
              onClick={() => handleQuantityChange(1)}
              onKeyDown={(e) => e.key === 'Enter' && handleQuantityChange(1)}
              className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded-r-lg transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
              aria-label={`Increase quantity of ${item.title}`}
            >
              <span className="sr-only">Increase</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          <button
            onClick={() => onRemove(item.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500"
            aria-label={`Remove ${item.title} from cart`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      <div className="flex-shrink-0 text-right">
        <p className="font-bold text-gray-900">{currency}{(item.price * item.quantity).toFixed(2)}</p>
      </div>
    </article>
  );
};

export default CartItem;
