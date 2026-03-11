import React from 'react';

export type SortOption = 'price_asc' | 'price_desc' | 'name_asc' | 'name_desc' | 'rating_desc';

export interface ProductFiltersProps {
  categories: readonly string[];
  selectedCategory: string | null;
  onCategoryChange: (category: string | null) => void;
  priceMin: number | '';
  priceMax: number | '';
  onPriceMinChange: (value: number | '') => void;
  onPriceMaxChange: (value: number | '') => void;
  sortOption: SortOption;
  onSortChange: (option: SortOption) => void;
  onClearFilters: () => void;
  hasActiveFilters: boolean;
  productCount: number;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'rating_desc', label: 'Highest Rated' },
];

const ProductFilters: React.FC<ProductFiltersProps> = ({
  categories,
  selectedCategory,
  onCategoryChange,
  priceMin,
  priceMax,
  onPriceMinChange,
  onPriceMaxChange,
  sortOption,
  onSortChange,
  onClearFilters,
  hasActiveFilters,
  productCount,
}) => {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = React.useState(false);

  return (
    <div className="space-y-6">
      {/* Mobile filter toggle */}
      <div className="lg:hidden flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white font-medium text-gray-700 hover:bg-gray-50"
          aria-expanded={isMobileFiltersOpen}
          aria-controls="mobile-filters"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filters
          {hasActiveFilters && (
            <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
          )}
        </button>
        <span className="text-sm text-gray-500">{productCount} products</span>
      </div>

      {/* Filter panel */}
      <div
        id="mobile-filters"
        className={`
          bg-white rounded-xl border border-gray-200 p-6 shadow-sm
          ${isMobileFiltersOpen ? 'block' : 'hidden lg:block'}
        `}
        aria-label="Product filters"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-semibold text-gray-900">Filters</h3>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onClearFilters}
              className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              data-testid="clear-filters"
            >
              Clear all
            </button>
          )}
        </div>

        {/* Category filter */}
        <div className="mb-6">
          <label htmlFor="filter-category" className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            id="filter-category"
            data-testid="filter-category"
            value={selectedCategory ?? ''}
            onChange={(e) => onCategoryChange(e.target.value || null)}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Price range */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Price range
          </label>
          <div className="flex gap-2 items-center">
            <input
              type="number"
              min={0}
              step={10}
              placeholder="Min"
              value={priceMin}
              onChange={(e) => onPriceMinChange(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              aria-label="Minimum price"
              data-testid="filter-price-min"
            />
            <span className="text-gray-400">–</span>
            <input
              type="number"
              min={0}
              step={10}
              placeholder="Max"
              value={priceMax}
              onChange={(e) => onPriceMaxChange(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              aria-label="Maximum price"
              data-testid="filter-price-max"
            />
          </div>
        </div>

        {/* Sort */}
        <div>
          <label htmlFor="filter-sort" className="block text-sm font-medium text-gray-700 mb-2">
            Sort by
          </label>
          <select
            id="filter-sort"
            data-testid="filter-sort"
            value={sortOption}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            aria-label="Sort products"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};

export default ProductFilters;
