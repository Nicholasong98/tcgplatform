import React from 'react'
import { CurrencyDisplay, CurrencyConverter, DailyChanges, ExchangeRateDisplay, TranslationComponent } from './components/currency/CurrencyComponents'

const TestPage: React.FC = () => {
  // Sample data for testing
  const samplePrices = {
    USD: 6.70,
    MYR: 29.70,
    JPY: 1000
  }

  const sampleDailyChange = {
    change_jpy: 50,
    change_percent: 5.26,
    trend: 'up' as const,
    previous_price: 950,
    current_price: 1000
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          Component Test Page
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Currency Display Test */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Currency Display
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">Single Currency</h3>
                <CurrencyDisplay 
                  prices={samplePrices}
                  primaryCurrency="MYR"
                  showChange={true}
                  dailyChange={sampleDailyChange}
                />
              </div>
              
              <div>
                <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-2">All Currencies</h3>
                <CurrencyDisplay 
                  prices={samplePrices}
                  showAllCurrencies={true}
                  showChange={true}
                  dailyChange={sampleDailyChange}
                />
              </div>
            </div>
          </div>
          
          {/* Exchange Rate Display Test */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Exchange Rates
            </h2>
            <ExchangeRateDisplay baseCurrency="USD" />
          </div>
          
          {/* Currency Converter Test */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Currency Converter
            </h2>
            <CurrencyConverter />
          </div>
          
          {/* Daily Changes Test */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Daily Price Changes
            </h2>
            <DailyChanges limit={5} />
          </div>
          
          {/* Translation Component Test */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              Translation Component
            </h2>
            <TranslationComponent 
              text="ピカチュウ" 
              sourceLanguage="ja" 
              targetLanguage="en" 
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default TestPage