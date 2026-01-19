/**
 * PriorityBadge Component
 * 
 * A reusable badge component that displays priority levels with
 * appropriate color coding using Tailwind CSS.
 * 
 * Props:
 * - priority (string): 'High' | 'Medium' | 'Low'
 * 
 * Usage:
 * <PriorityBadge priority="High" />
 * <PriorityBadge priority="Medium" />
 * <PriorityBadge priority="Low" />
 */

export default function PriorityBadge({ priority = 'Low' }) {
  /**
   * Get Tailwind classes based on priority level
   */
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

  /**
   * Get icon based on priority level
   */
  const getIcon = () => {
    switch (priority) {
      case 'High':
        return '⚠️'
      case 'Medium':
        return '⏱️'
      case 'Low':
        return '✓'
      default:
        return '○'
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${getPriorityClasses()}`}
    >
      <span className="text-base leading-none">{getIcon()}</span>
      <span>{priority} Priority</span>
    </span>
  )
}
