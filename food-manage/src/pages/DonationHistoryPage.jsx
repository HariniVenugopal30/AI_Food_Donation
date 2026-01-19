import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { getMyDonations } from '../services/api'

const STATUS_LABELS = {
  uploaded: 'Uploaded',
  accepted: 'Accepted',
  picked_up: 'Picked Up',
  delivered: 'Delivered'
}

const STATUS_COLORS = {
  uploaded: 'bg-gray-100 text-gray-700 border-gray-300',
  accepted: 'bg-blue-100 text-blue-700 border-blue-300',
  picked_up: 'bg-amber-100 text-amber-700 border-amber-300',
  delivered: 'bg-green-100 text-green-700 border-green-300'
}

const PRIORITY_COLORS = {
  High: 'bg-red-100 text-red-700 border-red-300',
  Medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  Low: 'bg-green-100 text-green-700 border-green-300'
}

function DonationHistoryPage() {
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadDonations = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await getMyDonations(filter === 'all' ? undefined : filter)
        setDonations(Array.isArray(data) ? data : [])
      } catch (err) {
        setError(err.message || 'Failed to load donations')
      } finally {
        setLoading(false)
      }
    }

    loadDonations()
  }, [filter])

  // Backend returns already-filtered data; no client-side filtering needed.
  const filteredDonations = donations

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleRowClick = (id) => {
    navigate(`/donor/view/${id}`)
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-6">
            <button
              onClick={() => navigate('/donor')}
              className="text-green-600 hover:text-green-700 font-medium mb-4 flex items-center"
            >
              ← Back to Dashboard
            </button>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Donation History</h1>
                <p className="text-gray-600">View all your past and current donations</p>
              </div>
              <button
                onClick={() => navigate('/donor/add')}
                className="px-6 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
              >
                + Add New Donation
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div className="flex flex-wrap gap-2">
              {[ 
                { value: 'all', label: 'All Donations' },
                { value: 'uploaded', label: 'Uploaded' },
                { value: 'accepted', label: 'Accepted' },
                { value: 'picked_up', label: 'Picked Up' },
                { value: 'delivered', label: 'Delivered' }
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    filter === value
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Empty State */}
          {!loading && !error && filteredDonations.length === 0 && (
            <div className="text-center py-16 bg-white rounded-lg shadow-sm">
              <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No donations found</h3>
              <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">
                {filter === 'all' 
                  ? "You haven't made any donations yet. Start making a difference today!" 
                  : `No donations found with status "${STATUS_LABELS[filter]}".`}
              </p>
              {filter === 'all' && (
                <button
                  onClick={() => navigate('/donor/add')}
                  className="mt-6 px-6 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
                >
                  Make Your First Donation
                </button>
              )}
            </div>
          )}

          {/* Donations List */}
          {loading && (
            <div className="text-center py-10 bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
              <p className="mt-3 text-gray-600">Loading your donations...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <p className="text-sm">{error}</p>
            </div>
          )}

          {!loading && !error && filteredDonations.length > 0 && (
            <div className="space-y-4">
              {filteredDonations.map((donation) => (
                <div
                  key={donation._id}
                  onClick={() => handleRowClick(donation._id)}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer border border-gray-200 overflow-hidden"
                >
                  <div className="p-6">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      {/* Left Side - Main Info */}
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">{donation.foodName}</h3>
                        <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                            </svg>
                            <span>{donation.category}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                            <span>{donation.quantity}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <span>{formatDate(donation.createdAt)}</span>
                          </div>
                        </div>
                      </div>

                      {/* Right Side - Badges */}
                      <div className="flex flex-wrap gap-2">
                        {/* Priority Badge */}
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${PRIORITY_COLORS[donation.priorityLevel || 'Low']}`}>
                          {(donation.priorityLevel || 'Low')} Priority
                        </span>
                        
                        {/* Status Badge */}
                        <span className={`px-3 py-1.5 rounded-full text-xs font-semibold border ${STATUS_COLORS[donation.status]}`}>
                          {STATUS_LABELS[donation.status]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="bg-gray-50 px-6 py-3 border-t border-gray-200">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Click to view details</span>
                      <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Summary Stats */}
          {!loading && !error && filteredDonations.length > 0 && (
            <div className="mt-6 bg-white rounded-lg shadow-sm p-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-800">{donations.length}</p>
                  <p className="text-sm text-gray-600">Total Donations</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">{donations.filter(d => d.status === 'delivered').length}</p>
                  <p className="text-sm text-gray-600">Delivered</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-amber-600">{donations.filter(d => d.status === 'picked_up').length}</p>
                  <p className="text-sm text-gray-600">In Transit</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">{donations.filter(d => d.status === 'uploaded' || d.status === 'accepted').length}</p>
                  <p className="text-sm text-gray-600">Pending</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default DonationHistoryPage
