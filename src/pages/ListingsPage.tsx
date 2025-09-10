import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAuthStore } from '../stores/authStore'
import apiService from '../services/api'
import { Listing } from '../types'
import Button from '../components/ui/Button'
import ListingForm from '../components/listings/ListingForm'
import ListingCard from '../components/listings/ListingCard'

const ListingsPage: React.FC = () => {
  const { user } = useAuthStore()
  const queryClient = useQueryClient()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingListing, setEditingListing] = useState<Listing | null>(null)
  const [page, setPage] = useState(1)

  // Fetch user's listings
  const { data: listings, isLoading } = useQuery({
    queryKey: ['my-listings', page],
    queryFn: async () => {
      const response = await apiService.getListings({ seller_id: user?.id, page, per_page: 10 })
      return response
    },
  })

  // Delete listing mutation
  const deleteMutation = useMutation({
    mutationFn: async (listingId: number) => {
      await apiService.deleteListing(listingId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
    },
  })

  // Toggle listing status mutation
  const toggleStatusMutation = useMutation({
    mutationFn: async ({ listingId, isActive }: { listingId: number; isActive: boolean }) => {
      await apiService.updateListing(listingId, { is_active: !isActive })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-listings'] })
    },
  })

  const handleDeleteListing = (listing: Listing) => {
    if (window.confirm(`Are you sure you want to delete "${listing.title}"?`)) {
      deleteMutation.mutate(listing.id)
    }
  }

  const handleToggleStatus = (listing: Listing) => {
    toggleStatusMutation.mutate({
      listingId: listing.id,
      isActive: listing.is_active,
    })
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              My Listings 📋
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Manage your card listings and track sales
            </p>
          </div>
          
          <Button
            onClick={() => setShowCreateForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            + Create Listing
          </Button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 rounded-md bg-blue-500 flex items-center justify-center text-white">
              📋
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Listings</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {listings?.pagination?.total || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 rounded-md bg-green-500 flex items-center justify-center text-white">
              ✅
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {listings?.data?.filter((l) => l.is_active && !l.is_sold).length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 rounded-md bg-red-500 flex items-center justify-center text-white">
              💰
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Sold</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {listings?.data?.filter((l) => l.is_sold).length || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 rounded-md bg-gray-500 flex items-center justify-center text-white">
              ⏸️
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Inactive</p>
              <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                {listings?.data?.filter((l) => !l.is_active && !l.is_sold).length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow border border-gray-200 dark:border-gray-700">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Your Listings
          </h2>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex space-x-4">
                    <div className="bg-gray-300 h-28 w-20 rounded"></div>
                    <div className="flex-1 space-y-2 py-1">
                      <div className="h-4 bg-gray-300 rounded w-3/4"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : listings?.data && listings.data.length > 0 ? (
            <>
              <div className="space-y-6">
                {listings.data.map((listing) => (
                  <ListingCard 
                    key={listing.id} 
                    listing={listing}
                    onEdit={() => setEditingListing(listing)}
                    onDelete={() => handleDeleteListing(listing)}
                    onToggleStatus={() => handleToggleStatus(listing)}
                  />
                ))}
              </div>

              {/* Pagination */}
              {listings.pagination.pages > 1 && (
                <div className="mt-8 flex justify-center space-x-2">
                  <Button
                    onClick={() => setPage(page - 1)}
                    disabled={!listings.pagination.has_prev}
                    variant="outline"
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
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <span className="text-6xl mb-4 block">📋</span>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No listings yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                Create your first listing to start selling your TCG cards.
              </p>
              <Button
                onClick={() => setShowCreateForm(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Create Your First Listing
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {(showCreateForm || editingListing) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <ListingForm
              listing={editingListing || undefined}
              onSuccess={() => {
                setShowCreateForm(false)
                setEditingListing(null)
              }}
              onCancel={() => {
                setShowCreateForm(false)
                setEditingListing(null)
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}

export default ListingsPage