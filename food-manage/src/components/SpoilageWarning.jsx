/**
 * SpoilageWarning Component
 * 
 * Displays a warning alert when food has high spoilage risk.
 * Shows remaining hours until food spoils.
 * 
 * Props:
 * - spoilageRisk (string): 'High' | 'Medium' | 'Low'
 * - remainingHours (number): Hours remaining before spoilage
 * 
 * Behavior:
 * - High risk → Red warning alert
 * - Medium risk → Yellow warning alert
 * - Low risk → Component hidden (not displayed)
 * 
 * Usage:
 * <SpoilageWarning spoilageRisk="High" remainingHours={4} />
 * <SpoilageWarning spoilageRisk="Medium" remainingHours={12} />
 * <SpoilageWarning spoilageRisk="Low" remainingHours={48} /> // Hidden
 */

export default function SpoilageWarning({ spoilageRisk, remainingHours }) {
  // Hide component if risk is Low
  if (spoilageRisk === 'Low') {
    return null
  }

  /**
   * Get alert styling based on risk level
   */
  const getAlertClasses = () => {
    if (spoilageRisk === 'High') {
      return 'bg-red-50 border-l-4 border-red-500'
    }
    if (spoilageRisk === 'Medium') {
      return 'bg-yellow-50 border-l-4 border-yellow-500'
    }
    return 'bg-gray-50 border-l-4 border-gray-500'
  }

  /**
   * Get text color based on risk level
   */
  const getTextColor = () => {
    if (spoilageRisk === 'High') {
      return 'text-red-800'
    }
    if (spoilageRisk === 'Medium') {
      return 'text-yellow-800'
    }
    return 'text-gray-800'
  }

  /**
   * Get icon based on risk level
   */
  const getIcon = () => {
    if (spoilageRisk === 'High') {
      return (
        <svg className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      )
    }
    if (spoilageRisk === 'Medium') {
      return (
        <svg className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      )
    }
    return null
  }

  /**
   * Format hours display
   */
  const formatHours = () => {
    if (remainingHours === undefined || remainingHours === null) {
      return 'Unknown'
    }
    
    const hours = Math.max(0, Math.round(remainingHours))
    
    if (hours === 0) {
      return 'Less than 1 hour'
    }
    if (hours === 1) {
      return '1 hour'
    }
    return `${hours} hours`
  }

  /**
   * Get urgency message
   */
  const getUrgencyMessage = () => {
    if (spoilageRisk === 'High') {
      return 'High Spoilage Risk - Prioritize pickup!'
    }
    if (spoilageRisk === 'Medium') {
      return 'Medium Spoilage Risk - Schedule soon'
    }
    return 'Spoilage Warning'
  }

  return (
    <div className={`p-3 rounded-lg ${getAlertClasses()}`}>
      <div className="flex items-start gap-2">
        {getIcon()}
        <div className="flex-1">
          <p className={`text-sm font-semibold ${getTextColor()}`}>
            AI Alert: {getUrgencyMessage()}
          </p>
          <p className={`text-xs ${getTextColor()} mt-0.5`}>
            Food may spoil in {formatHours()} - {spoilageRisk === 'High' ? 'Immediate action required' : 'Plan pickup accordingly'}
          </p>
        </div>
      </div>
    </div>
  )
}
