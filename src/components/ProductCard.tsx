import React, { useState } from 'react';
import type { Product } from '../types';

export interface ProductCardProps extends Product {
  onAddToCart?: (productId: string | number) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({
  id,
  image,
  title,
  description,
  price,
  rating,
  currency = '$',
  onAddToCart,
  maxRating = 5,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleAddToCart = () => {
    setAddedToCart(true);
    onAddToCart?.(id);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent, callback: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      callback();
    }
  };

  const renderStars = () => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 >= 0.5;

    for (let i = 0; i < maxRating; i++) {
      if (i < fullStars) {
        stars.push(
          <svg
            key={i}
            className="w-5 h-5 fill-current text-amber-400 transition-transform duration-200 group-hover:scale-110"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        );
      } else if (i === fullStars && hasHalfStar) {
        stars.push(
          <svg
            key={i}
            className="w-5 h-5 text-amber-400"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`half-star-${id}`}>
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="#e5e7eb" />
              </linearGradient>
            </defs>
            <path
              fill={`url(#half-star-${id})`}
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
            />
          </svg>
        );
      } else {
        stars.push(
          <svg
            key={i}
            className="w-5 h-5 fill-current text-gray-300"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        );
      }
    }
    return stars;
  };

  return (
    <article
      className={`
        group bg-white rounded-2xl shadow-lg overflow-hidden
        transform transition-all duration-300 ease-in-out
        hover:shadow-2xl hover:-translate-y-2
        max-w-sm w-full
        animate-fade-in
        focus-within:ring-2 focus-within:ring-emerald-500 focus-within:ring-offset-2
        ${isHovered ? 'scale-[1.02]' : 'scale-100'}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`Product: ${title}, Price: ${currency}${price.toFixed(2)}, Rating: ${rating} out of ${maxRating} stars`}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden bg-gray-100 aspect-square">
        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <img
          src={image}
          alt={title}
          className={`
            w-full h-full object-cover
            transition-all duration-500 ease-in-out
            ${imageLoaded ? 'opacity-100' : 'opacity-0'}
            ${isHovered ? 'scale-110' : 'scale-100'}
          `}
          onLoad={() => setImageLoaded(true)}
          loading="lazy"
        />
      </div>

      {/* Content Container */}
      <div className="p-6 space-y-4">
        <h2 className="text-xl font-bold text-gray-900 line-clamp-2 group-hover:text-emerald-600 transition-colors duration-200">
          {title}
        </h2>

        <p className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
          {description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-2" role="img" aria-label={`Rating: ${rating} out of ${maxRating} stars`}>
          <div className="flex items-center gap-1">
            {renderStars()}
          </div>
          <span className="text-sm text-gray-600 font-medium">
            {rating.toFixed(1)}
          </span>
        </div>

        {/* Price and Button */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex flex-col">
            <span className="text-3xl font-bold text-gray-900">
              {currency}{price.toFixed(2)}
            </span>
          </div>

          <button
            onClick={handleAddToCart}
            onKeyDown={(e) => handleKeyDown(e, handleAddToCart)}
            disabled={addedToCart}
            className={`
              min-w-[110px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap
              transition-all duration-300 ease-in-out
              transform hover:scale-105 active:scale-95
              focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2
              disabled:cursor-not-allowed
              ${
                addedToCart
                  ? 'bg-emerald-600 text-white'
                  : 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-lg'
              }
            `}
            aria-label={addedToCart ? 'Added to cart' : `Add ${title} to cart`}
            aria-live="polite"
            aria-busy={addedToCart}
          >
            {addedToCart ? (
              <span className="flex items-center gap-1.5 animate-scale-in">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Added
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                Add to Cart
              </span>
            )}
          </button>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
