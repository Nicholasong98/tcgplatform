import React, { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import apiService from '../../services/api'
import Button from '../ui/Button'

interface ImportStatus {
  is_running: boolean
  progress: number
  total_cards: number
  current_stage: string
  results: {
    pokemon_tcg_cards?: number
    tcgdx_cards?: number
    popular_cards?: number
    total_saved?: number
  }
  started_at?: string
  completed_at?: string
  error?: string
}

interface PokemonStats {
  total_cards: number
  pokemon_cards: number
  unique_sets: number
  recent_cards: any[]
  import_status: ImportStatus
}

const PokemonImportManager: React.FC = () => {
  const [importParams, setImportParams] = useState({
    max_pages: 3
  })
  const queryClient = useQueryClient()

  // Fetch Pokemon card statistics
  const { data: stats, isLoading: statsLoading } = useQuery<PokemonStats>({
    queryKey: ['pokemon-stats'],
    queryFn: async () => {
      const response = await fetch('/api/pokemon/cards/stats')
      if (!response.ok) throw new Error('Failed to fetch stats')
      return response.json()
    },
    refetchInterval: 2000 // Refresh every 2 seconds during import
  })

  // Fetch import status
  const { data: importStatus } = useQuery<{status: ImportStatus}>({
    queryKey: ['pokemon-import-status'],
    queryFn: async () => {
      const response = await fetch('/api/pokemon/import/status', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })
      if (!response.ok) throw new Error('Failed to fetch import status')
      return response.json()
    },
    refetchInterval: stats?.import_status?.is_running ? 1000 : 5000,
    enabled: !!localStorage.getItem('auth_token')
  })

  // Start import mutation
  const startImportMutation = useMutation({
    mutationFn: async (params: typeof importParams) => {
      const response = await fetch('/api/pokemon/import/start', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        body: JSON.stringify(params)
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to start import')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pokemon-stats'] })
      queryClient.invalidateQueries({ queryKey: ['pokemon-import-status'] })
    }
  })

  // Stop import mutation
  const stopImportMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/pokemon/import/stop', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        }
      })
      if (!response.ok) throw new Error('Failed to stop import')
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pokemon-stats'] })
      queryClient.invalidateQueries({ queryKey: ['pokemon-import-status'] })
    }
  })

  const handleStartImport = () => {
    startImportMutation.mutate(importParams)
  }

  const handleStopImport = () => {
    stopImportMutation.mutate()
  }

  const currentStatus = importStatus?.status || stats?.import_status

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex items-center space-x-3">
          <span className="text-3xl">⚡</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Pokemon Card Import Manager
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Import Pokemon TCG card data from multiple sources
            </p>
          </div>
        </div>
      </div>

      {/* Current Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 bg-blue-500 rounded-md flex items-center justify-center text-white text-xl">
              🃏
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Cards</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {statsLoading ? '...' : stats?.total_cards || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 bg-yellow-500 rounded-md flex items-center justify-center text-white text-xl">
              ⚡
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pokemon Cards</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {statsLoading ? '...' : stats?.pokemon_cards || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0 w-10 h-10 bg-green-500 rounded-md flex items-center justify-center text-white text-xl">
              📦
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Unique Sets</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {statsLoading ? '...' : stats?.unique_sets || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center">
            <div className={`flex-shrink-0 w-10 h-10 rounded-md flex items-center justify-center text-white text-xl ${
              currentStatus?.is_running ? 'bg-orange-500' : 'bg-gray-500'
            }`}>
              {currentStatus?.is_running ? '🔄' : '⏸️'}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Import Status</p>
              <p className="text-xl font-semibold text-gray-900 dark:text-white">
                {currentStatus?.is_running ? 'Running' : 'Idle'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Import Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Import Controls
        </h2>

        {!currentStatus?.is_running ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Max Pages to Import
              </label>
              <select
                value={importParams.max_pages}
                onChange={(e) => setImportParams({ ...importParams, max_pages: parseInt(e.target.value) })}
                className="w-full md:w-48 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value={1}>1 page (~250 cards)</option>
                <option value={3}>3 pages (~750 cards)</option>
                <option value={5}>5 pages (~1,250 cards)</option>
                <option value={10}>10 pages (~2,500 cards)</option>
              </select>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                More pages = more cards but longer import time
              </p>
            </div>

            <div className="flex space-x-3">
              <Button
                onClick={handleStartImport}
                isLoading={startImportMutation.isPending}
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                <span className="mr-2">🚀</span>
                Start Pokemon Import
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="animate-spin text-2xl">🔄</div>
                <div>
                  <p className="font-medium text-blue-800 dark:text-blue-200">
                    Import in Progress
                  </p>
                  <p className="text-sm text-blue-600 dark:text-blue-300">
                    {currentStatus?.current_stage}
                  </p>
                </div>
              </div>
              
              <div className="mt-3">
                <div className="flex justify-between text-sm text-blue-600 dark:text-blue-300">
                  <span>Progress</span>
                  <span>{currentStatus?.progress}%</span>
                </div>
                <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-2 mt-1">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${currentStatus?.progress || 0}%` }}
                  ></div>
                </div>
              </div>
            </div>

            <Button
              onClick={handleStopImport}
              isLoading={stopImportMutation.isPending}
              variant="danger"
            >
              <span className="mr-2">⏹️</span>
              Stop Import
            </Button>
          </div>
        )}

        {currentStatus?.error && (
          <div className="mt-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-800 dark:text-red-200 font-medium">Import Error</p>
            <p className="text-red-600 dark:text-red-300 text-sm mt-1">
              {currentStatus.error}
            </p>
          </div>
        )}
      </div>

      {/* Import Results */}
      {currentStatus?.results && Object.keys(currentStatus.results).length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Last Import Results
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <p className="text-green-800 dark:text-green-200 font-medium">Pokemon TCG API</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {currentStatus.results.pokemon_tcg_cards || 0}
              </p>
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-blue-800 dark:text-blue-200 font-medium">TCGdx API</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                {currentStatus.results.tcgdx_cards || 0}
              </p>
            </div>

            <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
              <p className="text-purple-800 dark:text-purple-200 font-medium">Popular Cards</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {currentStatus.results.popular_cards || 0}
              </p>
            </div>

            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <p className="text-yellow-800 dark:text-yellow-200 font-medium">Total Imported</p>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {currentStatus.results.total_saved || 0}
              </p>
            </div>
          </div>

          {currentStatus.completed_at && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">
              Completed at: {new Date(currentStatus.completed_at).toLocaleString()}
            </p>
          )}
        </div>
      )}

      {/* Recent Cards Preview */}
      {stats?.recent_cards && stats.recent_cards.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Recently Imported Cards
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {stats.recent_cards.slice(0, 10).map((card) => (
              <div key={card.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 border border-gray-200 dark:border-gray-600">
                {card.image_url && (
                  <img 
                    src={card.image_url} 
                    alt={card.name_en}
                    className="w-full h-32 object-cover rounded-md mb-2"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                )}
                <h3 className="font-medium text-sm text-gray-900 dark:text-white truncate">
                  {card.name_en || card.name_jp}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                  {card.set_name}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {card.rarity}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PokemonImportManager