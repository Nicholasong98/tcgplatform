# Currency Components Documentation

This directory contains React components for handling multi-currency display, conversion, and translation features in the TCG Platform.

## Components

### 1. CurrencyDisplay

Displays prices in multiple currencies with optional daily change indicators.

**Props:**
- `prices`: Object containing prices in different currencies (USD, MYR, JPY)
- `primaryCurrency`: Default currency to display (default: 'MYR')
- `showAllCurrencies`: Whether to show all currencies or just one with selector (default: false)
- `showChange`: Whether to display daily change information (default: false)
- `dailyChange`: Object containing daily change data
- `size`: Display size ('sm', 'md', 'lg') (default: 'md')

**Usage:**
```tsx
import { CurrencyDisplay } from './currency/CurrencyComponents'

const prices = {
  USD: 6.70,
  MYR: 29.70,
  JPY: 1000
}

const dailyChange = {
  change_jpy: 50,
  change_percent: 5.26,
  trend: 'up',
  previous_price: 950,
  current_price: 1000
}

// Single currency display with selector
<CurrencyDisplay 
  prices={prices} 
  primaryCurrency="MYR" 
  showChange={true}
  dailyChange={dailyChange}
/>

// All currencies display
<CurrencyDisplay 
  prices={prices} 
  showAllCurrencies={true}
  showChange={true}
  dailyChange={dailyChange}
/>
```

### 2. CurrencyConverter

A full-featured currency converter component that allows users to convert between supported currencies.

**Props:**
- `onConvert`: Callback function when conversion is performed

**Usage:**
```tsx
import { CurrencyConverter } from './currency/CurrencyComponents'

<CurrencyConverter onConvert={(result) => console.log(result)} />
```

### 3. DailyChanges

Displays a list of cards with their daily price changes, sorted by percentage change.

**Props:**
- `limit`: Maximum number of cards to display (default: 10)

**Usage:**
```tsx
import { DailyChanges } from './currency/CurrencyComponents'

<DailyChanges limit={15} />
```

### 4. ExchangeRateDisplay

Shows current exchange rates for supported currencies.

**Props:**
- `baseCurrency`: Base currency for exchange rates (default: 'USD')

**Usage:**
```tsx
import { ExchangeRateDisplay } from './currency/CurrencyComponents'

<ExchangeRateDisplay baseCurrency="USD" />
```

### 5. TranslationComponent

Provides text translation functionality between supported languages.

**Props:**
- `text`: Text to translate
- `sourceLanguage`: Source language code (default: 'auto')
- `targetLanguage`: Target language code (default: 'en')

**Usage:**
```tsx
import { TranslationComponent } from './currency/CurrencyComponents'

<TranslationComponent 
  text="ピカチュウ" 
  sourceLanguage="ja" 
  targetLanguage="en" 
/>
```

## API Integration

The components use the `apiService` to communicate with the backend currency and translation APIs:

- `getExchangeRates(baseCurrency)`: Get current exchange rates
- `convertCurrency(amount, from, to)`: Convert amount between currencies
- `getDailyChanges(limit, sortBy, order)`: Get daily price changes
- `translateText(text, target, source)`: Translate text between languages
- `getSupportedLanguages()`: Get list of supported languages

## Supported Currencies

- **USD**: US Dollar ($)
- **MYR**: Malaysian Ringgit (RM)
- **JPY**: Japanese Yen (¥)

## Supported Languages

- **en**: English
- **ms**: Bahasa Malaysia
- **ja**: Japanese

## Styling

All components use Tailwind CSS classes and support both light and dark themes through the `dark:` prefix.