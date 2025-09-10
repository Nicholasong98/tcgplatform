import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import apiService from '../../services/api'

interface Currency {
  code: string
  symbol: string
  name: string
}

interface CurrencyPrices {
  USD: number
  MYR: number
  JPY: number
}

interface DailyChange {
  change_jpy: number
  change_percent: number
  trend: 'up' | 'down' | 'stable'
  previous_price: number
  current_price: number
}

interface CurrencyDisplayProps {
  prices: CurrencyPrices
  primaryCurrency?: string
  showAllCurrencies?: boolean
  showChange?: boolean
  dailyChange?: DailyChange
  size?: 'sm' | 'md' | 'lg'
}

const currencies: Currency[] = [
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' }
]

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  prices,
  primaryCurrency = 'MYR',
  showAllCurrencies = false,
  showChange = false,
  dailyChange,
  size = 'md'
}) => {
  const [selectedCurrency, setSelectedCurrency] = useState(primaryCurrency)

  const formatPrice = (amount: number, currencyCode: string): string => {
    const currency = currencies.find(c => c.code === currencyCode)
    if (!currency) return `${amount}`

    // Format based on currency
    if (currencyCode === 'JPY') {
      return `${currency.symbol}${Math.round(amount).toLocaleString()}`
    } else {
      return `${currency.symbol}${amount.toFixed(2)}`
    }
  }

  const getChangeColor = (trend: string): string => {
    switch (trend) {
      case 'up': return 'text-green-600'
      case 'down': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getChangeIcon = (trend: string): string => {
    switch (trend) {
      case 'up': return '↗️'
      case 'down': return '↘️'
      default: return '➡️'
    }
  }

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg'
  }

  if (showAllCurrencies) {
    return (
      <div className={`space-y-2 ${sizeClasses[size]}`}>
        {currencies.map(currency => (
          <div key={currency.code} className="flex justify-between items-center">
            <span className="text-gray-600 dark:text-gray-400">
              {currency.name}:
            </span>
            <span className="font-medium text-gray-900 dark:text-white">
              {formatPrice(prices[currency.code as keyof CurrencyPrices] || 0, currency.code)}
            </span>
          </div>
        ))}
        
        {showChange && dailyChange && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Daily Change:
              </span>
              <div className={`flex items-center space-x-1 ${getChangeColor(dailyChange.trend)}`}>
                <span>{getChangeIcon(dailyChange.trend)}</span>
                <span className="font-medium">
                  {dailyChange.change_percent > 0 ? '+' : ''}
                  {dailyChange.change_percent.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={`flex items-center space-x-2 ${sizeClasses[size]}`}>
      {/* Currency Selector */}
      <select
        value={selectedCurrency}
        onChange={(e) => setSelectedCurrency(e.target.value)}
        className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
      >
        {currencies.map(currency => (
          <option key={currency.code} value={currency.code}>
            {currency.code}
          </option>
        ))}
      </select>

      {/* Price Display */}
      <span className="font-bold text-gray-900 dark:text-white">
        {formatPrice(prices[selectedCurrency as keyof CurrencyPrices] || 0, selectedCurrency)}
      </span>

      {/* Daily Change */}
      {showChange && dailyChange && (
        <div className={`flex items-center space-x-1 ${getChangeColor(dailyChange.trend)}`}>
          <span>{getChangeIcon(dailyChange.trend)}</span>
          <span className="text-sm font-medium">
            {dailyChange.change_percent > 0 ? '+' : ''}
            {dailyChange.change_percent.toFixed(2)}%
          </span>
        </div>
      )}
    </div>
  )
}

interface CurrencyConverterProps {
  onConvert?: (result: any) => void
}

export const CurrencyConverter: React.FC<CurrencyConverterProps> = ({ onConvert }) => {
  const [amount, setAmount] = useState<string>('')
  const [fromCurrency, setFromCurrency] = useState<string>('USD')
  const [toCurrency, setToCurrency] = useState<string>('MYR')
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null)

  // Fetch exchange rates
  const { data: ratesData } = useQuery({
    queryKey: ['exchange-rates', fromCurrency],
    queryFn: () => apiService.getExchangeRates(fromCurrency),
    refetchInterval: 300000, // 5 minutes
  })

  const handleConvert = async () => {
    if (!amount || isNaN(Number(amount))) return

    try {
      const result = await apiService.convertCurrency(Number(amount), fromCurrency, toCurrency)
      setConvertedAmount(result.converted_amount)
      onConvert?.(result)
    } catch (error) {
      console.error('Conversion error:', error)
    }
  }

  useEffect(() => {
    if (amount && ratesData?.rates) {
      const rate = ratesData.rates[toCurrency]
      if (rate) {
        const converted = Number(amount) * rate
        setConvertedAmount(converted)
      }
    }
  }, [amount, fromCurrency, toCurrency, ratesData])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        💱 Currency Converter
      </h3>

      <div className="space-y-4">
        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount..."
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        {/* Currency Selection */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              From
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {currencies.map(currency => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              To
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {currencies.map(currency => (
                <option key={currency.code} value={currency.code}>
                  {currency.code} - {currency.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Convert Button */}
        <button
          onClick={handleConvert}
          disabled={!amount}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Convert
        </button>

        {/* Result */}
        {convertedAmount !== null && (
          <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-center">
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {amount} {fromCurrency} =
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">
                {currencies.find(c => c.code === toCurrency)?.symbol}
                {convertedAmount.toFixed(2)} {toCurrency}
              </div>
              {ratesData?.rates && (
                <div className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  Rate: 1 {fromCurrency} = {ratesData.rates[toCurrency]?.toFixed(4)} {toCurrency}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

interface DailyChangesProps {
  limit?: number
}

export const DailyChanges: React.FC<DailyChangesProps> = ({ limit = 10 }) => {
  const { data: changesData, isLoading } = useQuery({
    queryKey: ['daily-changes', limit],
    queryFn: () => apiService.getDailyChanges(limit),
    refetchInterval: 300000, // 5 minutes
  })

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          📈 Daily Price Changes
        </h3>
        <div className="animate-pulse space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-md">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        📈 Daily Price Changes
      </h3>

      {changesData?.cards && changesData.cards.length > 0 ? (
        <div className="space-y-3">
          {changesData.cards.map((card: any) => (
            <div key={card.card_id} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
              <div className="flex items-center space-x-3">
                <img
                  src={card.image_url || '/placeholder-card.png'}
                  alt={card.name_en || card.name_jp}
                  className="w-12 h-16 object-cover rounded"
                />
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">
                    {card.name_en || card.name_jp}
                  </h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {card.set_name}
                  </p>
                  <CurrencyDisplay
                    prices={card.prices}
                    size="sm"
                    primaryCurrency="MYR"
                  />
                </div>
              </div>
              
              <div className="text-right">
                <div className={`flex items-center space-x-1 ${
                  card.daily_change.trend === 'up' ? 'text-green-600' :
                  card.daily_change.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                }`}>
                  <span>{
                    card.daily_change.trend === 'up' ? '↗️' :
                    card.daily_change.trend === 'down' ? '↘️' : '➡️'
                  }</span>
                  <span className="font-bold">
                    {card.daily_change.change_percent > 0 ? '+' : ''}
                    {card.daily_change.change_percent.toFixed(2)}%
                  </span>
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-500">
                  {card.daily_change.change_jpy > 0 ? '+' : ''}
                  ¥{card.daily_change.change_jpy.toFixed(0)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-600 dark:text-gray-400 text-center py-4">
          No price changes available
        </p>
      )}
    </div>
  )
}

interface ExchangeRateDisplayProps {
  baseCurrency?: string
}

export const ExchangeRateDisplay: React.FC<ExchangeRateDisplayProps> = ({ baseCurrency = 'USD' }) => {
  const { data: ratesData, isLoading } = useQuery({
    queryKey: ['exchange-rates', baseCurrency],
    queryFn: () => apiService.getExchangeRates(baseCurrency),
    refetchInterval: 300000, // 5 minutes
  })

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          💱 Exchange Rates
        </h3>
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-6 bg-gray-200 dark:bg-gray-700 rounded"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        💱 Exchange Rates
      </h3>
      
      {ratesData ? (
        <div className="space-y-3">
          <div className="text-center mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Base: {ratesData.base_currency}
            </p>
          </div>
          
          {Object.entries(ratesData.rates).map(([currency, rate]) => {
            if (['USD', 'MYR', 'JPY'].includes(currency)) {
              return (
                <div key={currency} className="flex justify-between items-center">
                  <span className="font-medium text-gray-900 dark:text-white">
                    1 {ratesData.base_currency} =
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    {(rate as number).toFixed(currency === 'JPY' ? 0 : 4)} {currency}
                  </span>
                </div>
              )
            }
            return null
          })}
          
          <div className="text-xs text-gray-500 dark:text-gray-500 mt-4">
            Last updated: {ratesData.timestamp ? new Date(ratesData.timestamp).toLocaleString() : 'N/A'}
          </div>
        </div>
      ) : (
        <p className="text-gray-600 dark:text-gray-400">Failed to load exchange rates</p>
      )}
    </div>
  )
}

interface TranslationComponentProps {
  text: string
  sourceLanguage?: string
  targetLanguage?: string
}

export const TranslationComponent: React.FC<TranslationComponentProps> = ({ 
  text, 
  sourceLanguage = 'auto', 
  targetLanguage = 'en' 
}) => {
  const [translatedText, setTranslatedText] = useState<string>('')
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const translateText = async () => {
    if (!text) return

    setIsLoading(true)
    setError(null)
    
    try {
      const result = await apiService.translateText(text, targetLanguage, sourceLanguage)
      setTranslatedText(result.translated_text)
    } catch (err) {
      setError('Failed to translate text')
      console.error('Translation error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (text) {
      translateText()
    }
  }, [text, sourceLanguage, targetLanguage])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-md">
      <h4 className="font-medium text-gray-900 dark:text-white mb-2">Translation</h4>
      
      <div className="space-y-3">
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
            Original ({sourceLanguage === 'auto' ? 'Auto' : sourceLanguage.toUpperCase()}):
          </label>
          <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-900 dark:text-white">
            {text}
          </div>
        </div>
        
        <div>
          <label className="block text-sm text-gray-600 dark:text-gray-400 mb-1">
            Translated ({targetLanguage.toUpperCase()}):
          </label>
          {isLoading ? (
            <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded">
              <div className="animate-pulse h-4 bg-gray-200 dark:bg-gray-600 rounded w-3/4"></div>
            </div>
          ) : error ? (
            <div className="p-2 bg-red-50 dark:bg-red-900/20 rounded text-red-600 dark:text-red-400">
              {error}
            </div>
          ) : (
            <div className="p-2 bg-gray-50 dark:bg-gray-700 rounded text-gray-900 dark:text-white">
              {translatedText || 'Translation will appear here...'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default {
  CurrencyDisplay,
  CurrencyConverter,
  DailyChanges,
  ExchangeRateDisplay,
  TranslationComponent
}
