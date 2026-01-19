import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { validateTasksBeforeRender, enrichTaskWithDefaults } from '../services/aiFieldValidator'
import { getVolunteerTasksWithAI } from '../services/donationService'
import PriorityBadge from '../components/PriorityBadge'
import SpoilageWarning from '../components/SpoilageWarning'
import DeliveryETABadge from '../components/DeliveryETABadge'
import { API_BASE } from '../config/apiConfig'
import apiClient from '../api/axios'

function VolunteerDashboard() {
  const navigate = useNavigate()
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedbackMessages, setFeedbackMessages] = useState({})
  const [updatingStatus, setUpdatingStatus] = useState({}) // Track which donations are being updated

  const token = localStorage.getItem('token')

  // Fetch assigned donations with AI fields or fallback assignments endpoint
  const fetchAssignedDonations = async () => {
    try {
      setLoading(true)
      setError('')

      let data
      try {
        const res = await apiClient.get('/volunteer/assignments')
        data = { tasks: res.data?.pickups || [] }
      } catch (err) {
        if (err?.response?.status === 404) {
          data = await getVolunteerTasksWithAI()
        } else {
          throw err
        }
      }

      // Validate API response for AI fields BEFORE processing (best effort)
      const validation = validateTasksBeforeRender(data.tasks || [], 'getVolunteerTasks')
      if (!validation.allValid) {
        console.warn('[VolunteerDashboard] Missing AI fields in tasks:', validation.invalidTasks)
      }

      // Convert tasks to donations format and enrich with defaults if needed
      const formattedDonations = (data?.tasks || []).map((task) => {
        const isAssignmentShape = task.foodName && !task.foodDetails
        const enrichedTask = isAssignmentShape ? task : enrichTaskWithDefaults(task)

        const foodDetails = isAssignmentShape ? {
          name: task.foodName,
          quantity: task.quantity,
          category: task.category || 'N/A'
        } : enrichedTask?.foodDetails

        return {
          _id: enrichedTask?._id || '',
          foodName: foodDetails?.name || 'Unknown Food',
          category: foodDetails?.category || 'N/A',
          quantity: foodDetails?.quantity || 'N/A',
          pickupAddress: enrichedTask?.pickupAddress && 
                         enrichedTask.pickupAddress !== 'No address provided' && 
                         enrichedTask.pickupAddress !== 'Address not available' 
                         ? enrichedTask.pickupAddress 
                         : null,
          donor: {
            name: enrichedTask?.donor?.name || 'Anonymous',
            email: enrichedTask?.donor?.email || '',
            phone: enrichedTask?.donor?.phone || ''
          },
          ngo: {
            name: enrichedTask?.ngo?.name || enrichedTask?.ngo?.organizationName || 'Unknown NGO',
            email: enrichedTask?.ngo?.email || ''
          },
          priority: enrichedTask?.priority || 'Low',
          priorityLevel: enrichedTask?.priority || 'Low',
          priorityReason: enrichedTask?.priorityReason || '',
          spoilageRisk: enrichedTask?.spoilageRisk || 'Low',
          remainingHours: enrichedTask?.remainingHours ?? 0,
          estimatedDeliveryTime: enrichedTask?.estimatedDeliveryTime ?? 0,
          status: enrichedTask?.status || 'accepted',
          pickupStatus: enrichedTask?.pickupStatus || 'pending',
          pickupTime: enrichedTask?.pickupTime || null,
          deliveryTime: enrichedTask?.deliveryTime || null,
          createdAt: enrichedTask?.createdAt || new Date().toISOString()
        }
      })

      const activeDonations = formattedDonations.filter(donation => donation.status !== 'delivered')

      const priorityRank = { High: 0, Medium: 1, Low: 2 }
      activeDonations.sort((a, b) => {
        const aRank = priorityRank[a?.priority] ?? 3
        const bRank = priorityRank[b?.priority] ?? 3
        if (aRank !== bRank) return aRank - bRank
        return (a?.remainingHours ?? Infinity) - (b?.remainingHours ?? Infinity)
      })

      setDonations(activeDonations)
    } catch (err) {
      setError(err.message || 'Unable to load assigned tasks')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      fetchAssignedDonations()
    } else {
      setError('Please log in to view assigned donations')
      setLoading(false)
    }
  }, [token])

  // Update donation status
  const updateStatus = async (donationId, newStatus) => {
    // Prevent multiple clicks
    if (updatingStatus[donationId]) {
      return
    }

    try {
      setUpdatingStatus((prev) => ({ ...prev, [donationId]: true }))
      setFeedbackMessages((prev) => ({
        ...prev,
        [donationId]: { type: 'info', text: 'Updating status...' }
      }))

      await apiClient.patch(`/donations/${donationId}/status`, { status: newStatus })

      // Update local state immediately for instant UI feedback
      setDonations((prev) => {
        const updated = prev.map((d) =>
          d._id === donationId ? { 
            ...d, 
            status: newStatus,
            pickupStatus: newStatus === 'picked_up' ? 'picked_up' : newStatus === 'delivered' ? 'delivered' : d.pickupStatus,
            pickupTime: newStatus === 'picked_up' ? new Date().toISOString() : d.pickupTime,
            deliveryTime: newStatus === 'delivered' ? new Date().toISOString() : d.deliveryTime,
            // recompute ETA client-side: picked_up -> 45m, accepted -> 120m
            estimatedDeliveryTime: newStatus === 'delivered' ? 0 : (newStatus === 'picked_up' ? 45 : 120)
          } : d
        )
        // If delivered, remove from active list immediately
        return updated.filter(d => d.status !== 'delivered')
      })

      setFeedbackMessages((prev) => ({
        ...prev,
        [donationId]: { type: 'success', text: 'Status updated successfully!' }
      }))

      // Clear feedback after 3 seconds
      setTimeout(() => {
        setFeedbackMessages((prev) => {
          const updated = { ...prev }
          delete updated[donationId]
          return updated
        })
      }, 3000)

    } catch (err) {
      const message = err?.response?.data?.message || err.message || 'Failed to update status'
      setFeedbackMessages((prev) => ({
        ...prev,
        [donationId]: { type: 'error', text: message }
      }))
    } finally {
      setUpdatingStatus((prev) => ({ ...prev, [donationId]: false }))
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'bg-blue-100 text-blue-800'
      case 'picked_up':
        return 'bg-amber-100 text-amber-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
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

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">
                Volunteer Dashboard
              </h1>
              <p className="text-gray-600">Manage your assigned pickup and delivery tasks</p>
            </div>
            <button
              onClick={() => navigate('/volunteer/history')}
              className="px-6 py-3 bg-white border-2 border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              View History
            </button>
          </div>

          {loading && (
            <div className="text-center py-12">
              <p className="text-gray-600">Loading assigned donations...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {!loading && !error && donations.length === 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
              <svg className="mx-auto h-12 w-12 text-blue-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <p className="text-lg font-medium text-blue-800 mb-2">No Tasks Assigned Yet</p>
              <p className="text-blue-600">You don't have any pickup tasks at the moment. Check back later!</p>
            </div>
          )}

          {!loading && !error && donations.length > 0 && (
            <>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-8">
                <div className="flex items-center justify-between">
                  <p className="text-purple-800">
                    Assigned Tasks: <span className="font-semibold">{donations.length}</span>
                  </p>
                  <div className="flex gap-4 text-sm">
                    <span className="text-purple-700">
                      Pending: <span className="font-semibold">{donations.filter(d => d.status === 'accepted').length}</span>
                    </span>
                    <span className="text-amber-700">
                      In Progress: <span className="font-semibold">{donations.filter(d => d.status === 'picked_up').length}</span>
                    </span>
                    <span className="text-green-700">
                      Completed: <span className="font-semibold">{donations.filter(d => d.status === 'delivered').length}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {donations.map((donation) => {
                  const feedback = feedbackMessages[donation?._id]
                  
                  return (
                    <div key={donation?._id || Math.random()} className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
                      {/* Priority Badge */}
                      <div className="flex items-start justify-between mb-4">
                        <h3 className="text-xl font-bold text-gray-800">{donation?.foodName || 'Unknown Food'}</h3>
                        <div className="group relative">
                          <PriorityBadge priority={donation?.priorityLevel || donation?.priority || 'Low'} />
                          {/* Tooltip with AI Reason */}
                          {donation?.priorityReason && (
                            <div className="absolute right-0 mt-1 w-48 hidden group-hover:block bg-gray-900 text-white text-xs rounded-lg p-2 z-10 shadow-lg whitespace-normal">
                              <p className="font-semibold mb-1">AI Reason:</p>
                              <p>{donation.priorityReason}</p>
                              <div className="absolute bottom-full right-3 transform translate-y-1 w-2 h-2 bg-gray-900 rotate-45"></div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {/* Spoilage Warning Alert */}
                        <div className="col-span-full">
                          <SpoilageWarning 
                            spoilageRisk={donation?.spoilageRisk} 
                            remainingHours={donation?.remainingHours} 
                          />
                        </div>
                        
                        {/* Delivery ETA Badge */}
                        <div className="col-span-full">
                          <DeliveryETABadge estimatedDeliveryTime={donation?.estimatedDeliveryTime} />
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">Quantity</p>
                          <p className="text-gray-800 font-medium">{donation?.quantity || 'N/A'}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">Category</p>
                          <p className="text-gray-800 font-medium">{donation?.category || 'N/A'}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">Pickup Status</p>
                          <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(donation?.status)}`}>
                            {donation?.status?.replace('_', ' ').toUpperCase() || 'N/A'}
                          </span>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">Created</p>
                          <p className="text-gray-800 font-medium">{formatDate(donation?.createdAt)}</p>
                        </div>
                      </div>

                      {/* Pickup Location - Highlighted */}
                      {donation?.pickupAddress ? (
                        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-sm text-blue-600 font-medium mb-1">📍 Pickup Location</p>
                          <p className="text-gray-800 font-medium">{donation.pickupAddress}</p>
                          <a
                            className="text-sm text-green-700 font-semibold mt-2 inline-flex items-center gap-1 hover:text-green-800"
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(donation.pickupAddress)}`}
                            target="_blank"
                            rel="noreferrer"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            View on Google Maps
                          </a>
                          {donation.donor?.phone && (
                            <p className="text-sm text-gray-600 mt-2">
                              Donor Contact: <span className="font-medium">{donation.donor.phone}</span>
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                          <p className="text-sm text-yellow-800 font-medium mb-1">⚠️ Pickup Location</p>
                          <p className="text-gray-700">No address provided by donor. Please contact the NGO for pickup details.</p>
                          {donation.ngo?.name && (
                            <p className="text-sm text-gray-600 mt-2">
                              NGO: <span className="font-medium">{donation.ngo.name}</span>
                            </p>
                          )}
                        </div>
                      )}

                      {/* AI Image-based Decision */}
                      {(donation.priorityReason || donation.foodName) && (
                        <div className="mt-4 p-3 bg-slate-50 border border-slate-200 rounded-lg">
                          <p className="text-sm text-slate-700 font-semibold mb-1">AI Decision</p>
                          <div className="text-sm text-slate-700 space-y-1">
                            {donation.foodName && (
                              <p>
                                <span className="font-medium">Detected Food:</span> {donation.foodName}
                              </p>
                            )}
                            {donation.priorityLevel && (
                              <p>
                                <span className="font-medium">Priority:</span> {donation.priorityLevel}
                              </p>
                            )}
                            {donation.priorityReason && (
                              <p className="text-slate-600">AI detected cooked non-veg food from image — {donation.priorityReason}</p>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 pt-4 border-t border-gray-200">
                        <div>
                          <p className="text-sm text-gray-600 mb-1">Donor</p>
                          <p className="text-gray-800 font-medium">{donation.donor?.name || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{donation.donor?.email || ''}</p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-600 mb-1">NGO</p>
                          <p className="text-gray-800 font-medium">{donation.ngo?.name || 'N/A'}</p>
                          <p className="text-sm text-gray-500">{donation.ngo?.email || ''}</p>
                        </div>
                      </div>

                      {/* Timestamps and AI Estimates */}
                      {(donation.pickupTime || donation.deliveryTime || donation.estimatedDeliveryTime) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 pt-4 border-t border-gray-200">
                          {typeof donation.estimatedDeliveryTime === 'number' && donation.estimatedDeliveryTime > 0 && !donation.deliveryTime && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Estimated Delivery</p>
                              <p className="text-gray-800 font-medium">~{donation.estimatedDeliveryTime < 60 ? `${donation.estimatedDeliveryTime} mins` : `${Math.floor(donation.estimatedDeliveryTime/60)}h ${donation.estimatedDeliveryTime%60}m`}</p>
                            </div>
                          )}
                          {donation.pickupTime && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Picked Up At</p>
                              <p className="text-gray-800 font-medium">{formatDate(donation.pickupTime)}</p>
                            </div>
                          )}
                          {donation.deliveryTime && (
                            <div>
                              <p className="text-sm text-gray-600 mb-1">Delivered At</p>
                              <p className="text-gray-800 font-medium">{formatDate(donation.deliveryTime)}</p>
                            </div>
                          )}
                        </div>
                      )}

                      {feedback && (
                        <div className={`mt-4 text-sm py-2 px-3 rounded-md ${
                          feedback.type === 'success' ? 'bg-green-50 text-green-700' :
                          feedback.type === 'error' ? 'bg-red-50 text-red-700' :
                          'bg-blue-50 text-blue-700'
                        }`}>
                          {feedback.text}
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-3 mt-4">
                        {/* Show "Mark Picked Up" when assigned/accepted */}
                        {(donation.status === 'accepted' || donation.status === 'assigned' || donation.pickupStatus === 'assigned') && (
                          <button
                            onClick={() => updateStatus(donation._id, 'picked_up')}
                            disabled={updatingStatus[donation._id]}
                            className={`flex-1 py-2.5 px-4 font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
                              updatingStatus[donation._id]
                                ? 'bg-blue-300 text-white cursor-not-allowed'
                                : 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500'
                            }`}
                          >
                            {updatingStatus[donation._id] ? 'Updating...' : 'Mark Picked Up'}
                          </button>
                        )}

                        {/* Show "Mark Delivered" button when status is picked_up */}
                        {donation.status === 'picked_up' && (
                          <button
                            onClick={() => updateStatus(donation._id, 'delivered')}
                            disabled={updatingStatus[donation._id]}
                            className={`flex-1 py-2.5 px-4 font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-colors ${
                              updatingStatus[donation._id]
                                ? 'bg-green-300 text-white cursor-not-allowed'
                                : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500'
                            }`}
                          >
                            {updatingStatus[donation._id] ? 'Updating...' : 'Mark Delivered'}
                          </button>
                        )}

                        {/* Show completed state when status is delivered */}
                        {donation.status === 'delivered' && (
                          <div className="flex-1 py-2.5 px-4 bg-gray-100 text-gray-600 font-medium rounded-lg text-center flex items-center justify-center gap-2">
                            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                            <span>Completed</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default VolunteerDashboard
