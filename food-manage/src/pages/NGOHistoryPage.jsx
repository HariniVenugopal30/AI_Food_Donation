import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import PriorityBadge from '../components/PriorityBadge'
import apiClient from '../api/axios'

function NGOHistoryPage() {
  const navigate = useNavigate()
  const [donations, setDonations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // all, accepted, picked_up, delivered

  // Fetch NGO donation history
  const fetchHistory = async () => {
    try {
      setLoading(true)
      setError('')

      const { data } = await apiClient.get('/ngo/history')
      setDonations(data.donations || [])
    } catch (err) {
      const status = err?.response?.status
      // If the route is missing on some environments, degrade gracefully
      if (status === 404) {
        setDonations([])
        setError('No donation history found yet. Accept donations to populate your history.')
      } else {
        const message = err?.response?.data?.message || err.message || 'Failed to load donation history'
        setError(message)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchHistory()
  }, [])

  // Filter donations by status
  const filteredDonations = filterStatus === 'all' 
    ? donations 
    : donations.filter(d => d.status === filterStatus)

  // Calculate statistics
  const stats = {
    total: donations.length,
    accepted: donations.filter(d => d.status === 'accepted').length,
    pickedUp: donations.filter(d => d.status === 'picked_up').length,
    delivered: donations.filter(d => d.status === 'delivered').length
  }

  const getStatusBadge = (status) => {
    const badges = {
      accepted: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      picked_up: 'bg-amber-100 text-amber-800 border-amber-200',
      delivered: 'bg-green-100 text-green-800 border-green-200'
    }
    return badges[status] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const formatStatus = (status) => {
    const labels = {
      accepted: 'Accepted',
      picked_up: 'Picked Up',
      delivered: 'Delivered'
    }
    return labels[status] || status
  }

  const formatDate = (dateString) => {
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

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold text-gray-800 mb-2">NGO Donation History</h1>
              <p className="text-gray-600">Track all accepted, in-progress, and completed donations</p>
            </div>
            <button
              onClick={() => navigate('/ngo-dashboard')}
              className="px-6 py-3 bg-white border-2 border-green-600 text-green-600 font-semibold rounded-lg hover:bg-green-50 transition-colors flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Back to Dashboard
            </button>
          </div>

          {/* Statistics Cards */}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
                <p className="text-sm font-medium text-gray-600 uppercase mb-1">Total</p>
                <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-indigo-600">
                <p className="text-sm font-medium text-gray-600 uppercase mb-1">Accepted</p>
                <p className="text-3xl font-bold text-gray-800">{stats.accepted}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-amber-600">
                <p className="text-sm font-medium text-gray-600 uppercase mb-1">In Transit</p>
                <p className="text-3xl font-bold text-gray-800">{stats.pickedUp}</p>
              </div>
              <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
                <p className="text-sm font-medium text-gray-600 uppercase mb-1">Delivered</p>
                <p className="text-3xl font-bold text-gray-800">{stats.delivered}</p>
              </div>
            </div>
          )}

          {/* Filter Buttons */}
          {!loading && !error && donations.length > 0 && (
            <div className="flex gap-2 mb-6 flex-wrap">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'all'
                    ? 'bg-purple-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                All ({donations.length})
              </button>
              <button
                onClick={() => setFilterStatus('accepted')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'accepted'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Accepted ({stats.accepted})
              </button>
              <button
                onClick={() => setFilterStatus('picked_up')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'picked_up'
                    ? 'bg-amber-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                In Transit ({stats.pickedUp})
              </button>
              <button
                onClick={() => setFilterStatus('delivered')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  filterStatus === 'delivered'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                Delivered ({stats.delivered})
              </button>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
              <p className="text-gray-600 mt-4">Loading donation history...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && donations.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="mt-4 text-lg font-medium text-gray-900">No donation history yet</h3>
              <p className="mt-2 text-sm text-gray-500">Accept donations from the dashboard to see them here</p>
            </div>
          )}

          {/* Donations List */}
          {!loading && !error && filteredDonations.length > 0 && (
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Food Item
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Donor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Volunteer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredDonations.map((donation) => (
                      <tr key={donation._id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <div className="text-sm font-medium text-gray-900">{donation.foodName}</div>
                            <div className="text-sm text-gray-500">{donation.category} • {donation.quantity}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex flex-col">
                            <div className="text-sm font-medium text-gray-900">{donation.donor?.name || 'N/A'}</div>
                            <div className="text-sm text-gray-500">{donation.donor?.email || ''}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {donation.volunteer?.name || donation.assignedVolunteer?.name || 'Not assigned'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <PriorityBadge priority={donation.priority || donation.priorityLevel || 'Low'} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full border ${getStatusBadge(donation.status)}`}>
                            {formatStatus(donation.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(donation.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && !error && filteredDonations.length === 0 && donations.length > 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow-sm">
              <p className="text-gray-600">No donations found with status: {formatStatus(filterStatus)}</p>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default NGOHistoryPage
