import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
// import { useTranslation } from 'react-i18next'
import apiService from '../services/api'
import { Listing } from '../types'
import Button from '../components/ui/Button'
import AddToWishlistButton from '../components/wishlist/AddToWishlistButton'
import OfferForm from '../components/offers/OfferForm'
import BuyNowButton from '../components/payments/BuyNowButton'
import { useAuthStore } from '../stores/authStore'

const MarketplacePage: React.FC = () => {
  // const { t } = useTranslation()
  const { user } = useAuthStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [showOfferForm, setShowOfferForm] = useState(false)
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null)
  const [filters, setFilters] = useState({
    min_price: '',
    max_price: '',
    condition: '',
    rarity: '',
    sort_by: 'created_at',
    sort_order: 'desc',
  })
  const [page, setPage] = useState(1)

  // Build query parameters
  const queryParams = new URLSearchParams({
    page: page.toString(),
    per_page: '12',
    ...(searchQuery && { q: searchQuery }),
    ...Object.entries(filters).reduce((acc, [key, value]) => {
      if (value) acc[key] = value
      return acc
    }, {} as Record<string, string>),
  })

  const { data: listings, isLoading, error } = useQuery({
    queryKey: ['marketplace-listings', queryParams.toString()],
    queryFn: async () => {
      const filtersObject = Object.fromEntries(queryParams.entries())
      const response = await apiService.getListings(filtersObject)
      return response
    },
  })

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    setPage(1)
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
  }

  const handleMakeOffer = (listing: Listing) => {
    setSelectedListing(listing)
    setShowOfferForm(true)
  }

  const handleOfferSuccess = () => {
    setShowOfferForm(false)
    setSelectedListing(null)
  }

  const handleOfferCancel = () => {
    setShowOfferForm(false)
    setSelectedListing(null)
  }

  const ListingCard = ({ listing }: { listing: Listing }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-w-1 aspect-h-1 w-full">
        <img
          src={listing.card?.image_url || '/placeholder-card.png'}
          alt={listing.card?.name_en || listing.card?.name_jp}
          className="w-full h-48 sm:h-52 object-cover"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/placeholder-card.png'
          }}
        />
      </div>
      
      <div className="p-3 sm:p-4">
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white truncate">
          {listing.title}
        </h3>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 truncate">
          {listing.card?.name_en || listing.card?.name_jp}
        </p>
        
        <div className="mt-2 flex items-center justify-between">
          <div>
            <span className="text-lg font-bold text-green-600 dark:text-green-400">
              {listing.currency} {listing.price}
            </span>
          </div>
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
            listing.condition === 'Near Mint' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
            listing.condition === 'Lightly Played' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300' :
            'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300'
          }`}>
            {listing.condition}
          </span>
        </div>
        
        <div className="mt-2 flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <span>{listing.card?.rarity}</span>
          <span>by {listing.seller?.username}</span>
        </div>
        
        <div className="mt-4">
          <div className="space-y-2">
            <Link to={`/listings/${listing.id}`} className="block">
              <Button className="w-full bg-gray-600 hover:bg-gray-700 text-white text-sm py-3 touch-manipulation">
                View Details
              </Button>
            </Link>
            
            {/* Only show buy/offer if not own listing */}
            {user && listing.seller_id !== user.id && (
              <div className="grid grid-cols-2 gap-2">
                <BuyNowButton
                  listing={listing}
                  className="px-3 py-3 text-sm font-medium touch-manipulation"
                />
                <button
                  onClick={() => handleMakeOffer(listing)}
                  className="px-3 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm font-medium touch-manipulation"
                >
                  💰 Make Offer
                </button>
              </div>
            )}
            
            <AddToWishlistButton
              cardId={listing.card_id}
              cardName={listing.card?.name_en || listing.card?.name_jp || listing.title}
              className="w-full py-3 touch-manipulation"
            />
          </div>
        </div>
      </div>
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Marketplace 🛍️
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Discover and buy TCG cards from other collectors
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSearch} className="space-y-4">
          {/* Search Bar */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search Cards
            </label>
            <div className="flex space-x-2">
              <input
                type="text"
                id="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by card name, ID, or description..."
                className="flex-1 px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              />
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white">
                Search
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Min Price
              </label>
              <input
                type="number"
                step="0.01"
                value={filters.min_price}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
                placeholder="0.00"
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Max Price
              </label>
              <input
                type="number"
                step="0.01"
                value={filters.max_price}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
                placeholder="999.99"
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Condition
              </label>
              <select
                value={filters.condition}
                onChange={(e) => handleFilterChange('condition', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              >
                <option value="">All Conditions</option>
                <option value="Near Mint">Near Mint</option>
                <option value="Lightly Played">Lightly Played</option>
                <option value="Moderately Played">Moderately Played</option>
                <option value="Heavily Played">Heavily Played</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort By
              </label>
              <select
                value={filters.sort_by}
                onChange={(e) => handleFilterChange('sort_by', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              >
                <option value="created_at">Newest</option>
                <option value="price">Price</option>
                <option value="title">Name</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Order
              </label>
              <select
                value={filters.sort_order}
                onChange={(e) => handleFilterChange('sort_order', e.target.value)}
                className="w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-base"
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        </form>
      </div>

      {/* Results */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Listings {listings?.pagination?.total ? `(${listings.pagination.total} found)` : ''}
            </h2>
            {/* Clear filters button */}
            <Button
              onClick={() => {
                setSearchQuery('')
                setFilters({
                  min_price: '',
                  max_price: '',
                  condition: '',
                  rarity: '',
                  sort_by: 'created_at',
                  sort_order: 'desc',
                })
                setPage(1)
              }}
              variant="outline"
            >
              Clear All
            </Button>
          </div>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-300 h-48 w-full rounded"></div>
                  <div className="p-4">
                    <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/2 mb-2"></div>
                    <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <p className="text-red-600 dark:text-red-400">Error loading listings</p>
            </div>
          ) : listings?.data && listings.data.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
                {listings.data.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>

              {/* Pagination */}
              {listings.pagination.pages > 1 && (
                <div className="mt-8 flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-2">
                  <Button
                    onClick={() => setPage(page - 1)}
                    disabled={!listings.pagination.has_prev}
                    variant="outline"
                    className="w-full sm:w-auto py-3 touch-manipulation"
                  >
                    Previous
                  </Button>
                  
                  <span className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-300">
                    Page {page} of {listings.pagination.pages}
                  </span>
                  
                  <Button
                    onClick={() => setPage(page + 1)}
                    disabled={!listings.pagination.has_next}
                    variant="outline"
                    className="w-full sm:w-auto py-3 touch-manipulation"
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">🔍</span>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No listings found
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                Try adjusting your search criteria or check back later for new listings.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Offer Form Modal */}
      {showOfferForm && selectedListing && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
            <OfferForm
              listing={selectedListing}
              onSuccess={handleOfferSuccess}
              onCancel={handleOfferCancel}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default MarketplacePage