import React from 'react'
import { 
  CurrencyDisplay, 
  CurrencyConverter, 
  DailyChanges,
  ExchangeRateDisplay,
  TranslationComponent
} from './CurrencyComponents'

// Sample data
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

// CurrencyDisplay Stories
export const SingleCurrency = (args: any) => (
  <CurrencyDisplay {...args} />
)

SingleCurrency.args = {
  prices: samplePrices,
  primaryCurrency: 'MYR',
  showAllCurrencies: false,
  showChange: true,
  dailyChange: sampleDailyChange,
  size: 'md'
}

export const AllCurrencies = (args: any) => (
  <CurrencyDisplay {...args} />
)

AllCurrencies.args = {
  prices: samplePrices,
  showAllCurrencies: true,
  showChange: true,
  dailyChange: sampleDailyChange,
  size: 'md'
}

// CurrencyConverter Story
export const Converter = () => (
  <CurrencyConverter />
)

// DailyChanges Story
export const DailyPriceChanges = () => (
  <DailyChanges limit={10} />
)

// ExchangeRateDisplay Story
export const ExchangeRates = () => (
  <ExchangeRateDisplay baseCurrency="USD" />
)

// TranslationComponent Story
export const Translation = () => (
  <TranslationComponent 
    text="ピカチュウ" 
    sourceLanguage="ja" 
    targetLanguage="en" 
  />
)