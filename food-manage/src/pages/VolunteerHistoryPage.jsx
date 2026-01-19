import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { API_BASE } from '../config/apiConfig'

function VolunteerHistoryPage() {
  const [completedDeliveries, setCompletedDeliveries] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  // Fetch completed deliveries
  const fetchCompletedDeliveries = async () => {
    try {
      setLoading(true)
      setError('')
      const fetchTasks = async () => {
        const response = await fetch(`${API_BASE}/volunteer/tasks`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })

        const data = await response.json()

        if (response.ok) return data

        // Fallback to legacy endpoint if primary is missing
        if (response.status === 404) {
          const legacyResp = await fetch(`${API_BASE}/donations/volunteer/assigned`, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          })

          const legacyData = await legacyResp.json()
          if (!legacyResp.ok) {
            throw new Error(legacyData.message || 'Failed to load delivery history')
          }

          const tasks = (legacyData.donations || []).map(donation => ({
            _id: donation?._id,
            foodDetails: {
              name: donation?.foodName,
              category: donation?.category,
              quantity: donation?.quantity
            },
            ngo: donation?.ngo || {},
            deliveryTime: donation?.deliveryTime,
            pickupTime: donation?.pickupTime,
            priority: donation?.priority || donation?.priorityLevel || 'Low',
            createdAt: donation?.createdAt,
            status: donation?.status || 'accepted'
          }))

          return { tasks }
        }

        throw new Error(data.message || 'Failed to load delivery history')
      }

      const data = await fetchTasks()

      // Filter only delivered donations and convert to display format
      const deliveredTasks = (data.tasks || [])
        .filter(task => task.status === 'delivered')
        .map(task => ({
          _id: task._id,
          foodName: task.foodDetails?.name,
          category: task.foodDetails?.category,
          quantity: task.foodDetails?.quantity,
          ngo: { name: task.ngo?.name, email: task.ngo?.email },
          deliveryTime: task.deliveryTime,
          pickupTime: task.pickupTime,
          priorityLevel: task.priority,
          createdAt: task.createdAt
        }))

      setCompletedDeliveries(deliveredTasks)
    } catch (err) {
      setError(err.message || 'Unable to load delivery history')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchCompletedDeliveries()
    } else {
      setError('Please log in to view delivery history')
      setLoading(false)
    }
  }, [token])

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  // Calculate impact metrics
  const totalDeliveries = completedDeliveries.length
  const thisMonthDeliveries = completedDeliveries.filter(d => {
    const deliveryDate = new Date(d.deliveryTime)
    const now = new Date()
    return deliveryDate.getMonth() === now.getMonth() && 
           deliveryDate.getFullYear() === now.getFullYear()
  }).length

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/volunteer-dashboard')}
              className="text-blue-600 hover:text-blue-700 font-medium mb-4 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Delivery History</h1>
                <p className="text-gray-600">Your completed deliveries and impact</p>
              </div>
              <button
                onClick={() => fetchCompletedDeliveries()}
                disabled={loading}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Refresh
              </button>
            </div>
          </div>

          {loading && (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading delivery history...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {!loading && !error && completedDeliveries.length === 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
              <svg className="mx-auto h-12 w-12 text-blue-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-lg font-medium text-blue-800 mb-2">No Completed Deliveries Yet</p>
              <p className="text-blue-600">Your completed deliveries will appear here once you mark tasks as delivered.</p>
            </div>
          )}

          {!loading && !error && completedDeliveries.length > 0 && (
            <>
              {/* Impact Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium mb-1">Total Deliveries</p>
                      <p className="text-4xl font-bold">{totalDeliveries}</p>
                      <p className="text-green-100 text-sm mt-2">All time completions</p>
                    </div>
                    <div className="bg-white bg-opacity-20 rounded-full p-3">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                        <path fillRule="evenodd" d="M4 5a2 2 0 012-2 3 3 0 003 3h2a3 3 0 003-3 2 2 0 012 2v11a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm9.707 5.707a1 1 0 00-1.414-1.414L9 12.586l-1.293-1.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-lg p-6 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium mb-1">This Month</p>
                      <p className="text-4xl font-bold">{thisMonthDeliveries}</p>
                      <p className="text-blue-100 text-sm mt-2">Recent contributions</p>
                    </div>
                    <div className="bg-white bg-opacity-20 rounded-full p-3">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Delivery List */}
              <div className="space-y-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Completed Deliveries</h2>
                
                {completedDeliveries.map((delivery) => (
                  <div key={delivery._id} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-800">{delivery.foodName}</h3>
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-200 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            Delivered
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{delivery.category} • {delivery.quantity}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                      <div>
                        <p className="text-sm text-gray-600 mb-1">Delivery Time</p>
                        <p className="text-gray-800 font-medium">{formatDateTime(delivery.deliveryTime)}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">NGO</p>
                        <p className="text-gray-800 font-medium">{delivery.ngo.name}</p>
                        <p className="text-xs text-gray-500">{delivery.ngo.email}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-600 mb-1">Pickup Time</p>
                        <p className="text-gray-800 font-medium">{formatDateTime(delivery.pickupTime)}</p>
                      </div>
                    </div>

                    {/* Impact Summary */}
                    <div className="pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-2 text-sm">
                        <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                        </svg>
                        <span className="text-gray-700 font-medium">Impact:</span>
                        <span className="text-gray-600">
                          Successfully delivered {delivery.quantity} of {delivery.category.toLowerCase()} to {delivery.ngo.name}, helping them serve those in need
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default VolunteerHistoryPage
