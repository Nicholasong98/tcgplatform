import React, { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import CurrencyComponents from '../currency/CurrencyComponents'

// Destructure the components we need
const { CurrencyDisplay, DailyChanges } = CurrencyComponents

interface CardTranslations {
  name_en?: string
  name_jp?: string
  rarity_en?: string
  set_name_en?: string
  description_en?: string
}

interface CardDetails {
  id: number
  uuid: string
  name_jp: string
  name_en?: string
  card_id: string
  set_name?: string
  rarity?: string
  card_type?: string
  attribute?: string
  level?: number
  attack?: number
  defense?: number
  description?: string
  image_url?: string
  condition: string
  language: string
  price_jpy: number
  price_myr: number
  last_price_update?: string
  is_foil: boolean
  is_first_edition: boolean
  translations?: CardTranslations
  prices?: {
    USD: number
    MYR: number
    JPY: number
  }
  daily_change?: {
    change_jpy: number
    change_percent: number
    trend: 'up' | 'down' | 'stable'
    previous_price: number
    current_price: number
  }
}

interface EnhancedCardDetailsProps {
  cardId: number
  showPriceHistory?: boolean
  showTranslations?: boolean
  language?: 'en' | 'ms' | 'ja'
}

const languageNames = {
  en: 'English',
  ms: 'Bahasa Malaysia',
  ja: '日本語'
}

const interfaceTranslations = {
  en: {
    cardDetails: 'Card Details',
    cardName: 'Card Name',
    set: 'Set',
    rarity: 'Rarity',
    condition: 'Condition',
    cardType: 'Card Type',
    attribute: 'Attribute',
    level: 'Level',
    attack: 'Attack',
    defense: 'Defense',
    description: 'Description',
    currentPrice: 'Current Price',
    dailyChange: 'Daily Change',
    priceHistory: 'Price History',
    language: 'Language',
    foil: 'Foil',
    firstEdition: 'First Edition',
    lastUpdated: 'Last Updated',
    translations: 'Translations',
    showIn: 'Show in',
    loading: 'Loading...',
    error: 'Error loading card details',
    notAvailable: 'Not Available'
  },
  ms: {
    cardDetails: 'Butiran Kad',
    cardName: 'Nama Kad',
    set: 'Set',
    rarity: 'Kekerapan',
    condition: 'Keadaan',
    cardType: 'Jenis Kad',
    attribute: 'Atribut',
    level: 'Tahap',
    attack: 'Serangan',
    defense: 'Pertahanan',
    description: 'Keterangan',
    currentPrice: 'Harga Semasa',
    dailyChange: 'Perubahan Harian',
    priceHistory: 'Sejarah Harga',
    language: 'Bahasa',
    foil: 'Foil',
    firstEdition: 'Edisi Pertama',
    lastUpdated: 'Kemaskini Terakhir',
    translations: 'Terjemahan',
    showIn: 'Tunjuk dalam',
    loading: 'Memuat...',
    error: 'Ralat memuatkan butiran kad',
    notAvailable: 'Tidak Tersedia'
  },
  ja: {
    cardDetails: 'カード詳細',
    cardName: 'カード名',
    set: 'セット',
    rarity: 'レアリティ',
    condition: 'コンディション',
    cardType: 'カードタイプ',
    attribute: '属性',
    level: 'レベル',
    attack: '攻撃力',
    defense: '守備力',
    description: '説明',
    currentPrice: '現在価格',
    dailyChange: '日次変動',
    priceHistory: '価格履歴',
    language: '言語',
    foil: 'フォイル',
    firstEdition: '初版',
    lastUpdated: '最終更新',
    translations: '翻訳',
    showIn: '表示言語',
    loading: '読み込み中...',
    error: 'カード詳細の読み込みエラー',
    notAvailable: '利用不可'
  }
}

export const EnhancedCardDetails: React.FC<EnhancedCardDetailsProps> = ({
  cardId,
  showPriceHistory = true,
  showTranslations = true,
  language = 'en'
}) => {
  const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'ms' | 'ja'>(language)
  const [showAllTranslations, setShowAllTranslations] = useState(false)

  const t = interfaceTranslations[selectedLanguage]

  // Fetch card details with multi-currency prices
  const { data: cardData, isLoading: cardLoading, error: cardError } = useQuery({
    queryKey: ['card-details', cardId],
    queryFn: () => fetch(`/api/currency/card/${cardId}/prices`).then(res => res.json()),
    refetchInterval: 300000, // 5 minutes
  })

  // Fetch translations if requested
  const { data: translationData, isLoading: translationLoading } = useQuery({
    queryKey: ['card-translations', cardId],
    queryFn: () => fetch(`/api/currency/translate/card/${cardId}`).then(res => res.json()),
    enabled: showTranslations,
  })

  // Fetch card basic info
  const { data: basicCardData } = useQuery({
    queryKey: ['card-basic', cardId],
    queryFn: () => fetch(`/api/cards/${cardId}`).then(res => res.json()),
  })

  if (cardLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
            <div className="space-y-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (cardError || !cardData) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
        <div className="text-center text-red-600">
          <p>{t.error}</p>
        </div>
      </div>
    )
  }

  const card = basicCardData?.card
  const translations = translationData?.translated
  const displayCard = { ...card, ...cardData }

  const getDisplayName = () => {
    if (selectedLanguage === 'ja') return card?.name_jp
    if (selectedLanguage === 'ms') return translations?.name_en || card?.name_en || card?.name_jp
    return translations?.name_en || card?.name_en || card?.name_jp
  }

  const getDisplaySet = () => {
    if (selectedLanguage === 'ja') return card?.set_name
    return translations?.set_name_en || card?.set_name
  }

  const getDisplayRarity = () => {
    if (selectedLanguage === 'ja') return card?.rarity
    return translations?.rarity_en || card?.rarity
  }

  const getDisplayDescription = () => {
    if (selectedLanguage === 'ja') return card?.description
    return translations?.description_en || card?.description
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
      {/* Header with Language Selector */}
      <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4 border-b border-gray-200 dark:border-gray-600">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {t.cardDetails}
          </h2>
          
          {showTranslations && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {t.showIn}:
              </span>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as 'en' | 'ms' | 'ja')}
                className="text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                {Object.entries(languageNames).map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Card Image and Basic Info */}
          <div className="space-y-4">
            <div className="relative">
              <img
                src={card?.image_url || '/placeholder-card.png'}
                alt={getDisplayName()}
                className="w-full max-w-sm mx-auto rounded-lg shadow-md"
              />
              
              {/* Special Indicators */}
              <div className="absolute top-2 right-2 space-y-1">
                {card?.is_foil && (
                  <span className="inline-block px-2 py-1 bg-yellow-500 text-white text-xs rounded-full">
                    {t.foil}
                  </span>
                )}
                {card?.is_first_edition && (
                  <span className="inline-block px-2 py-1 bg-purple-500 text-white text-xs rounded-full">
                    {t.firstEdition}
                  </span>
                )}
              </div>
            </div>

            {/* Price Information */}
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                {t.currentPrice}
              </h3>
              
              <CurrencyDisplay
                prices={cardData.prices || { USD: 0, MYR: card?.price_myr || 0, JPY: card?.price_jpy || 0 }}
                showAllCurrencies={true}
                showChange={true}
                dailyChange={cardData.daily_change}
                size="lg"
              />
              
              {cardData.last_updated && (
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {t.lastUpdated}: {new Date(cardData.last_updated).toLocaleString()}
                </p>
              )}
            </div>
          </div>

          {/* Card Details */}
          <div className="space-y-6">
            {/* Basic Information */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {t.cardName}
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t.cardName}:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {getDisplayName()}
                  </span>
                </div>
                
                {card?.card_id && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">ID:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {card.card_id}
                    </span>
                  </div>
                )}
                
                {getDisplaySet() && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">{t.set}:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {getDisplaySet()}
                    </span>
                  </div>
                )}
                
                {getDisplayRarity() && (
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">{t.rarity}:</span>
                    <span className="font-medium text-gray-900 dark:text-white">
                      {getDisplayRarity()}
                    </span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t.condition}:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {card?.condition}
                  </span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t.language}:</span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {card?.language}
                  </span>
                </div>
              </div>
            </div>

            {/* Game Stats (if available) */}
            {(card?.card_type || card?.attribute || card?.level || card?.attack || card?.defense) && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Game Statistics
                </h3>
                
                <div className="grid grid-cols-2 gap-4">
                  {card?.card_type && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{t.cardType}</span>
                      <p className="font-medium text-gray-900 dark:text-white">{card.card_type}</p>
                    </div>
                  )}
                  
                  {card?.attribute && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{t.attribute}</span>
                      <p className="font-medium text-gray-900 dark:text-white">{card.attribute}</p>
                    </div>
                  )}
                  
                  {card?.level && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{t.level}</span>
                      <p className="font-medium text-gray-900 dark:text-white">{card.level}</p>
                    </div>
                  )}
                  
                  {card?.attack && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{t.attack}</span>
                      <p className="font-medium text-gray-900 dark:text-white">{card.attack}</p>
                    </div>
                  )}
                  
                  {card?.defense && (
                    <div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{t.defense}</span>
                      <p className="font-medium text-gray-900 dark:text-white">{card.defense}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Description */}
            {getDisplayDescription() && (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {t.description}
                </h3>
                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                  {getDisplayDescription()}
                </p>
              </div>
            )}

            {/* All Translations Toggle */}
            {showTranslations && translations && (
              <div>
                <button
                  onClick={() => setShowAllTranslations(!showAllTranslations)}
                  className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                >
                  {showAllTranslations ? 'Hide' : 'Show'} {t.translations}
                </button>
                
                {showAllTranslations && (
                  <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="space-y-2">
                      {translations.name_en && (
                        <div>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">English:</span>
                          <p className="text-gray-900 dark:text-white">{translations.name_en}</p>
                        </div>
                      )}
                      {card?.name_jp && (
                        <div>
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Japanese:</span>
                          <p className="text-gray-900 dark:text-white">{card.name_jp}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Price History Chart (placeholder for now) */}
        {showPriceHistory && (
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {t.priceHistory}
            </h3>
            <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                Price history chart will be displayed here
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default EnhancedCardDetails