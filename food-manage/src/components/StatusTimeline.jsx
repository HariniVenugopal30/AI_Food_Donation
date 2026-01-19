import React from 'react'

const DEFAULT_STAGES = ['uploaded', 'accepted', 'picked_up', 'delivered']

const formatStatus = (status) => status.replace('_', ' ')

const formatTimestamp = (ts) => {
  if (!ts) return '—'
  const date = new Date(ts)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString()
}

// Reusable timeline to display lifecycle progression with timestamps from statusHistory.
const StatusTimeline = ({ stages = DEFAULT_STAGES, currentStatus, statusHistory = [] }) => {
  const historyMap = statusHistory.reduce((map, entry) => {
    if (entry?.status && entry?.timestamp) {
      map[entry.status] = entry.timestamp
    }
    return map
  }, {})

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        {stages.map((stage, index) => {
          const isActive = stage === currentStatus
          const isCompleted = stages.indexOf(currentStatus) > index
          const dotClasses = isActive
            ? 'bg-slate-900 border-slate-900'
            : isCompleted
            ? 'bg-slate-700 border-slate-700'
            : 'bg-white border-slate-300'

          return (
            <div key={stage} className="flex items-center gap-3 sm:min-w-[140px]">
              <div className="relative flex items-center">
                <span className={`h-3.5 w-3.5 rounded-full border ${dotClasses}`} aria-hidden />
                {index < stages.length - 1 && (
                  <span className="absolute left-1/2 top-1.5 hidden h-px w-[140%] translate-x-2 bg-slate-200 sm:block" aria-hidden />
                )}
              </div>
              <div className="flex flex-col">
                <span className={`text-sm font-semibold capitalize ${isActive ? 'text-slate-900' : 'text-slate-600'}`}>
                  {formatStatus(stage)}
                </span>
                <span className="text-xs text-slate-500">{formatTimestamp(historyMap[stage])}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default StatusTimeline
