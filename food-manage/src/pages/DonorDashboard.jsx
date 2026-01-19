import { useEffect, useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { validateTasksBeforeRender, enrichTaskWithDefaults } from '../services/aiFieldValidator'
import PriorityBadge from '../components/PriorityBadge'
import DeliveryETABadge from '../components/DeliveryETABadge'
import apiClient from '../api/axios'

// API endpoint configuration

// Status flow for food donation lifecycle (backend statuses)
const STATUS_FLOW = ['uploaded', 'accepted', 'picked_up', 'delivered']

// Helper function to format status text
const formatStatus = (status) => {
  const statusMap = {
    'uploaded': 'Uploaded',
    'accepted': 'Accepted',
    'picked_up': 'Picked Up',
    'delivered': 'Delivered'
  }
  return statusMap[status] || status
}

// Status badge styling
const statusBadge = {
  uploaded: 'bg-blue-100 text-blue-700 border-blue-200',
  accepted: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  picked_up: 'bg-amber-100 text-amber-700 border-amber-200',
  delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200'
}

// Priority level styling - AI-calculated priority
const priorityBadge = {
  High: 'bg-red-100 text-red-700 border-red-200',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  Low: 'bg-green-100 text-green-700 border-green-200'
}

function DonorDashboard() {
  const navigate = useNavigate()
  
  // State management
  const [donatedFood, setDonatedFood] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Get authentication token and user info from localStorage
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null
  const donorId = user?._id || user?.id

  // Calculate statistics from donations
  const stats = useMemo(() => {
    const total = donatedFood.length
    const delivered = donatedFood.filter(d => d.status === 'delivered').length
    const pending = donatedFood.filter(d => d.status === 'uploaded' || d.status === 'accepted' || d.status === 'picked_up').length

    return { total, delivered, pending }
  }, [donatedFood])

  // Calculate progress percentage based on status
  const progressForStatus = useMemo(() => {
    const map = {}
    STATUS_FLOW.forEach((status, idx) => {
      map[status] = ((idx + 1) / STATUS_FLOW.length) * 100
    })
    return map
  }, [])

  /**
   * Fetch donor-specific food donations from backend API
   * This connects to MongoDB through Express backend
   * Only fetches donations created by the logged-in donor
   */
  const fetchDonorDonations = async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await apiClient.get('/donations/my-donations')
      const donations = data.donations || []

      // Validate API response for AI fields BEFORE processing
      console.log('[DonorDashboard] Validating API response for AI fields...');
      const validation = validateTasksBeforeRender(donations, 'getMyDonations');
      
      if (!validation.allValid) {
        console.error('[DonorDashboard] AI Field Validation Failed:', validation);
        console.warn('[DonorDashboard] Missing AI fields in donations:', validation.invalidTasks);
      } else {
        console.log('[DonorDashboard] ✓ All donations have required AI fields');
      }

      // Enrich donations with default values if fields are missing
      const enrichedDonations = donations.map((donation, index) => {
        return enrichTaskWithDefaults(donation);
      });

      setDonatedFood(enrichedDonations)
    } catch (err) {
      if (err.response) {
        setError(err.response.data?.message || 'Unable to load your donations. Please try again.')
      } else {
        setError('Backend server not reachable')
      }
    } finally {
      setLoading(false)
    }
  }

  // Fetch donations when component mounts
  useEffect(() => {
    if (donorId) {
      fetchDonorDonations()

      // Auto-refresh every 30 seconds to show real-time status updates
      const refreshInterval = setInterval(() => {
        fetchDonorDonations()
      }, 30000)

      return () => clearInterval(refreshInterval)
    } else {
      setError('Please log in to view your donations')
      setLoading(false)
    }
  }, [donorId])

  /**
   * Calculate AI-based priority level for donations
   * 
   * FUTURE AI INTEGRATION:
   * - Will be replaced with real AI service prediction from backend
   * - AI will analyze: food type, freshness, shelf-life, quantity
   * - Backend already has AI fields: aiConfidence, estimatedShelfLife
   * - Priority will come from food.priorityLevel field populated by AI service
   * 
   * CURRENT: Mock logic based on category perishability
   */
  const getAIPriority = (food) => {
    // Prefer backend-provided priority
    if (food.priorityLevel) {
      return food.priorityLevel
    }

    // Fallback mock logic by category
    const highPriorityCategories = ['Vegetables', 'Fruits', 'Milk & Dairy', 'Cooked Meals', 'Veg']
    const mediumPriorityCategories = ['Bread & Bakery', 'Bakery', 'Non-Veg']

    if (highPriorityCategories.includes(food.category)) return 'High'
    if (mediumPriorityCategories.includes(food.category)) return 'Medium'
    return 'Low'
  }

  /**
   * Render status progress bar
   * Shows visual representation of donation lifecycle
   */
  const renderTimeline = (status) => (
    <div className="space-y-2">
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-green-600 transition-all duration-300"
          style={{ width: `${progressForStatus[status] || 33}%` }}
        />
      </div>
      <div className="grid grid-cols-3 text-xs text-gray-500">
        {STATUS_FLOW.map((step) => (
          <span
            key={step}
            className={`text-center ${
              step === status
                ? 'text-green-700 font-semibold'
                : STATUS_FLOW.indexOf(step) < STATUS_FLOW.indexOf(status)
                ? 'text-gray-700'
                : 'text-gray-400'
            }`}
          >
            {formatStatus(step)}
          </span>
        ))}
      </div>
    </div>
  )

  /**
   * Format date to readable string
   */
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">
          {/* Page Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                Donor Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Track your food donations and their delivery status
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => fetchDonorDonations()}
                disabled={loading}
                className="px-4 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
              <button
                onClick={() => navigate('/donor/add')}
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                + Add New Donation
              </button>
              <button
                onClick={() => navigate('/donor/history')}
                className="px-6 py-3 bg-white border-2 border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                View History
              </button>
            </div>
          </div>

          {/* Statistics Cards */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Total Donations */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Total Donations</p>
                    <p className="text-4xl font-bold text-gray-800">{stats.total}</p>
                  </div>
                  <div className="bg-green-100 rounded-full p-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">All time donations made</p>
              </div>

              {/* Delivered Donations */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-emerald-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Delivered</p>
                    <p className="text-4xl font-bold text-gray-800">{stats.delivered}</p>
                  </div>
                  <div className="bg-emerald-100 rounded-full p-4">
                    <svg className="w-8 h-8 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">Successfully delivered to beneficiaries</p>
              </div>

              {/* Pending Donations */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-amber-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Pending</p>
                    <p className="text-4xl font-bold text-gray-800">{stats.pending}</p>
                  </div>
                  <div className="bg-amber-100 rounded-full p-4">
                    <svg className="w-8 h-8 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">Awaiting pickup or in transit</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <p className="text-gray-600 mt-4">Loading your donations...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && donatedFood.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No donations yet</h3>
              <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
                You haven't made any food donations yet. Start making a difference by donating food to those in need.
              </p>
              <button
                onClick={() => navigate('/donor/add')}
                className="mt-6 px-6 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
              >
                Make Your First Donation
              </button>
            </div>
          )}

          {/* Donations Grid */}
          {!loading && !error && donatedFood.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {donatedFood.map((food) => {
                const aiPriority = getAIPriority(food)

                return (
                  <div
                    key={food?._id || Math.random()}
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden border border-gray-200"
                  >
                    {/* Card Header with Priority Badge */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-semibold text-gray-800 flex-1 pr-2">
                          {food?.foodName || 'Unknown Food'}
                        </h3>
                        {/* AI-Calculated Priority Badge (Read-Only) */}
                        <PriorityBadge priority={food?.priority || food?.priorityLevel || aiPriority} />
                      </div>
                      
                      {/* AI Reason - Read Only Display */}
                      {food?.priorityReason && (
                        <div className="mb-3 p-2 bg-blue-50 border-l-3 border-blue-400 rounded text-sm">
                          <p className="text-xs font-semibold text-blue-800 mb-1">AI Analysis:</p>
                          <p className="text-xs text-blue-700">{food.priorityReason}</p>
                        </div>
                      )}

                      {/* Food Details */}
                      <div className="space-y-3 mb-4">
                        {/* Delivery ETA Badge (Read-Only) */}
                        <DeliveryETABadge estimatedDeliveryTime={food?.estimatedDeliveryTime} />
                        
                        <div className="flex items-center text-sm">
                          <span className="text-gray-500 w-24">Category:</span>
                          <span className="text-gray-800 font-medium">{food?.category || 'N/A'}</span>
                        </div>

                        <div className="flex items-center text-sm">
                          <span className="text-gray-500 w-24">Quantity:</span>
                          <span className="text-gray-800 font-medium">{food?.quantity || 'N/A'}</span>
                        </div>

                        <div className="flex items-center text-sm">
                          <span className="text-gray-500 w-24">Donated:</span>
                          <span className="text-gray-800 font-medium">{formatDate(food?.createdAt)}</span>
                        </div>

                        {/* Status Badge */}
                        <div className="flex items-center text-sm pt-2">
                          <span className="text-gray-500 w-24">Status:</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${statusBadge[food?.status] || statusBadge.uploaded}`}>
                            {formatStatus(food?.status)}
                          </span>
                        </div>
                      </div>

                      {/* Status Progress Bar */}
                      <div className="mb-4">
                        <p className="text-xs text-gray-500 mb-2 font-medium">Delivery Progress</p>
                        {renderTimeline(food?.status)}
                      </div>

                      {/* AI Analysis Info (if available) */}
                      {food?.aiAnalysis && (
                        <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                          <p className="text-xs font-medium text-blue-800 mb-1">AI Analysis</p>
                          <div className="text-xs text-blue-700 space-y-1">
                            {food.aiConfidence && (
                              <p>Confidence: {(food.aiConfidence * 100).toFixed(0)}%</p>
                            )}
                            {food.estimatedShelfLife?.estimatedDays && (
                              <p>Shelf Life: ~{food.estimatedShelfLife.estimatedDays} days</p>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Donor Info Notice - No Action Buttons */}
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex justify-between items-center">
                          <p className="text-xs text-gray-600">
                            <span className="font-medium">ℹ️ Status updates:</span> NGOs and volunteers will update the delivery status
                          </p>
                          <button
                            onClick={() => navigate(`/donor/view/${food._id}`)}
                            className="text-xs text-green-600 hover:text-green-700 font-medium"
                          >
                            View Details →
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default DonorDashboard
