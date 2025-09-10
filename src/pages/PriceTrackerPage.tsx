import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../services/api'

interface PriceTrackingCard {
  card_id: number
  card_name: string
  current_price_jpy: number
  min_price_jpy: number
  max_price_jpy: number
  avg_price_jpy: number
  price_change_jpy: number
  price_change_percent: number
  trend: 'increasing' | 'decreasing' | 'stable'
  data_points: number
  period_days: number
}

interface FeaturedCard {
  name: string
  url: string
  price_jpy: number
  price_myr: number
  source: string
}

const PriceTrackerPage: React.FC = () => {
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null)
  const [trendDays, setTrendDays] = useState(30)
  const [searchQuery, setSearchQuery] = useState('')

  // Fetch featured cards from Yuyu-tei
  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ['featured-cards'],
    queryFn: () => fetch('/api/price-tracker/featured-cards').then(res => res.json()),
    refetchInterval: 300000, // Refresh every 5 minutes
  })

  // Fetch price trends for selected card
  const { data: trendsData, isLoading: trendsLoading } = useQuery({
    queryKey: ['price-trends', selectedCardId, trendDays],
    queryFn: () => fetch(`/api/price-tracker/card/${selectedCardId}/trends?days=${trendDays}`).then(res => res.json()),
    enabled: !!selectedCardId,
  })

  // Fetch market analysis
  const { data: marketData, isLoading: marketLoading } = useQuery({
    queryKey: ['market-analysis'],
    queryFn: () => fetch('/api/price-tracker/market-analysis').then(res => res.json()),
    refetchInterval: 600000, // Refresh every 10 minutes
  })

  // Search for cards
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['card-search', searchQuery],
    queryFn: () => apiService.searchCards({ q: searchQuery }),
    enabled: searchQuery.length >= 2,
  })

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'increasing': return 'text-green-600'
      case 'decreasing': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'increasing': return '📈'
      case 'decreasing': return '📉'
      default: return '➡️'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          🏷️ Price Tracker
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Featured Cards from Yuyu-tei */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              💎 Featured Cards (Live Prices)
            </h2>
            
            {featuredLoading ? (
              <div className="animate-pulse space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                ))}
              </div>
            ) : featuredData?.featured_cards ? (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {featuredData.featured_cards.map((card: FeaturedCard, index: number) => (
                  <div key={index} className="flex justify-between items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {card.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Source: {card.source}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">
                        ¥{card.price_jpy}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        RM{card.price_myr}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">No featured cards available</p>
            )}
          </div>

          {/* Market Analysis */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              📊 Market Analysis
            </h2>
            
            {marketLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            ) : marketData ? (
              <div className="space-y-4">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    Recent Updates: {marketData.recent_updates} cards
                  </p>
                </div>
                
                {marketData.top_gainers && marketData.top_gainers.length > 0 && (
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                      🚀 Top Price Gainers (7 days)
                    </h3>
                    <div className="space-y-2">
                      {marketData.top_gainers.slice(0, 5).map((gainer: any, index: number) => (
                        <div key={index} className="flex justify-between items-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {gainer.name}
                          </span>
                          <span className="text-sm font-bold text-green-600">
                            +{gainer.change_percent}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Market analysis unavailable</p>
            )}
          </div>
        </div>

        {/* Card Search and Price Trends */}
        <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            🔍 Card Price Trends
          </h2>
          
          {/* Search Input */}
          <div className="mb-6">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a card to view price trends..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          {/* Search Results */}
          {searchQuery.length >= 2 && (
            <div className="mb-6">
              {searchLoading ? (
                <div className="text-center py-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                </div>
              ) : searchResults?.data && searchResults.data.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {searchResults.data.slice(0, 6).map((card: any) => (
                    <div
                      key={card.id}
                      onClick={() => setSelectedCardId(card.id)}
                      className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={card.image_url || '/placeholder-card.png'}
                          alt={card.name_jp || card.name_en}
                          className="w-12 h-16 object-cover rounded"
                        />
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {card.name_en || card.name_jp}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {card.set_name}
                          </p>
                          <p className="text-sm font-bold text-green-600">
                            RM{card.price_myr}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                  No cards found
                </p>
              )}
            </div>
          )}

          {/* Price Trends Display */}
          {selectedCardId && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                  Price Trends
                </h3>
                <select
                  value={trendDays}
                  onChange={(e) => setTrendDays(Number(e.target.value))}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value={7}>7 days</option>
                  <option value={30}>30 days</option>
                  <option value={90}>90 days</option>
                </select>
              </div>

              {trendsLoading ? (
                <div className="animate-pulse">
                  <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded"></div>
                </div>
              ) : trendsData && !trendsData.error ? (
                <div className="space-y-4">
                  {/* Trend Summary */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Current Price</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ¥{trendsData.current_price_jpy}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Average</p>
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        ¥{trendsData.avg_price_jpy}
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Price Change</p>
                      <p className={`text-lg font-bold ${getTrendColor(trendsData.trend)}`}>
                        {trendsData.price_change_percent > 0 ? '+' : ''}
                        {trendsData.price_change_percent}%
                      </p>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                      <p className="text-sm text-gray-600 dark:text-gray-400">Trend</p>
                      <p className={`text-lg font-bold ${getTrendColor(trendsData.trend)}`}>
                        {getTrendIcon(trendsData.trend)} {trendsData.trend}
                      </p>
                    </div>
                  </div>

                  {/* Price History */}
                  {trendsData.price_history && trendsData.price_history.length > 0 && (
                    <div>
                      <h4 className="text-md font-medium text-gray-900 dark:text-white mb-2">
                        Price History ({trendsData.data_points} data points)
                      </h4>
                      <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg max-h-64 overflow-y-auto">
                        <div className="space-y-2">
                          {trendsData.price_history.slice(0, 10).map((point: any, index: number) => (
                            <div key={index} className="flex justify-between items-center">
                              <span className="text-sm text-gray-600 dark:text-gray-400">
                                {new Date(point.date).toLocaleDateString()}
                              </span>
                              <span className="text-sm font-medium text-gray-900 dark:text-white">
                                ¥{point.price_jpy}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-gray-600 dark:text-gray-400 text-center py-4">
                  {trendsData?.error || 'No price trend data available'}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default PriceTrackerPage