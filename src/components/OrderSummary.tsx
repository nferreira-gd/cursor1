import React, { useCallback } from 'react';
import type { OrderSummary as OrderSummaryType, CartItem } from '../types';

export interface OrderSummaryProps {
  summary: OrderSummaryType;
  items?: CartItem[];
  currency?: string;
  onPlaceOrder?: () => void;
  isProcessing?: boolean;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  summary,
  items = [],
  currency = '$',
  onPlaceOrder,
  isProcessing = false,
}) => {
  const handlePrintOrder = useCallback(() => {
    const escapeHtml = (str: string) =>
      str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const itemsHtml = items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(item.title)}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${currency}${(item.price * item.quantity).toFixed(2)}</td>
          </tr>`
      )
      .join('');

    const printContent = `<!DOCTYPE html><html><head><title>Order Summary - ShopEase</title><style>body{font-family:Arial,sans-serif;padding:24px;max-width:600px;margin:0 auto}h1{color:#059669;margin-bottom:8px}.meta{color:#6b7280;margin-bottom:24px}table{width:100%;border-collapse:collapse;margin:16px 0}th{text-align:left;padding:8px;border-bottom:2px solid #059669}.totals{margin-top:24px;padding-top:16px;border-top:2px solid #e5e7eb}.total-row{font-size:1.25em;font-weight:bold}</style></head><body><h1>Order Summary</h1><p class="meta">Date: ${new Date().toLocaleString()}</p><table><thead><tr><th>Item</th><th style="text-align:center">Qty</th><th style="text-align:right">Price</th></tr></thead><tbody>${itemsHtml}</tbody></table><div class="totals"><p>Subtotal: ${currency}${summary.subtotal.toFixed(2)}</p><p>Shipping: ${currency}${summary.shipping.toFixed(2)}</p><p>Tax: ${currency}${summary.tax.toFixed(2)}</p>${summary.discount > 0 ? `<p>Discount: -${currency}${summary.discount.toFixed(2)}</p>` : ''}<p class="total-row">Total: ${currency}${summary.total.toFixed(2)}</p></div><p style="margin-top:32px;color:#6b7280;font-size:0.875em">ShopEase</p></body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:absolute;width:0;height:0;border:0;';
    document.body.appendChild(iframe);
    const iframeWin = iframe.contentWindow;
    if (iframeWin) {
      iframeWin.document.write(printContent);
      iframeWin.document.close();
      iframeWin.focus();
      setTimeout(() => {
        iframeWin.print();
        setTimeout(() => {
          if (iframe.parentNode) document.body.removeChild(iframe);
        }, 500);
      }, 250);
    }
  }, [items, summary, currency]);

  return (
    <aside
      className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 sticky top-24"
      aria-labelledby="order-summary-heading"
    >
      <h2 id="order-summary-heading" className="text-xl font-bold text-gray-900 mb-6">
        Order Summary
      </h2>

      <dl className="space-y-3">
        <div className="flex justify-between text-gray-600">
          <dt>Subtotal ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})</dt>
          <dd>{currency}{summary.subtotal.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between text-gray-600">
          <dt>Shipping</dt>
          <dd>{currency}{summary.shipping.toFixed(2)}</dd>
        </div>
        <div className="flex justify-between text-gray-600">
          <dt>Tax (10%)</dt>
          <dd>{currency}{summary.tax.toFixed(2)}</dd>
        </div>
        {summary.discount > 0 && (
          <div className="flex justify-between text-emerald-600">
            <dt>Discount</dt>
            <dd>-{currency}{summary.discount.toFixed(2)}</dd>
          </div>
        )}
      </dl>

      <div className="mt-6 pt-4 border-t-2 border-gray-200">
        <div className="flex justify-between items-center">
          <dt className="text-lg font-bold text-gray-900">Total</dt>
          <dd className="text-2xl font-bold text-emerald-600">
            {currency}{summary.total.toFixed(2)}
          </dd>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {items.length > 0 && (
          <button
            type="button"
            onClick={handlePrintOrder}
            className="w-full py-3 px-6 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 flex items-center justify-center gap-2"
            aria-label="Print order"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12H5a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2z" />
            </svg>
            Print Order
          </button>
        )}
        {onPlaceOrder && (
          <button
            onClick={onPlaceOrder}
            disabled={isProcessing}
            className="w-full py-4 px-6 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            aria-label={isProcessing ? 'Processing order' : 'Place order'}
            aria-busy={isProcessing}
          >
            {isProcessing ? 'Processing...' : 'Place Order'}
          </button>
        )}
      </div>
    </aside>
  );
};

export default OrderSummary;
