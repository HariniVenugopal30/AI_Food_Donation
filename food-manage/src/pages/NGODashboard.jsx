import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { getNGODonations, acceptDonation, getAllDonationsWithAI } from '../services/donationService'
import { validateTasksBeforeRender, enrichTaskWithDefaults } from '../services/aiFieldValidator'
import PriorityBadge from '../components/PriorityBadge'
import SpoilageWarning from '../components/SpoilageWarning'
import DeliveryETABadge from '../components/DeliveryETABadge'
import { API_BASE } from '../config/apiConfig'

function NGODashboard() {
  const navigate = useNavigate()
  // State management for food donations list
  const [foods, setFoods] = useState([])
  const [volunteers, setVolunteers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  // Track inline feedback messages per food item
  const [feedbackMessages, setFeedbackMessages] = useState({})
  // Track assignment modal state
  const [assigningDonation, setAssigningDonation] = useState(null)
  // Track AI recommendation state
  const [aiRecommendation, setAiRecommendation] = useState(null)
  const [selectedVolunteer, setSelectedVolunteer] = useState(null)

  // Get auth token and user info from localStorage
  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null

  // Fetch all available food donations from backend API
  const fetchFoodDonations = async () => {
    try {
      setLoading(true)
      setError('')
      
      const data = await getAllDonationsWithAI()
      const donations = Array.isArray(data?.donations) ? data.donations : data || []

      // Validate API response for AI fields BEFORE processing
      console.log('[NGODashboard] Validating API response for AI fields...');
      const validation = validateTasksBeforeRender(donations, 'getNGODonations');
      
      if (!validation.allValid) {
        console.error('[NGODashboard] AI Field Validation Failed:', validation);
        console.warn('[NGODashboard] Missing AI fields in donations:', validation.invalidTasks);
      } else {
        console.log('[NGODashboard] ✓ All donations have required AI fields');
      }

      // Enrich donations with default values if fields are missing
      const enrichedDonations = donations.map((donation, index) => {
        return enrichTaskWithDefaults(donation);
      });

      // This simulates AI-based decision making
      // Sort donations by priority level: High → Medium → Low
      // Then by newest first within each priority tier
      const rank = { High: 0, Medium: 1, Low: 2 }
      enrichedDonations.sort((a, b) => {
        const aPriority = a.priority || a.priorityLevel || 'Low';
        const bPriority = b.priority || b.priorityLevel || 'Low';
        const aRank = rank[aPriority] ?? 3
        const bRank = rank[bPriority] ?? 3
        if (aRank !== bRank) return aRank - bRank
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

      setFoods(enrichedDonations)
    } catch (err) {
      setError(err.message || 'Unable to load food donations. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Load food donations when component mounts
  useEffect(() => {
    fetchFoodDonations()
    fetchVolunteers()

    // Auto-refresh every 30 seconds to show real-time status updates
    const refreshInterval = setInterval(() => {
      fetchFoodDonations()
    }, 30000)

    return () => clearInterval(refreshInterval)
  }, [])

  // Fetch all volunteers for assignment with performance metrics
  const fetchVolunteers = async () => {
    try {
      const response = await fetch(`${API_BASE}/auth/volunteers`)
      const data = await response.json()
      setVolunteers(data.volunteers || [])
    } catch (err) {
      console.error('Failed to fetch volunteers:', err)
    }
  }

  // Compute AI recommendation when opening assignment modal
  const openAssignmentModal = async (donationId) => {
    setAssigningDonation(donationId)
    setSelectedVolunteer(null)
    setAiRecommendation(null)

    // Simulate AI recommendation based on volunteer data
    if (volunteers.length > 0) {
      try {
        // Simple scoring: fewer active tasks = better
        const scored = volunteers.map(v => {
          const activeTasks = v.activeTasks || 0
          const avgDeliveryTime = v.avgDeliveryMinutes || 0
          // Workload score (60% weight): fewer tasks = higher score
          const maxTasks = Math.max(...volunteers.map(vol => vol.activeTasks || 0), 1)
          const workloadScore = ((maxTasks - activeTasks) / maxTasks) * 100
          // Performance score (40% weight): faster delivery = higher score
          const maxTime = Math.max(...volunteers.map(vol => vol.avgDeliveryMinutes || 0), 1)
          const performanceScore = avgDeliveryTime > 0 ? ((maxTime - avgDeliveryTime) / maxTime) * 100 : 100
          const confidence = Math.round(workloadScore * 0.6 + performanceScore * 0.4)
          return { ...v, confidence, activeTasks, avgDeliveryTime }
        })

        // Sort by confidence and pick top
        const recommended = scored.sort((a, b) => b.confidence - a.confidence)[0]
        const details = []
        if (recommended.activeTasks === 0) details.push('No active tasks')
        else if (recommended.activeTasks <= 2) details.push(`${recommended.activeTasks} active task(s)`)
        if (recommended.avgDeliveryTime > 0) details.push(`Avg: ${Math.round(recommended.avgDeliveryTime)} min`)
        else details.push('New volunteer')
        if (recommended.confidence >= 85) details.push('Excellent availability')
        else if (recommended.confidence >= 70) details.push('Good fit')

        setAiRecommendation({
          volunteerId: recommended._id,
          volunteerName: recommended.name,
          confidenceScore: recommended.confidence,
          reason: details.join(' | ')
        })
      } catch (err) {
        console.error('Failed to compute recommendation:', err)
      }
    }
  }

  // NGO-specific action: Accept a food donation (changes status from uploaded to accepted)
  const handleAcceptDonation = async (foodId) => {
    if (!token) {
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [foodId]: { type: 'error', text: 'You must be logged in to accept donations.' }
      }))
      return
    }

    try {
      // Show loading feedback
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [foodId]: { type: 'info', text: 'Accepting donation...' }
      }))

      // Call API service to accept donation
      await acceptDonation(foodId)

      // Update the food item in state with new status
      setFoods((prev) => prev.map((food) => 
        food._id === foodId ? { ...food, status: 'accepted', ngo: user?._id || user?.id } : food
      ))

      // Show success feedback
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [foodId]: { type: 'success', text: 'Donation accepted successfully!' }
      }))

      // Clear feedback after 3 seconds
      setTimeout(() => {
        setFeedbackMessages((prev) => {
          const updated = { ...prev }
          delete updated[foodId]
          return updated
        })
      }, 3000)

    } catch (err) {
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [foodId]: { type: 'error', text: err.message || 'Failed to accept donation.' }
      }))
    }
  }

  // NGO: Assign volunteer to accepted donation
  const handleAssignVolunteer = async (donationId, volunteerId) => {
    if (!token) {
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [donationId]: { type: 'error', text: 'You must be logged in to assign volunteers.' }
      }))
      return
    }

    try {
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [donationId]: { type: 'info', text: 'Assigning volunteer...' }
      }))

      const response = await fetch(`${API_BASE}/ngo/assign-volunteer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ donationId, volunteerId })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to assign volunteer')
      }

      // Update donation in state
      setFoods((prev) => prev.map((food) => 
        food._id === donationId ? { ...food, volunteer: volunteerId, assignedVolunteer: volunteerId, pickupStatus: 'assigned' } : food
      ))

      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [donationId]: { type: 'success', text: data.message || 'Volunteer assigned successfully!' }
      }))

      setAssigningDonation(null)

      setTimeout(() => {
        setFeedbackMessages((prev) => {
          const updated = { ...prev }
          delete updated[donationId]
          return updated
        })
      }, 3000)

    } catch (err) {
      setFeedbackMessages((prev) => ({ 
        ...prev, 
        [donationId]: { type: 'error', text: err.message || 'Failed to assign volunteer.' }
      }))
    }
  }

  // Helper: Get priority badge color based on level
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  // Helper: Format status label for display
  const formatStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'uploaded':
        return 'Available'
      case 'accepted':
        return 'Accepted'
      case 'picked_up':
        return 'In Transit'
      case 'delivered':
        return 'Delivered'
      default:
        return status || 'Unknown'
    }
  }

  // Helper: Get status badge color based on current status
  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'uploaded':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'accepted':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'picked_up':
        return 'bg-amber-100 text-amber-800 border-amber-200'
      case 'delivered':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  // Helper: Format date to readable format
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  }

  // Helper: Determine if NGO can accept this donation
  // Rule: Only allow accept action if status is "uploaded"
  const canAcceptDonation = (status) => status?.toLowerCase() === 'uploaded'

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="w-full max-w-7xl mx-auto">
          {/* Page Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  NGO Dashboard
                </h1>
                <p className="text-gray-600 text-base">
                  View and manage available food donations. Accept donations to help distribute food to those in need.
                </p>
              </div>
              <button
                onClick={() => fetchFoodDonations()}
                disabled={loading}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
              <button
                onClick={() => navigate('/ngo/history')}
                className="px-6 py-3 bg-white border-2 border-purple-600 text-purple-600 font-semibold rounded-lg hover:bg-purple-50 transition-colors flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                View History
              </button>
            </div>
          </div>

          {/* Summary Statistics */}
          {!loading && !error && foods.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {/* Total Donations */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Total Donations</p>
                    <p className="text-3xl font-bold text-gray-800">{foods.length}</p>
                  </div>
                  <div className="bg-blue-100 rounded-full p-3">
                    <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Accepted Donations */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Accepted</p>
                    <p className="text-3xl font-bold text-gray-800">{foods.filter(d => d.status === 'accepted').length}</p>
                  </div>
                  <div className="bg-green-100 rounded-full p-3">
                    <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Pending Pickups */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-amber-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Pending Pickups</p>
                    <p className="text-3xl font-bold text-gray-800">{foods.filter(d => d.status === 'picked_up').length}</p>
                  </div>
                  <div className="bg-amber-100 rounded-full p-3">
                    <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Delivered */}
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600 uppercase mb-1">Delivered</p>
                    <p className="text-3xl font-bold text-gray-800">{foods.filter(d => d.status === 'delivered').length}</p>
                  </div>
                  <div className="bg-purple-100 rounded-full p-3">
                    <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
              <p className="text-gray-600 mt-4">Loading available donations...</p>
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && foods.length === 0 && (
            <div className="flex items-center justify-center py-16">
              <div className="text-center max-w-md">
                <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <h3 className="mt-6 text-xl font-semibold text-gray-800">No donations available right now</h3>
                <p className="mt-3 text-base text-gray-600">
                  Check back later or wait for donors to add food donations.
                </p>
              </div>
            </div>
          )}

          {/* Food Donations Grid */}
          {!loading && !error && foods.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {foods.map((food) => {
                const feedback = feedbackMessages[food?._id]
                const isAcceptable = canAcceptDonation(food?.status)
                const isAccepting = feedback?.type === 'info'

                return (
                  <div 
                    key={food?._id || Math.random()} 
                    className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden"
                  >
                    {/* Card Header */}
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-semibold text-gray-800 flex-1">
                          {food?.foodName || 'Unnamed Food'}
                        </h3>
                        {/* Priority Badge */}
                        <PriorityBadge priority={food?.priority || food?.priorityLevel || 'Low'} />
                      </div>
                      
                      {/* AI Reason */}
                      {food?.priorityReason && (
                        <div className="mb-3 p-2 bg-blue-50 border-l-3 border-blue-400 rounded text-sm">
                          <p className="text-xs font-semibold text-blue-800 mb-1">AI Analysis:</p>
                          <p className="text-xs text-blue-700">{food.priorityReason}</p>
                        </div>
                      )}

                      {/* Food Details */}
                      <div className="space-y-3 mb-4">
                        {/* Spoilage Warning */}
                        <SpoilageWarning 
                          spoilageRisk={food?.spoilageRisk} 
                          remainingHours={food?.remainingHours} 
                        />
                        
                        {/* Delivery ETA */}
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
                          <span className="text-gray-500 w-24">Uploaded:</span>
                          <span className="text-gray-800 font-medium">{formatDate(food?.createdAt)}</span>
                        </div>

                        {food?.donor && (
                          <div className="flex items-center text-sm">
                            <span className="text-gray-500 w-24">Donor:</span>
                            <span className="text-gray-800 font-medium">
                              {food.donor.name || food.donor.email || 'Anonymous'}
                            </span>
                          </div>
                        )}

                        {food?.pickupAddress && (
                          <div className="flex items-start text-sm">
                            <span className="text-gray-500 w-24">Pickup:</span>
                            <span className="text-gray-800 font-medium">{food.pickupAddress}</span>
                          </div>
                        )}

                        {/* Status Badge */}
                        <div className="flex items-center text-sm pt-2">
                          <span className="text-gray-500 w-24">Status:</span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(food.status)}`}>
                            {formatStatusLabel(food.status)}
                          </span>
                        </div>
                      </div>

                      {/* Status Timeline Progress */}
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                        <p className="text-xs font-medium text-gray-600 mb-2">Donation Progress</p>
                        <div className="flex items-center justify-between">
                          {/* Uploaded */}
                          <div className="flex flex-col items-center flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              food.status === 'uploaded' || food.status === 'accepted' || food.status === 'picked_up' || food.status === 'delivered'
                                ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-500'
                            }`}>
                              {food.status === 'uploaded' || food.status === 'accepted' || food.status === 'picked_up' || food.status === 'delivered' ? '✓' : '1'}
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Uploaded</span>
                          </div>

                          <div className={`h-0.5 flex-1 ${
                            food.status === 'accepted' || food.status === 'picked_up' || food.status === 'delivered' ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>

                          {/* Accepted */}
                          <div className="flex flex-col items-center flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              food.status === 'accepted' || food.status === 'picked_up' || food.status === 'delivered'
                                ? 'bg-green-500 text-white' : food.status === 'uploaded' ? 'bg-blue-100 text-blue-600' : 'bg-gray-300 text-gray-500'
                            }`}>
                              {food.status === 'accepted' || food.status === 'picked_up' || food.status === 'delivered' ? '✓' : '2'}
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Accepted</span>
                          </div>

                          <div className={`h-0.5 flex-1 ${
                            food.status === 'picked_up' || food.status === 'delivered' ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>

                          {/* Picked Up */}
                          <div className="flex flex-col items-center flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              food.status === 'picked_up' || food.status === 'delivered'
                                ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-500'
                            }`}>
                              {food.status === 'picked_up' || food.status === 'delivered' ? '✓' : '3'}
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Picked Up</span>
                          </div>

                          <div className={`h-0.5 flex-1 ${
                            food.status === 'delivered' ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>

                          {/* Delivered */}
                          <div className="flex flex-col items-center flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              food.status === 'delivered' ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-500'
                            }`}>
                              {food.status === 'delivered' ? '✓' : '4'}
                            </div>
                            <span className="text-xs text-gray-600 mt-1">Delivered</span>
                          </div>
                        </div>
                      </div>

                      {/* Inline Feedback Message */}
                      {feedback && (
                        <div className={`text-sm py-2 px-3 rounded-md mb-3 ${
                          feedback.type === 'success' ? 'bg-green-50 text-green-700' :
                          feedback.type === 'error' ? 'bg-red-50 text-red-700' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {feedback.text}
                        </div>
                      )}

                      {/* Action Button - Only show Accept if status is uploaded/available */}
                      {isAcceptable ? (
                        <button
                          onClick={() => handleAcceptDonation(food._id)}
                          disabled={isAccepting}
                          className={`w-full py-2.5 px-4 font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors duration-200 ${
                            isAccepting
                              ? 'bg-green-300 text-white cursor-not-allowed'
                              : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
                          }`}
                        >
                          {isAccepting ? 'Accepting...' : 'Accept Donation'}
                        </button>
                      ) : food.status === 'accepted' && !food.volunteer ? (
                        <button
                          onClick={() => openAssignmentModal(food._id)}
                          className="w-full py-2.5 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        >
                          Assign Volunteer
                        </button>
                      ) : (
                        <button
                          disabled
                          className="w-full py-2.5 px-4 bg-gray-300 text-gray-500 font-medium rounded-lg cursor-not-allowed"
                        >
                          {food.volunteer ? 'Volunteer Assigned' : food.status === 'picked_up' ? 'In Transit' : food.status === 'delivered' ? 'Delivered' : 'Already Accepted'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Volunteer Assignment Modal with AI Recommendation */}
      {assigningDonation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Assign Volunteer</h3>
            
            {/* AI Recommendation Banner */}
            {aiRecommendation && (
              <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 rounded-lg">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900">🤖 AI Recommended</p>
                    <p className="text-lg font-bold text-blue-900 mt-1">{aiRecommendation.volunteerName}</p>
                    <p className="text-sm text-blue-700 mt-2">{aiRecommendation.reason}</p>
                  </div>
                  <div className="ml-4">
                    <div className="text-right">
                      <p className="text-3xl font-bold text-blue-600">{aiRecommendation.confidenceScore}%</p>
                      <p className="text-xs text-blue-700 font-medium">Confidence</p>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleAssignVolunteer(assigningDonation, aiRecommendation.volunteerId)}
                  className="w-full mt-3 py-2.5 px-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  Accept Recommendation
                </button>
              </div>
            )}

            {/* Divider */}
            {aiRecommendation && <div className="my-4 border-t border-gray-200"></div>}
            <p className="text-xs font-medium text-gray-600 uppercase mb-3">Or Choose Another Volunteer</p>
            
            {volunteers.length === 0 ? (
              <p className="text-gray-600 mb-4">No volunteers available</p>
            ) : (
              <div className="space-y-2 mb-6 max-h-64 overflow-y-auto">
                {volunteers.map((volunteer) => {
                  const isRecommended = aiRecommendation?.volunteerId === volunteer._id
                  return (
                    <button
                      key={volunteer._id}
                      onClick={() => {
                        setSelectedVolunteer(volunteer._id)
                        handleAssignVolunteer(assigningDonation, volunteer._id)
                      }}
                      className={`w-full text-left p-3 border rounded-lg transition-colors ${
                        isRecommended
                          ? 'border-blue-500 bg-blue-50 hover:bg-blue-100'
                          : 'border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-800">{volunteer.name}</p>
                          <p className="text-sm text-gray-500">{volunteer.email}</p>
                          {volunteer.activeTasks !== undefined && (
                            <p className="text-xs text-gray-500 mt-1">Active tasks: {volunteer.activeTasks}</p>
                          )}
                        </div>
                        {isRecommended && (
                          <span className="text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded">RECOMMENDED</span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            )}

            <button
              onClick={() => {
                setAssigningDonation(null)
                setSelectedVolunteer(null)
                setAiRecommendation(null)
              }}
              className="w-full py-2.5 px-4 bg-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </MainLayout>
  )
}

export default NGODashboard
