import { useEffect, useMemo, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { getDonationById } from '../services/api'

const STATUS_LABELS = {
  uploaded: 'Uploaded',
  accepted: 'Accepted by NGO',
  picked_up: 'Picked Up',
  delivered: 'Delivered'
}

const STATUS_FLOW = ['uploaded', 'accepted', 'picked_up', 'delivered']

const PRIORITY_LABELS = {
  High: 'High Priority',
  Medium: 'Medium Priority',
  Low: 'Low Priority'
}

function DonationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [donation, setDonation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDonation = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getDonationById(id)
        setDonation(data?.donation || data)
      } catch (err) {
        setError(err.message || 'Unable to load donation details')
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      loadDonation()
    }
  }, [id])

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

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

  const statusHistory = useMemo(() => {
    if (!donation) return []

    const historyArray = Array.isArray(donation.statusHistory) ? donation.statusHistory : []
    const historyByStatus = historyArray.reduce((acc, entry) => {
      if (entry?.status) acc[entry.status] = entry
      return acc
    }, {})

    // Always include uploaded with createdAt fallback
    const timeline = []
    timeline.push({
      status: 'uploaded',
      timestamp: historyByStatus.uploaded?.timestamp || donation.createdAt,
      updatedBy: historyByStatus.uploaded?.updatedBy || donation?.donor?.name || 'You'
    })

    STATUS_FLOW.slice(1).forEach((status) => {
      if (historyByStatus[status]) {
        timeline.push({
          status,
          timestamp: historyByStatus[status].timestamp,
          updatedBy: historyByStatus[status].updatedBy
        })
      }
    })

    return timeline
  }, [donation])

  const isStatusCompleted = (status) => {
    const currentIndex = STATUS_FLOW.indexOf(donation?.status)
    const checkIndex = STATUS_FLOW.indexOf(status)
    return checkIndex !== -1 && checkIndex <= currentIndex
  }

  const getStatusIcon = (status) => {
    const isCompleted = isStatusCompleted(status)
    const isCurrent = donation?.status === status

    if (isCompleted) {
      return (
        <div className={`flex items-center justify-center w-10 h-10 rounded-full ${isCurrent ? 'bg-green-600' : 'bg-green-500'}`}>
          <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )
    }

    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-300">
        <div className="w-3 h-3 rounded-full bg-gray-500"></div>
      </div>
    )
  }

  if (loading) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gray-50 p-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            <p className="mt-4 text-gray-600">Loading donation...</p>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (error) {
    return (
      <MainLayout>
        <div className="min-h-screen bg-gray-50 p-8">
          <div className="max-w-3xl mx-auto bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            <p className="text-sm">{error}</p>
            <button
              onClick={() => navigate('/donor/history')}
              className="mt-4 inline-flex text-sm text-red-800 underline"
            >
              Back to history
            </button>
          </div>
        </div>
      </MainLayout>
    )
  }

  if (!donation) {
    return null
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/donor')}
              className="text-green-600 hover:text-green-700 font-medium mb-4 flex items-center"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Donation Details</h1>
            <p className="text-gray-600">Track your donation's journey from upload to delivery</p>
          </div>

          {/* Main Content Card */}
          <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6">
            {/* Header Section */}
            <div className="bg-gradient-to-r from-green-600 to-green-700 px-6 py-6">
              <h2 className="text-3xl font-bold text-white mb-2">{donation.foodName}</h2>
              <p className="text-green-100">Donation ID: {donation._id}</p>
            </div>

            {/* Details Section */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">Category</h3>
                    <p className="text-lg text-gray-900 font-semibold">{donation.category}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">Quantity</h3>
                    <p className="text-lg text-gray-900 font-semibold">{donation.quantity}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">Priority</h3>
                    <span className="inline-flex px-3 py-1 rounded-full text-sm font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                      {PRIORITY_LABELS[donation.priorityLevel] || PRIORITY_LABELS.Low}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">Donated On</h3>
                    <p className="text-lg text-gray-900 font-semibold">{formatDate(donation.createdAt)}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 uppercase mb-1">Current Status</h3>
                      <span className="inline-flex px-4 py-2 rounded-full text-sm font-semibold bg-green-100 text-green-800 border border-green-200">
                        {STATUS_LABELS[donation.status]}
                      </span>
                  </div>
                </div>
              </div>

              {/* Pickup Address */}
              <div className="mb-8 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-sm font-medium text-gray-500 uppercase mb-2">Pickup Address</h3>
                <p className="text-gray-900">{donation.pickupAddress}</p>
              </div>

              {/* Status Timeline */}
              <div className="border-t pt-8">
                <h3 className="text-2xl font-bold text-gray-800 mb-6">Delivery Timeline</h3>
                
                <div className="relative">
                  {/* Timeline connector line */}
                  <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-300" style={{ height: 'calc(100% - 40px)' }}></div>

                  {/* Timeline items */}
                  <div className="space-y-8">
                    {/* Uploaded */}
                    <div className="relative flex items-start gap-4">
                      <div className="relative z-10">
                        {getStatusIcon('uploaded')}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-lg font-semibold text-gray-900">{STATUS_LABELS.uploaded}</h4>
                          {isStatusCompleted('uploaded') && (
                            <span className="text-sm text-gray-500">{formatDateTime(statusHistory.find(s => s.status === 'uploaded')?.timestamp || donation.createdAt)}</span>
                          )}
                        </div>
                        <p className="text-gray-600">
                          {isStatusCompleted('uploaded') 
                            ? `Donation uploaded by ${donation?.donor?.name || 'you'}` 
                            : 'Waiting to be uploaded'}
                        </p>
                      </div>
                    </div>

                    {/* Accepted */}
                    <div className="relative flex items-start gap-4">
                      <div className="relative z-10">
                        {getStatusIcon('accepted')}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-lg font-semibold text-gray-900">{STATUS_LABELS.accepted}</h4>
                          {isStatusCompleted('accepted') && (
                            <span className="text-sm text-gray-500">{formatDateTime(statusHistory.find(s => s.status === 'accepted')?.timestamp)}</span>
                          )}
                        </div>
                        <p className="text-gray-600">
                          {isStatusCompleted('accepted') 
                            ? `Accepted by ${statusHistory.find(s => s.status === 'accepted')?.updatedBy || 'NGO'}` 
                            : 'Waiting for NGO to accept'}
                        </p>
                      </div>
                    </div>

                    {/* Picked Up */}
                    <div className="relative flex items-start gap-4">
                      <div className="relative z-10">
                        {getStatusIcon('picked_up')}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-lg font-semibold text-gray-900">{STATUS_LABELS.picked_up}</h4>
                          {isStatusCompleted('picked_up') && (
                            <span className="text-sm text-gray-500">{formatDateTime(statusHistory.find(s => s.status === 'picked_up')?.timestamp)}</span>
                          )}
                        </div>
                        <p className="text-gray-600">
                          {isStatusCompleted('picked_up') 
                            ? `Picked up by ${statusHistory.find(s => s.status === 'picked_up')?.updatedBy || 'Volunteer'}` 
                            : 'Waiting for volunteer to pick up'}
                        </p>
                      </div>
                    </div>

                    {/* Delivered */}
                    <div className="relative flex items-start gap-4">
                      <div className="relative z-10">
                        {getStatusIcon('delivered')}
                      </div>
                      <div className="flex-1 pt-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="text-lg font-semibold text-gray-900">{STATUS_LABELS.delivered}</h4>
                          {isStatusCompleted('delivered') && (
                            <span className="text-sm text-gray-500">{formatDateTime(statusHistory.find(s => s.status === 'delivered')?.timestamp)}</span>
                          )}
                        </div>
                        <p className="text-gray-600">
                          {isStatusCompleted('delivered') 
                            ? 'Successfully delivered to beneficiaries' 
                            : 'Waiting to be delivered'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">📍 Note:</span> Status updates are managed by NGOs and volunteers. 
              You'll receive notifications when your donation progresses to the next stage.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

export default DonationDetailsPage
