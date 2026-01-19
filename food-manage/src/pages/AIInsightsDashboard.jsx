import { useEffect, useState } from 'react'
import MainLayout from '../layouts/MainLayout'
import { API_BASE } from '../config/apiConfig'

function AIInsightsDashboard() {
  const [insights, setInsights] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const token = localStorage.getItem('token')
  const user = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null

  // Fetch all donations for analysis
  const fetchInsights = async () => {
    try {
      setLoading(true)
      setError('')

      // Get donations based on user role
      let endpoint = ''
      if (user?.role === 'donor') {
        endpoint = `${API_BASE}/donations/my`
      } else if (user?.role === 'ngo') {
        endpoint = `${API_BASE}/donations/ngo`
      } else if (user?.role === 'volunteer') {
        endpoint = `${API_BASE}/volunteer/tasks`
      } else {
        throw new Error('Unauthorized user role')
      }

      const response = await fetch(endpoint, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      let data = await response.json()

      // Fallback for volunteer route mismatch (404)
      if (!response.ok && response.status === 404 && user?.role === 'volunteer') {
        const legacyResp = await fetch(`${API_BASE}/donations/volunteer/assigned`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        })

        const legacyData = await legacyResp.json()
        if (!legacyResp.ok) {
          throw new Error(legacyData.message || 'Failed to fetch data for analysis')
        }

        data = {
          tasks: (legacyData.donations || []).map(donation => ({
            foodDetails: {
              name: donation?.foodName,
              category: donation?.category,
              quantity: donation?.quantity
            },
            priority: donation?.priority || donation?.priorityLevel || 'Low',
            spoilageRisk: donation?.spoilageRisk || 'Low',
            remainingHours: donation?.remainingHours ?? 0,
            estimatedDeliveryTime: donation?.estimatedDeliveryTime ?? 0,
            status: donation?.status,
            deliveryTime: donation?.deliveryTime,
            pickupTime: donation?.pickupTime,
            createdAt: donation?.createdAt
          }))
        }
      } else if (!response.ok) {
        throw new Error('Failed to fetch data for analysis')
      }

      const donations = user?.role === 'volunteer' ? data.tasks : (data.donations || [])

      // Analyze data
      const analyzedInsights = analyzeData(donations, user?.role)
      setInsights(analyzedInsights)
    } catch (err) {
      setError(err.message || 'Failed to fetch insights')
    } finally {
      setLoading(false)
    }
  }

  // Analyze donation data
  const analyzeData = (donations, role) => {
    if (!donations || donations.length === 0) {
      return {
        totalDonations: 0,
        categoryBreakdown: [],
        mostCommonCategory: 'N/A',
        highSpoilageRiskCount: 0,
        highSpoilageRiskFoods: [],
        averageDeliveryTime: 'N/A',
        deliveredCount: 0,
        priorityBreakdown: { High: 0, Medium: 0, Low: 0 }
      }
    }

    // Count by category
    const categoryCount = {}
    donations.forEach(d => {
      const cat = d.category || d.foodDetails?.category || 'Unknown'
      categoryCount[cat] = (categoryCount[cat] || 0) + 1
    })

    // Most common category
    const sortedCategories = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])
    const mostCommonCategory = sortedCategories[0] ? sortedCategories[0][0] : 'N/A'

    // High spoilage risk foods
    const highSpoilageRiskFoods = donations
      .filter(d => d.spoilageRisk === 'High' || (d.foodDetails && d.foodDetails.category))
      .map(d => ({
        name: d.foodName || d.foodDetails?.name || 'Unknown',
        category: d.category || d.foodDetails?.category || 'Unknown',
        remainingHours: d.remainingHours,
        spoilageRisk: d.spoilageRisk || 'Medium'
      }))
      .slice(0, 5) // Show top 5

    // Average delivery time (from delivered donations with estimatedDeliveryTime or timestamps)
    const deliveredDonations = donations.filter(d => d.status === 'delivered' || (d.deliveryTime && d.pickupTime))
    let avgDeliveryTime = 'N/A'
    if (deliveredDonations.length > 0) {
      const totalMinutes = deliveredDonations.reduce((sum, d) => {
        if (d.estimatedDeliveryTime) {
          return sum + d.estimatedDeliveryTime
        } else if (d.pickupTime && d.deliveryTime) {
          const pickupDate = new Date(d.pickupTime)
          const deliveryDate = new Date(d.deliveryTime)
          return sum + Math.round((deliveryDate - pickupDate) / (1000 * 60))
        }
        return sum
      }, 0)
      const avgMinutes = Math.round(totalMinutes / deliveredDonations.length)
      avgDeliveryTime = avgMinutes < 60 
        ? `${avgMinutes} minutes` 
        : `${Math.round(avgMinutes / 60)} hour${Math.round(avgMinutes / 60) > 1 ? 's' : ''}`
    }

    // Priority breakdown
    const priorityBreakdown = { High: 0, Medium: 0, Low: 0 }
    donations.forEach(d => {
      const priority = d.priorityLevel || d.priority || 'Low'
      if (priorityBreakdown[priority] !== undefined) {
        priorityBreakdown[priority]++
      }
    })

    return {
      totalDonations: donations.length,
      categoryBreakdown: sortedCategories.map(([cat, count]) => ({ category: cat, count })),
      mostCommonCategory,
      highSpoilageRiskCount: donations.filter(d => d.spoilageRisk === 'High').length,
      highSpoilageRiskFoods,
      averageDeliveryTime,
      deliveredCount: deliveredDonations.length,
      priorityBreakdown
    }
  }

  useEffect(() => {
    if (token && user) {
      fetchInsights()
    } else {
      setError('Please log in to view insights')
      setLoading(false)
    }
  }, [token, user])

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold text-gray-800 mb-2">
                  🤖 AI Insights Dashboard
                </h1>
                <p className="text-gray-600">Analyze donation and delivery patterns with AI</p>
              </div>
              <button
                onClick={() => fetchInsights()}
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

          {/* Loading State */}
          {loading && (
            <div className="text-center py-12">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
              <p className="text-gray-600 mt-4">Analyzing donation data...</p>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Insights Content */}
          {!loading && !error && insights && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {/* Total Donations */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-blue-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase mb-1">Total Donations</p>
                      <p className="text-3xl font-bold text-gray-800">{insights.totalDonations}</p>
                    </div>
                    <div className="bg-blue-100 rounded-full p-3">
                      <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Most Common Category */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase mb-1">Most Common</p>
                      <p className="text-2xl font-bold text-gray-800 truncate">{insights.mostCommonCategory}</p>
                    </div>
                    <div className="bg-green-100 rounded-full p-3">
                      <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Average Delivery Time */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-purple-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase mb-1">Avg Delivery Time</p>
                      <p className="text-2xl font-bold text-gray-800">{insights.averageDeliveryTime}</p>
                    </div>
                    <div className="bg-purple-100 rounded-full p-3">
                      <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* High Spoilage Risk */}
                <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-600">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 uppercase mb-1">High Risk Foods</p>
                      <p className="text-3xl font-bold text-gray-800">{insights.highSpoilageRiskCount}</p>
                    </div>
                    <div className="bg-red-100 rounded-full p-3">
                      <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4v2m0 4v2m-6-6h2m4 0h2m4 0h2" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analytics Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Priority Distribution */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Priority Distribution</h3>
                  <div className="space-y-4">
                    {/* High Priority */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">High Priority</span>
                        <span className="text-sm font-bold text-red-600">{insights.priorityBreakdown.High}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-red-600 rounded-full transition-all"
                          style={{
                            width: `${(insights.priorityBreakdown.High / Math.max(insights.totalDonations, 1)) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Medium Priority */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Medium Priority</span>
                        <span className="text-sm font-bold text-yellow-600">{insights.priorityBreakdown.Medium}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-yellow-600 rounded-full transition-all"
                          style={{
                            width: `${(insights.priorityBreakdown.Medium / Math.max(insights.totalDonations, 1)) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Low Priority */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Low Priority</span>
                        <span className="text-sm font-bold text-green-600">{insights.priorityBreakdown.Low}</span>
                      </div>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-600 rounded-full transition-all"
                          style={{
                            width: `${(insights.priorityBreakdown.Low / Math.max(insights.totalDonations, 1)) * 100}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Category Breakdown */}
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4">Category Breakdown</h3>
                  <div className="space-y-3">
                    {insights.categoryBreakdown.length > 0 ? (
                      insights.categoryBreakdown.slice(0, 5).map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between">
                          <span className="text-sm text-gray-700">{item.category}</span>
                          <span className="text-sm font-semibold text-gray-800">{item.count}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-600">No category data available</p>
                    )}
                  </div>
                </div>
              </div>

              {/* High Spoilage Risk Foods */}
              {insights.highSpoilageRiskFoods.length > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                    ⚠️ High Spoilage Risk Foods
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2 px-3 text-xs font-semibold text-gray-700 uppercase">Food Name</th>
                          <th className="text-left py-2 px-3 text-xs font-semibold text-gray-700 uppercase">Category</th>
                          <th className="text-left py-2 px-3 text-xs font-semibold text-gray-700 uppercase">Remaining Hours</th>
                          <th className="text-left py-2 px-3 text-xs font-semibold text-gray-700 uppercase">Risk Level</th>
                        </tr>
                      </thead>
                      <tbody>
                        {insights.highSpoilageRiskFoods.map((food, idx) => (
                          <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                            <td className="py-3 px-3 text-sm text-gray-800 font-medium">{food.name}</td>
                            <td className="py-3 px-3 text-sm text-gray-600">{food.category}</td>
                            <td className="py-3 px-3 text-sm">
                              <span className="text-red-600 font-semibold">
                                {food.remainingHours !== undefined ? `~${Math.max(0, food.remainingHours)}h` : 'N/A'}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-sm">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                food.spoilageRisk === 'High' ? 'bg-red-100 text-red-700' :
                                food.spoilageRisk === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-green-100 text-green-700'
                              }`}>
                                {food.spoilageRisk}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </MainLayout>
  )
}

export default AIInsightsDashboard
