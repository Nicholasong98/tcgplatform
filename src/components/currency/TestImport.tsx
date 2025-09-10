import React from 'react'
import CurrencyComponents from './CurrencyComponents'
import { CurrencyDisplay, CurrencyConverter, DailyChanges, ExchangeRateDisplay, TranslationComponent } from './CurrencyComponents'

const TestImport: React.FC = () => {
  return (
    <div>
      <h1>Test Import</h1>
      <p>If this compiles, the imports are working correctly.</p>
    </div>
  )
}

export default TestImport