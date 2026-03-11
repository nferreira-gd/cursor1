import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductFilters from './components/ProductFilters';
import Pagination from './components/Pagination';
import CartSection from './components/CartSection';
import PaymentForm from './components/PaymentForm';
import OrderSummary from './components/OrderSummary';
import type { Product, CartItem, OrderSummary as OrderSummaryType, PaymentDetails, OrderConfirmation } from './types';
import type { MenuItem, UserProfile } from './components/Navbar';
import type { SortOption } from './components/ProductFilters';

type View = 'shop' | 'cart' | 'checkout' | 'success' | 'categories';

const PATH_TO_VIEW: Record<string, View> = {
  '/': 'shop',
  '/shop': 'shop',
  '/cart': 'cart',
  '/categories': 'categories',
};

const VIEW_TO_PATH: Record<View, string> = {
  shop: '/',
  cart: '/cart',
  checkout: '/checkout',
  success: '/success',
  categories: '/categories',
};

const SAMPLE_PRODUCTS: Product[] = [
  {
    id: 1,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop',
    title: 'Premium Wireless Headphones',
    description: 'High-quality wireless headphones with active noise cancellation, 30-hour battery life, and premium sound quality for an immersive audio experience.',
    price: 199.99,
    rating: 4.5,
    category: 'Electronics',
  },
  {
    id: 2,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&h=500&fit=crop',
    title: 'Classic Analog Watch',
    description: 'Elegant timepiece with leather strap, sapphire crystal, and water resistance. Perfect for both casual and formal occasions.',
    price: 299.99,
    rating: 4.8,
    category: 'Accessories',
  },
  {
    id: 3,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&h=500&fit=crop',
    title: 'Designer Sunglasses',
    description: 'UV-protected polarized lenses with lightweight frame. Stylish design that complements any outfit while protecting your eyes.',
    price: 149.99,
    rating: 4.3,
    category: 'Accessories',
  },
  {
    id: 4,
    image: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=500&fit=crop',
    title: 'Leather Sneakers',
    description: 'Comfortable premium leather sneakers with cushioned insole and breathable design. Perfect for everyday wear.',
    price: 129.99,
    rating: 4.6,
    category: 'Footwear',
  },
  {
    id: 5,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop',
    title: 'Travel Backpack',
    description: 'Durable water-resistant backpack with multiple compartments for all your essentials.',
    price: 89.99,
    rating: 4.7,
    category: 'Bags',
  },
  {
    id: 6,
    image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=500&h=500&fit=crop',
    title: 'Mirrorless Camera',
    description: 'Professional-grade mirrorless camera with 4K video and exceptional low-light performance.',
    price: 1299.99,
    rating: 4.9,
    category: 'Electronics',
  },
  {
    id: 7,
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop',
    title: 'Bluetooth Speaker',
    description: 'Portable wireless speaker with 360-degree sound and 20-hour battery life. Perfect for outdoor adventures.',
    price: 79.99,
    rating: 4.4,
    category: 'Electronics',
  },
  {
    id: 8,
    image: 'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=500&h=500&fit=crop',
    title: 'Leather Wallet',
    description: 'Slim leather wallet with RFID protection and multiple card slots. Handcrafted premium quality.',
    price: 49.99,
    rating: 4.2,
    category: 'Accessories',
  },
  {
    id: 9,
    image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?w=500&h=500&fit=crop',
    title: 'Running Shoes',
    description: 'Lightweight running shoes with excellent cushioning and breathable mesh upper for maximum comfort.',
    price: 119.99,
    rating: 4.5,
    category: 'Footwear',
  },
  {
    id: 10,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop',
    title: 'Sports Sneakers',
    description: 'High-performance athletic shoes designed for training and gym workouts. Responsive cushioning.',
    price: 139.99,
    rating: 4.7,
    category: 'Footwear',
  },
  {
    id: 11,
    image: 'https://images.unsplash.com/photo-1553456558-aff63285bdd1?w=500&h=500&fit=crop',
    title: 'Messenger Bag',
    description: 'Professional messenger bag with padded laptop compartment and water-resistant exterior.',
    price: 99.99,
    rating: 4.4,
    category: 'Bags',
  },
  {
    id: 12,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop',
    title: 'Ultra-Slim Laptop',
    description: 'Powerful ultrabook with stunning display and all-day battery. Ideal for work and creativity.',
    price: 1499.99,
    rating: 4.8,
    category: 'Electronics',
  },
  {
    id: 13,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500&h=500&fit=crop',
    title: 'Smart Fitness Tracker',
    description: 'Track your heart rate, sleep, and activity with this sleek wearable. Water-resistant and 7-day battery.',
    price: 89.99,
    rating: 4.6,
    category: 'Electronics',
  },
  {
    id: 14,
    image: 'https://images.unsplash.com/photo-1504703395950-b89145a5425b?w=500&h=500&fit=crop',
    title: 'Wireless Earbuds',
    description: 'Compact true wireless earbuds with active noise cancellation and crystal-clear audio quality.',
    price: 129.99,
    rating: 4.5,
    category: 'Electronics',
  },
  {
    id: 15,
    image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=500&h=500&fit=crop',
    title: 'Mechanical Keyboard',
    description: 'Premium mechanical keyboard with RGB backlighting and customizable keys for gamers and typists.',
    price: 149.99,
    rating: 4.7,
    category: 'Electronics',
  },
];

const CATEGORIES = ['Electronics', 'Accessories', 'Footwear', 'Bags'] as const;

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentView, setCurrentView] = useState<View>('shop');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [shopCategoryFilter, setShopCategoryFilter] = useState<string | null>(null);
  const [priceMin, setPriceMin] = useState<number | ''>('');
  const [priceMax, setPriceMax] = useState<number | ''>('');
  const [sortOption, setSortOption] = useState<SortOption>('price_asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentError, setPaymentError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastOrder, setLastOrder] = useState<OrderConfirmation | null>(null);

  const PRODUCTS_PER_PAGE = 6;

  const filteredProducts = selectedCategory
    ? SAMPLE_PRODUCTS.filter((p) => p.category === selectedCategory)
    : SAMPLE_PRODUCTS;

  const shopProducts = useMemo(() => {
    let result = [...SAMPLE_PRODUCTS];

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }

    if (shopCategoryFilter) {
      result = result.filter((p) => p.category === shopCategoryFilter);
    }

    if (priceMin !== '') {
      result = result.filter((p) => p.price >= priceMin);
    }
    if (priceMax !== '') {
      result = result.filter((p) => p.price <= priceMax);
    }

    const sorted = [...result].sort((a, b) => {
      switch (sortOption) {
        case 'price_asc':
          return a.price - b.price;
        case 'price_desc':
          return b.price - a.price;
        case 'name_asc':
          return a.title.localeCompare(b.title);
        case 'name_desc':
          return b.title.localeCompare(a.title);
        case 'rating_desc':
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    return sorted;
  }, [searchQuery, shopCategoryFilter, priceMin, priceMax, sortOption]);

  const totalPages = Math.ceil(shopProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * PRODUCTS_PER_PAGE;
    return shopProducts.slice(start, start + PRODUCTS_PER_PAGE);
  }, [shopProducts, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, shopCategoryFilter, priceMin, priceMax, sortOption]);

  const hasActiveShopFilters =
    shopCategoryFilter !== null || priceMin !== '' || priceMax !== '';

  const clearShopFilters = useCallback(() => {
    setShopCategoryFilter(null);
    setPriceMin('');
    setPriceMax('');
    setSortOption('price_asc');
    setCurrentPage(1);
  }, []);

  const addToCart = useCallback((productId: string | number) => {
    const product = SAMPLE_PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === productId);
      if (existing) {
        return prev.map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  }, []);

  const updateQuantity = useCallback((productId: string | number, quantity: number) => {
    setCart((prev) =>
      prev.map((item) => (item.id === productId ? { ...item, quantity } : item))
    );
  }, []);

  const removeFromCart = useCallback((productId: string | number) => {
    setCart((prev) => prev.filter((item) => item.id !== productId));
  }, []);

  const calculateOrderSummary = useCallback((): OrderSummaryType => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const tax = subtotal * 0.1;
    const shipping = subtotal > 100 ? 0 : 9.99;
    const discount = subtotal > 200 ? subtotal * 0.1 : 0;
    const total = subtotal + tax + shipping - discount;
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

    return { subtotal, tax, shipping, discount, total, itemCount };
  }, [cart]);

  const handleOrderSubmit = useCallback(async (details: PaymentDetails) => {
    setPaymentError('');
    setIsProcessing(true);

    const orderSummary = calculateOrderSummary();

    // Simulate sending order by email
    await new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.05) {
          reject(new Error('Failed to send order. Please try again.'));
        } else {
          resolve(true);
        }
      }, 1500);
    }).catch((err) => {
      setPaymentError(err.message || 'Failed to send order. Please try again.');
      setIsProcessing(false);
      throw err;
    });

    setLastOrder({
      items: [...cart],
      summary: orderSummary,
      email: details.customerEmail,
    });
    setIsProcessing(false);
    setCart([]);
    setCurrentView('success');
  }, [cart, calculateOrderSummary]);

  const printOrder = useCallback(() => {
    if (!lastOrder) return;

    const escapeHtml = (str: string) =>
      str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

    const currency = '$';
    const itemsHtml = lastOrder.items
      .map(
        (item) =>
          `<tr>
            <td style="padding:8px;border-bottom:1px solid #eee">${escapeHtml(item.title)}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:center">${item.quantity}</td>
            <td style="padding:8px;border-bottom:1px solid #eee;text-align:right">${currency}${(item.price * item.quantity).toFixed(2)}</td>
          </tr>`
      )
      .join('');

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Order Confirmation - ShopEase</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 24px; max-width: 600px; margin: 0 auto; }
            h1 { color: #059669; margin-bottom: 8px; }
            .meta { color: #6b7280; margin-bottom: 24px; }
            table { width: 100%; border-collapse: collapse; margin: 16px 0; }
            th { text-align: left; padding: 8px; border-bottom: 2px solid #059669; }
            .totals { margin-top: 24px; padding-top: 16px; border-top: 2px solid #e5e7eb; }
            .total-row { font-size: 1.25em; font-weight: bold; }
          </style>
        </head>
        <body>
          <h1>Order Confirmation</h1>
          <p class="meta">Sent to: ${escapeHtml(lastOrder.email)}</p>
          <p class="meta">Date: ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th style="text-align:center">Qty</th>
                <th style="text-align:right">Price</th>
              </tr>
            </thead>
            <tbody>${itemsHtml}</tbody>
          </table>
          <div class="totals">
            <p>Subtotal: ${currency}${lastOrder.summary.subtotal.toFixed(2)}</p>
            <p>Shipping: ${currency}${lastOrder.summary.shipping.toFixed(2)}</p>
            <p>Tax: ${currency}${lastOrder.summary.tax.toFixed(2)}</p>
            ${lastOrder.summary.discount > 0 ? `<p>Discount: -${currency}${lastOrder.summary.discount.toFixed(2)}</p>` : ''}
            <p class="total-row">Total: ${currency}${lastOrder.summary.total.toFixed(2)}</p>
          </div>
          <p style="margin-top: 32px; color: #6b7280; font-size: 0.875em;">Thank you for your order! - ShopEase</p>
        </body>
      </html>
    `;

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
  }, [lastOrder]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const menuItems: MenuItem[] = [
    { label: 'Shop', href: '/' },
    { label: 'Cart', href: '/cart', badge: cartCount > 0 ? cartCount : undefined },
    { label: 'Categories', href: '/categories', badge: 'New' },
  ];

  const userProfile: UserProfile = {
    name: 'Alex Johnson',
    email: 'alex@example.com',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-emerald-50/30 to-slate-100">
      <Navbar
        brandName="ShopEase"
        menuItems={menuItems}
        userProfile={userProfile}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onSearch={(query) => {
          setSearchQuery(query);
          setCurrentView('shop');
        }}
        onLogin={() => console.log('Login')}
        onLogout={() => console.log('Logout')}
        onNavigate={(path) => {
          const view = PATH_TO_VIEW[path];
          if (view) {
            setCurrentView(view);
            if (view !== 'categories') setSelectedCategory(null);
          }
        }}
        activePath={VIEW_TO_PATH[currentView]}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Shop View */}
        {currentView === 'shop' && (
          <section aria-labelledby="products-heading">
            <h2 id="products-heading" className="text-3xl font-bold text-gray-900 mb-8 text-center" data-testid="products-heading">
              {searchQuery.trim() ? `Search results for "${searchQuery.trim()}"` : 'Featured Products'}
            </h2>

            <div className="flex flex-col lg:flex-row gap-8">
              {/* Filters sidebar */}
              <aside className="lg:w-64 shrink-0">
                <ProductFilters
                  categories={CATEGORIES}
                  selectedCategory={shopCategoryFilter}
                  onCategoryChange={setShopCategoryFilter}
                  priceMin={priceMin}
                  priceMax={priceMax}
                  onPriceMinChange={setPriceMin}
                  onPriceMaxChange={setPriceMax}
                  sortOption={sortOption}
                  onSortChange={setSortOption}
                  onClearFilters={clearShopFilters}
                  hasActiveFilters={hasActiveShopFilters}
                  productCount={shopProducts.length}
                />
              </aside>

              {/* Products grid */}
              <div className="flex-1 min-w-0">
                <div className="hidden lg:flex items-center justify-between mb-6">
                  <p className="text-sm text-gray-600">
                    {shopProducts.length} {shopProducts.length === 1 ? 'product' : 'products'}
                  </p>
                  <label htmlFor="sort-products" className="sr-only">Sort by</label>
                  <select
                    id="sort-products"
                    value={sortOption}
                    onChange={(e) => setSortOption(e.target.value as SortOption)}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-medium text-gray-700 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    data-testid="sort-products"
                  >
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                    <option value="name_asc">Name: A to Z</option>
                    <option value="name_desc">Name: Z to A</option>
                    <option value="rating_desc">Highest Rated</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8" data-testid="product-grid">
                  {paginatedProducts.length > 0 ? (
                    paginatedProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        {...product}
                        onAddToCart={addToCart}
                      />
                    ))
                  ) : (
                    <p className="col-span-full text-center text-gray-500 py-12" data-testid="no-results-message">
                      No products found. Try adjusting your filters or search term.
                    </p>
                  )}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={setCurrentPage}
                  totalItems={shopProducts.length}
                  pageSize={PRODUCTS_PER_PAGE}
                />
              </div>
            </div>
          </section>
        )}

        {/* Categories View */}
        {currentView === 'categories' && (
          <section aria-labelledby="categories-heading">
            <h2 id="categories-heading" className="text-3xl font-bold text-gray-900 mb-6 text-center">
              Browse by Category
            </h2>
            <div className="flex flex-wrap justify-center gap-3 mb-10">
              {CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(selectedCategory === category ? null : category)}
                  className={`
                    px-6 py-3 rounded-xl font-medium transition-all duration-200
                    focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
                    ${selectedCategory === category
                      ? 'bg-emerald-600 text-white shadow-lg'
                      : 'bg-white text-gray-700 border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50'
                    }
                  `}
                  aria-pressed={selectedCategory === category}
                  aria-label={`${category}${selectedCategory === category ? ', selected' : ''}`}
                >
                  {category}
                </button>
              ))}
            </div>
            <div className="mt-8">
              {selectedCategory ? (
                <>
                  <h3 className="text-xl font-semibold text-gray-900 mb-6">
                    {selectedCategory} ({SAMPLE_PRODUCTS.filter((p) => p.category === selectedCategory).length} products)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredProducts.map((product) => (
                      <ProductCard
                        key={product.id}
                        {...product}
                        onAddToCart={addToCart}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <p className="text-center text-gray-500 py-12">
                  Select a category above to view products
                </p>
              )}
            </div>
          </section>
        )}

        {/* Cart View */}
        {currentView === 'cart' && (
          <div className="max-w-2xl mx-auto">
            <CartSection
              items={cart}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeFromCart}
              onProceedToCheckout={() => setCurrentView('checkout')}
            />
          </div>
        )}

        {/* Checkout View */}
        {currentView === 'checkout' && (
          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                <PaymentForm
                  onSubmit={handleOrderSubmit}
                  onCancel={() => setCurrentView('cart')}
                  isLoading={isProcessing}
                  error={paymentError}
                />
              </div>
            </div>
            <div>
              <OrderSummary
                summary={calculateOrderSummary()}
                items={cart}
              />
            </div>
          </div>
        )}

        {/* Success View */}
        {currentView === 'success' && (
          <section
            className="max-w-md mx-auto text-center py-16 animate-fade-in"
            aria-live="polite"
          >
            <div className="bg-white rounded-2xl p-8 shadow-xl border border-gray-100">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-emerald-100 flex items-center justify-center">
                <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Sent!</h2>
              <p className="text-gray-600 mb-2">
                Your order has been sent to {lastOrder?.email}.
              </p>
              <p className="text-gray-500 text-sm mb-6">
                Thank you for your purchase. Check your email for the order confirmation.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={printOrder}
                  className="px-6 py-3 border border-gray-300 rounded-xl font-medium text-gray-700 hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 flex items-center justify-center gap-2"
                  aria-label="Print order"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12H5a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2V7a2 2 0 00-2-2z" />
                  </svg>
                  Print Order
                </button>
                <button
                  onClick={() => setCurrentView('shop')}
                  className="px-8 py-3 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-16 py-8 border-t border-gray-200 text-center text-gray-500 text-sm">
        <p>Built with React, TypeScript, and Tailwind CSS • Accessibility-first design</p>
      </footer>
    </div>
  );
}

export default App;
