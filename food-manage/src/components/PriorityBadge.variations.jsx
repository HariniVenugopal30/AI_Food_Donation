/**
 * PriorityBadge Component - Alternative Variations
 * 
 * This file demonstrates different variations of the PriorityBadge component
 * for different use cases.
 */

/**
 * Simple PriorityBadge (no icon)
 * Minimal version with just text
 */
export function SimplePriorityBadge({ priority = 'Low' }) {
  const getPriorityClasses = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 border border-red-200'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200'
      case 'Low':
        return 'bg-green-100 text-green-800 border border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200'
    }
  }

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getPriorityClasses()}`}>
      {priority}
    </span>
  )
}

/**
 * CompactPriorityBadge
 * Smaller, tighter version for dense layouts
 */
export function CompactPriorityBadge({ priority = 'Low' }) {
  const getPriorityClasses = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-700 border border-red-200'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-700 border border-yellow-200'
      case 'Low':
        return 'bg-green-100 text-green-700 border border-green-200'
      default:
        return 'bg-gray-100 text-gray-700 border border-gray-200'
    }
  }

  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${getPriorityClasses()}`}>
      {priority}
    </span>
  )
}

/**
 * DotPriorityBadge
 * Shows priority as a colored dot with optional label
 */
export function DotPriorityBadge({ priority = 'Low', showLabel = true }) {
  const getPriorityColor = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-500'
      case 'Medium':
        return 'bg-yellow-500'
      case 'Low':
        return 'bg-green-500'
      default:
        return 'bg-gray-500'
    }
  }

  return (
    <div className="inline-flex items-center gap-2">
      <div className={`w-3 h-3 rounded-full ${getPriorityColor()}`} />
      {showLabel && <span className="text-sm font-medium">{priority}</span>}
    </div>
  )
}

/**
 * PriorityBadgeWithReason
 * Extended version that includes priority reason text
 */
export function PriorityBadgeWithReason({ priority = 'Low', reason = '' }) {
  const getPriorityClasses = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 border border-red-200'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200'
      case 'Low':
        return 'bg-green-100 text-green-800 border border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200'
    }
  }

  return (
    <div className={`inline-flex flex-col px-3 py-2 rounded-lg ${getPriorityClasses()}`}>
      <div className="text-sm font-semibold">{priority} Priority</div>
      {reason && <div className="text-xs opacity-75 mt-0.5">{reason}</div>}
    </div>
  )
}

/**
 * PriorityBadgeWithButton
 * Interactive version with click handler
 */
export function PriorityBadgeWithButton({ priority = 'Low', onClick = null }) {
  const getPriorityClasses = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-100 text-red-800 border border-red-200 hover:bg-red-200 cursor-pointer'
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200 hover:bg-yellow-200 cursor-pointer'
      case 'Low':
        return 'bg-green-100 text-green-800 border border-green-200 hover:bg-green-200 cursor-pointer'
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200 hover:bg-gray-200 cursor-pointer'
    }
  }

  return (
    <button
      onClick={onClick}
      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold transition-colors ${getPriorityClasses()}`}
    >
      {priority} Priority
    </button>
  )
}

/**
 * PriorityBadgeStack
 * Display multiple priority badges
 */
export function PriorityBadgeStack({ priorities = [] }) {
  return (
    <div className="inline-flex gap-2">
      {priorities.map((priority, index) => (
        <SimplePriorityBadge key={index} priority={priority} />
      ))}
    </div>
  )
}
