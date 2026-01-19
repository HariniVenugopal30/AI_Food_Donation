/**
 * PriorityBadge Component - Usage Examples
 * 
 * Demonstrates how to use the PriorityBadge component and its variations
 * in different parts of the application.
 */

import PriorityBadge from '@/components/PriorityBadge'
import {
  SimplePriorityBadge,
  CompactPriorityBadge,
  DotPriorityBadge,
  PriorityBadgeWithReason,
  PriorityBadgeWithButton,
  PriorityBadgeStack
} from '@/components/PriorityBadge.variations'

// ============================================
// EXAMPLE 1: Basic Usage
// ============================================

export function BasicUsageExample() {
  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <PriorityBadge priority="High" />
        <PriorityBadge priority="Medium" />
        <PriorityBadge priority="Low" />
      </div>
      
      {/* With default */}
      <PriorityBadge />
    </div>
  )
}

// ============================================
// EXAMPLE 2: In Donation Card
// ============================================

export function DonationCardExample({ donation }) {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-800">{donation.foodName}</h3>
          <p className="text-sm text-gray-600">{donation.category}</p>
        </div>
        <PriorityBadge priority={donation.priority} />
      </div>
      
      <div className="grid grid-cols-2 gap-4 mt-4">
        <div>
          <p className="text-sm text-gray-600">Quantity</p>
          <p className="font-medium">{donation.quantity}</p>
        </div>
        <div>
          <p className="text-sm text-gray-600">Spoilage Risk</p>
          <p className="font-medium">{donation.spoilageRisk}</p>
        </div>
      </div>
    </div>
  )
}

// ============================================
// EXAMPLE 3: In Task List
// ============================================

export function TaskListExample({ tasks }) {
  return (
    <div className="space-y-3">
      {tasks.map((task) => (
        <div key={task._id} className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center">
          <div>
            <h4 className="font-semibold text-gray-800">{task.foodDetails.name}</h4>
            <p className="text-sm text-gray-600">{task.donor.address}</p>
          </div>
          <PriorityBadge priority={task.priority} />
        </div>
      ))}
    </div>
  )
}

// ============================================
// EXAMPLE 4: In Dashboard Header
// ============================================

export function DashboardHeaderExample({ statistics }) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600 mb-2">High Priority</p>
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold">{statistics.highPriority}</span>
          <PriorityBadge priority="High" />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600 mb-2">Medium Priority</p>
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold">{statistics.mediumPriority}</span>
          <PriorityBadge priority="Medium" />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow">
        <p className="text-gray-600 mb-2">Low Priority</p>
        <div className="flex items-center justify-between">
          <span className="text-3xl font-bold">{statistics.lowPriority}</span>
          <PriorityBadge priority="Low" />
        </div>
      </div>
    </div>
  )
}

// ============================================
// EXAMPLE 5: Using Variations
// ============================================

export function VariationsExample() {
  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-lg font-bold mb-2">Default (with Icon)</h3>
        <PriorityBadge priority="High" />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">Simple (Text Only)</h3>
        <SimplePriorityBadge priority="High" />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">Compact (Tight Layout)</h3>
        <CompactPriorityBadge priority="High" />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">Dot Indicator</h3>
        <DotPriorityBadge priority="High" />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">With Reason</h3>
        <PriorityBadgeWithReason priority="High" reason="Perishable, limited time" />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">Interactive Button</h3>
        <PriorityBadgeWithButton
          priority="High"
          onClick={() => alert('Filter by High Priority')}
        />
      </div>
      
      <div>
        <h3 className="text-lg font-bold mb-2">Stack Multiple</h3>
        <PriorityBadgeStack priorities={['High', 'Medium', 'Low']} />
      </div>
    </div>
  )
}

// ============================================
// EXAMPLE 6: In Volunteer Dashboard
// ============================================

export function VolunteerDashboardExample({ tasks }) {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">My Assigned Tasks</h2>
      
      <div className="space-y-4">
        {tasks.map((task) => (
          <div key={task._id} className="bg-white rounded-lg shadow-md p-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-bold text-gray-800">{task.foodDetails.name}</h3>
                <p className="text-sm text-gray-600">{task.foodDetails.category}</p>
              </div>
              <PriorityBadge priority={task.priority} />
            </div>
            
            {/* High Risk Alert */}
            {task.spoilageRisk === 'High' && (
              <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 rounded">
                <p className="text-red-800 font-semibold text-sm">
                  ⚠️ High Spoilage Risk - {task.remainingHours} hours remaining
                </p>
              </div>
            )}
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div>
                <p className="text-xs text-gray-600 uppercase">Reason</p>
                <p className="text-sm font-medium">{task.priorityReason}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Spoilage Risk</p>
                <p className="text-sm font-medium">{task.spoilageRisk}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Remaining</p>
                <p className="text-sm font-medium">{task.remainingHours}h</p>
              </div>
              <div>
                <p className="text-xs text-gray-600 uppercase">Pickup</p>
                <p className="text-sm font-medium">{task.donor.address}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================
// EXAMPLE 7: Filtering by Priority
// ============================================

export function FilterByPriorityExample({ allDonations }) {
  const [selectedPriority, setSelectedPriority] = React.useState(null)
  
  const filteredDonations = selectedPriority
    ? allDonations.filter(d => d.priority === selectedPriority)
    : allDonations
  
  return (
    <div>
      <div className="mb-6">
        <p className="text-sm font-medium text-gray-700 mb-3">Filter by Priority:</p>
        <div className="flex gap-2">
          {['High', 'Medium', 'Low'].map((priority) => (
            <button
              key={priority}
              onClick={() => setSelectedPriority(selectedPriority === priority ? null : priority)}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                selectedPriority === priority
                  ? 'ring-2 ring-offset-2 ring-blue-500'
                  : 'hover:opacity-75'
              }`}
            >
              <PriorityBadge priority={priority} />
            </button>
          ))}
        </div>
      </div>
      
      <div className="space-y-3">
        {filteredDonations.map((donation) => (
          <div key={donation._id} className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="font-medium">{donation.foodName}</span>
              <PriorityBadge priority={donation.priority} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============================================
// EXAMPLE 8: Analytics View
// ============================================

export function AnalyticsViewExample({ donationData }) {
  const priorityCounts = {
    High: donationData.filter(d => d.priority === 'High').length,
    Medium: donationData.filter(d => d.priority === 'Medium').length,
    Low: donationData.filter(d => d.priority === 'Low').length
  }
  
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Object.entries(priorityCounts).map(([priority, count]) => (
        <div key={priority} className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800">{priority}</h3>
            <SimplePriorityBadge priority={priority} />
          </div>
          
          <p className="text-3xl font-bold text-gray-800">{count}</p>
          <p className="text-sm text-gray-600 mt-2">
            {Math.round((count / donationData.length) * 100)}% of total
          </p>
          
          <div className="mt-4 w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${
                priority === 'High'
                  ? 'bg-red-500'
                  : priority === 'Medium'
                  ? 'bg-yellow-500'
                  : 'bg-green-500'
              }`}
              style={{ width: `${(count / donationData.length) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  )
}
