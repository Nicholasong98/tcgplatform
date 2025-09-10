import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import CurrencyComponents from '../components/currency/CurrencyComponents'
import EnhancedCardDetails from '../components/cards/EnhancedCardDetails'
import apiService from '../services/api'

// Destructure the components from the default export
const { 
  CurrencyConverter, 
  DailyChanges, 
  ExchangeRateDisplay,
  TranslationComponent 
} = CurrencyComponents

interface ExchangeRate {
  base_currency: string
  rates: {
    [key: string]: number
  }
  timestamp: string
  supported_currencies: string[]
}

const CurrencyDashboard: React.FC = () => {
  const [selectedCardId, setSelectedCardId] = useState<number | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [translationText, setTranslationText] = useState('')

  // Fetch current exchange rates
  const { data: exchangeRates, isLoading: ratesLoading } = useQuery({
    queryKey: ['exchange-rates', 'USD'],
    queryFn: () => apiService.getExchangeRates('USD'),
    refetchInterval: 300000, // 5 minutes
  })

  // Search for cards
  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['card-search', searchQuery],
    queryFn: () => apiService.searchCards({ q: searchQuery }),
    enabled: searchQuery.length >= 2,
  })

  // Get supported languages
  const { data: languagesData } = useQuery({
    queryKey: ['supported-languages'],
    queryFn: () => apiService.getSupportedLanguages(),
  })

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4 max-w-7xl">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          💰 Currency & Market Dashboard
        </h1>

        {/* Exchange Rates Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <ExchangeRateDisplay baseCurrency="USD" />

          {/* Currency Converter */}
          <CurrencyConverter />

          {/* Supported Languages */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              🌐 Supported Languages
            </h2>
            
            {languagesData?.languages ? (
              <div className="space-y-3">
                {languagesData.languages.map((lang: any) => (
                  <div key={lang.code} className="flex items-center justify-between">
                    <span className="text-gray-900 dark:text-white">
                      {lang.native_name}
                    </span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {lang.code.toUpperCase()}
                    </span>
                  </div>
                ))}
                
                <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-600 dark:text-blue-400">
                    🔄 Auto-translation available for Japanese card names
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-gray-600 dark:text-gray-400">Loading languages...</p>
            )}
          </div>
        </div>

        {/* Daily Changes and Card Search */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Daily Price Changes */}
          <DailyChanges limit={15} />

          {/* Card Search */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              🔍 Search Cards for Details
            </h2>
            
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for a card to view detailed pricing and translations..."
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white mb-4"
            />

            {searchQuery.length >= 2 && (
              <div className="max-h-64 overflow-y-auto">
                {searchLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  </div>
                ) : searchResults?.data && searchResults.data.length > 0 ? (
                  <div className="space-y-2">
                    {searchResults.data.slice(0, 10).map((card: any) => (
                      <div
                        key={card.id}
                        onClick={() => setSelectedCardId(card.id)}
                        className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        <div className="flex items-center space-x-3">
                          <img
                            src={card.image_url || '/placeholder-card.png'}
                            alt={card.name_jp || card.name_en}
                            className="w-10 h-14 object-cover rounded"
                          />
                          <div className="flex-1">
                            <h3 className="font-medium text-gray-900 dark:text-white">
                              {card.name_en || card.name_jp}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              {card.set_name} • {card.rarity}
                            </p>
                            {card.price_myr && (
                              <p className="text-sm font-bold text-green-600">
                                RM{card.price_myr}
                              </p>
                            )}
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

            {searchQuery.length < 2 && (
              <div className="text-center py-8">
                <p className="text-gray-600 dark:text-gray-400">
                  Type at least 2 characters to search for cards
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Card Details */}
        {selectedCardId && (
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                📋 Card Details & Analysis
              </h2>
              <button
                onClick={() => setSelectedCardId(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
              >
                ✕ Close
              </button>
            </div>
            
            <EnhancedCardDetails
              cardId={selectedCardId}
              showPriceHistory={true}
              showTranslations={true}
              language="en"
            />
          </div>
        )}

        {/* Market Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Cards</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {searchResults?.pagination?.total || '---'}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
                <span className="text-2xl">🃏</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Currencies Supported</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {exchangeRates?.supported_currencies?.length || 3}
                </p>
              </div>
              <div className="w-12 h-12 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center">
                <span className="text-2xl">💱</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Languages</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {languagesData?.languages?.length || 3}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
                <span className="text-2xl">🌐</span>
              </div>
            </div>
          </div>
        </div>

        {/* Translation Test Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              🔄 Translation Test
            </h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Enter text to translate (Japanese to English):
              </label>
              <textarea
                value={translationText}
                onChange={(e) => setTranslationText(e.target.value)}
                placeholder="Enter Japanese text to translate..."
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                rows={3}
              />
            </div>
            
            <TranslationComponent 
              text={translationText} 
              sourceLanguage="ja" 
              targetLanguage="en" 
            />
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              📊 Currency Insights
            </h2>
            
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <h3 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  💡 Multi-Currency Pricing
                </h3>
                <p className="text-sm text-blue-700 dark:text-blue-300">
                  All card prices are automatically converted to your preferred currency using real-time exchange rates.
                </p>
              </div>
              
              <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <h3 className="font-medium text-green-800 dark:text-green-200 mb-2">
                  📈 Daily Price Tracking
                </h3>
                <p className="text-sm text-green-700 dark:text-green-300">
                  Track price changes for your favorite cards with daily percentage changes and trend indicators.
                </p>
              </div>
              
              <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                <h3 className="font-medium text-purple-800 dark:text-purple-200 mb-2">
                  🌐 Smart Translations
                </h3>
                <p className="text-sm text-purple-700 dark:text-purple-300">
                  Japanese card names are automatically translated to English with our built-in translation service.
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sample Data Section */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            📋 Sample Data
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Sample Japanese Card Names:
              </h3>
              <div className="space-y-2">
                {[
                  'ピカチュウ',
                  'リザードン',
                  'フシギダネ',
                  'ゼニガメ',
                  'イーブイ'
                ].map((name, index) => (
                  <div key={index} className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-gray-900 dark:text-white">{name}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white mb-2">
                Interface in Bahasa Malaysia:
              </h3>
              <div className="space-y-2">
                {[
                  'Dashboard → Papan Pemuka',
                  'Marketplace → Pasaran',
                  'Price Tracker → Penjejak Harga',
                  'Daily Change → Perubahan Harian',
                  'Current Price → Harga Semasa'
                ].map((translation, index) => (
                  <div key={index} className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-sm text-gray-900 dark:text-white">{translation}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CurrencyDashboard