import React from 'react'
import { Listing } from '../../types'

interface ListingCardProps {
  listing: Listing
  onEdit?: () => void
  onDelete?: () => void
  onToggleStatus?: () => void
}

const ListingCard: React.FC<ListingCardProps> = ({ 
  listing, 
  onEdit, 
  onDelete, 
  onToggleStatus 
}) => {
  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700 p-6">
      <div className="flex items-start space-x-4">
        {/* Card Image */}
        <div className="flex-shrink-0">
          <img
            src={listing.card?.image_url || '/placeholder-card.png'}
            alt={listing.card?.name_en || listing.card?.name_jp || listing.title}
            className="w-20 h-28 object-cover rounded-md"
          />
        </div>

        {/* Listing Details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                {listing.title}
              </h3>
              
              {listing.card && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {listing.card.name_en || listing.card.name_jp}
                  {listing.card.set_name && ` • ${listing.card.set_name}`}
                </p>
              )}

              <div className="flex items-center space-x-4 mt-2">
                <span className="text-lg font-bold text-green-600 dark:text-green-400">
                  {formatCurrency(listing.price, listing.currency)}
                </span>
                
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Condition: {listing.condition}
                </span>
                
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Qty: {listing.quantity}
                </span>
              </div>

              {listing.description && (
                <p className="text-sm text-gray-700 dark:text-gray-300 mt-2 line-clamp-2">
                  {listing.description}
                </p>
              )}

              <div className="flex items-center space-x-2 mt-3">
                {/* Status Badge */}
                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                  listing.is_sold
                    ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                    : listing.is_active
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                    : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
                }`}>
                  {listing.is_sold ? 'Sold' : listing.is_active ? 'Active' : 'Inactive'}
                </span>

                <span className="text-xs text-gray-500 dark:text-gray-500">
                  Listed {new Date(listing.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col space-y-2 ml-4">
              {onEdit && (
                <button
                  onClick={onEdit}
                  className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
                >
                  Edit
                </button>
              )}
              
              {onToggleStatus && !listing.is_sold && (
                <button
                  onClick={onToggleStatus}
                  className="text-yellow-600 hover:text-yellow-700 dark:text-yellow-400 dark:hover:text-yellow-300 text-sm font-medium"
                >
                  {listing.is_active ? 'Deactivate' : 'Activate'}
                </button>
              )}
              
              {onDelete && (
                <button
                  onClick={onDelete}
                  className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 text-sm font-medium"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ListingCard