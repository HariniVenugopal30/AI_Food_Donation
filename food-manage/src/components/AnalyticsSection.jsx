import React, { useEffect, useState } from 'react'
import { API_BASE } from '../config/apiConfig'

const statCards = [
  { key: 'totalFood', label: 'Total Food Donated' },
  { key: 'mealsDelivered', label: 'Meals Delivered' },
  { key: 'activeNGOs', label: 'Active NGOs' }
]

const monthLabel = (year, month) => {
  const date = new Date(year, month - 1, 1)
  return date.toLocaleString(undefined, { month: 'short', year: 'numeric' })
}

const AnalyticsSection = () => {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        setError('')
        const res = await fetch(`${API_BASE}/analytics`)
        const json = await res.json()
        if (!res.ok) {
          throw new Error(json.message || 'Failed to load analytics')
        }
        setData(json)
      } catch (err) {
        setError(err.message || 'Unable to load analytics')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  return (
    <section className="mt-12">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Impact Overview</h2>
          <p className="text-sm text-slate-500">Live snapshots from the donation pipeline.</p>
        </div>
        {loading && <p className="text-sm text-slate-500">Loading...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      {data && (
        <>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {statCards.map((card) => (
              <div key={card.key} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">{data[card.key] ?? 0}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Monthly Donation Trend</p>
              <p className="text-xs text-slate-500">Last 6 months</p>
            </div>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {(data.monthlyTrend || []).map((item) => (
                <div key={`${item.year}-${item.month}`} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                  <span className="text-sm font-medium text-slate-700">{monthLabel(item.year, item.month)}</span>
                  <span className="text-sm font-semibold text-slate-900">{item.count}</span>
                </div>
              ))}
              {(!data.monthlyTrend || data.monthlyTrend.length === 0) && (
                <p className="text-sm text-slate-500">No trend data yet.</p>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default AnalyticsSection
