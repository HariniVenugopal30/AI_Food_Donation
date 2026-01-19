/**
 * Donation Service - Usage Examples
 * 
 * This file demonstrates how to use the donation API service functions
 * for working with donations and AI-enhanced data.
 */

import {
  getAllDonationsWithAI,
  getDonorDonationsWithAI,
  getVolunteerTasksWithAI,
  getNGODonations,
  acceptDonation
} from './donationService'

// ============================================
// EXAMPLE 1: Fetch All Donations (Admin/Analytics)
// ============================================

export const example_getAllDonations = async () => {
  try {
    const response = await getAllDonationsWithAI()
    
    console.log('All Donations Response:', response)
    console.log('Total donations:', response.donations.length)
    console.log('Validation status:', response._validation)
    
    // Access AI fields
    response.donations.forEach((donation) => {
      console.log(`${donation.foodName} - Priority: ${donation.priority}, Spoilage Risk: ${donation.spoilageRisk}`)
    })
    
    return response.donations
  } catch (error) {
    console.error('Failed to fetch donations:', error.message)
    // Handle error appropriately
    return []
  }
}

// ============================================
// EXAMPLE 2: Fetch Donor's Own Donations
// ============================================

export const example_getDonorDonations = async () => {
  try {
    const response = await getDonorDonationsWithAI()
    
    console.log('My Donations Response:', response)
    console.log('Total my donations:', response.donations.length)
    
    // Group by status
    const byStatus = {
      uploaded: [],
      accepted: [],
      picked_up: [],
      delivered: []
    }
    
    response.donations.forEach((donation) => {
      if (byStatus[donation.status]) {
        byStatus[donation.status].push(donation)
      }
    })
    
    console.log('Donations by status:', byStatus)
    
    // Access AI fields for decision making
    const highPriorityDonations = response.donations.filter(
      (d) => d.priority === 'High' || d.spoilageRisk === 'High'
    )
    
    console.log('High priority donations:', highPriorityDonations.length)
    
    return response.donations
  } catch (error) {
    console.error('Failed to fetch donor donations:', error.message)
    return []
  }
}

// ============================================
// EXAMPLE 3: Fetch Volunteer Tasks with AI
// ============================================

export const example_getVolunteerTasks = async () => {
  try {
    const response = await getVolunteerTasksWithAI()
    
    console.log('Volunteer Tasks Response:', response)
    console.log('Total assigned tasks:', response.count)
    console.log('Validation metadata:', response._validation)
    
    // Tasks are already sorted by priority and creation time on backend
    response.tasks.forEach((task) => {
      console.log(`Task: ${task.foodDetails.name}`)
      console.log(`  Priority: ${task.priority}`)
      console.log(`  Reason: ${task.priorityReason}`)
      console.log(`  Spoilage Risk: ${task.spoilageRisk}`)
      console.log(`  Remaining Hours: ${task.remainingHours}`)
      console.log(`  Pickup: ${task.donor.address}`)
      console.log('  ---')
    })
    
    // Filter high-risk tasks
    const urgentTasks = response.tasks.filter(
      (task) => task.spoilageRisk === 'High' || task.remainingHours <= 4
    )
    
    console.log('Urgent tasks (high spoilage risk):', urgentTasks.length)
    
    return response.tasks
  } catch (error) {
    console.error('Failed to fetch volunteer tasks:', error.message)
    return []
  }
}

// ============================================
// EXAMPLE 4: Using in React Component
// ============================================

export const DonationDashboardExample = () => {
  const [donations, setDonations] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState(null)
  
  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Choose the appropriate function based on user role
      const userRole = localStorage.getItem('userRole')
      let response
      
      if (userRole === 'donor') {
        response = await getDonorDonationsWithAI()
      } else if (userRole === 'volunteer') {
        response = await getVolunteerTasksWithAI()
        // Note: volunteer tasks have different structure
        setDonations(response.tasks || [])
        return
      } else if (userRole === 'ngo') {
        response = await getNGODonations()
      } else {
        response = await getAllDonationsWithAI()
      }
      
      // Validate that AI fields are present
      if (response._validation && !response._validation.allFieldsPresent) {
        console.warn(
          'Some donations missing AI fields:',
          response._validation.invalidCount
        )
      }
      
      setDonations(response.donations || [])
    } catch (err) {
      console.error('Error fetching donations:', err)
      setError(err.message || 'Failed to load donations')
    } finally {
      setLoading(false)
    }
  }
  
  React.useEffect(() => {
    fetchData()
  }, [])
  
  // Render donations with AI fields
  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      {!loading && donations.length === 0 && <p>No donations found</p>}
      
      {donations.map((donation) => (
        <div key={donation._id} style={{ border: '1px solid #ccc', padding: '10px', margin: '10px 0' }}>
          <h3>{donation.foodName}</h3>
          <p>Category: {donation.category}</p>
          <p>Priority: {donation.priority}</p>
          <p>Priority Reason: {donation.priorityReason}</p>
          <p>Spoilage Risk: {donation.spoilageRisk}</p>
          <p>Remaining Hours: {donation.remainingHours}</p>
          <p>Estimated Delivery: {new Date(donation.estimatedDeliveryTime).toLocaleString()}</p>
        </div>
      ))}
    </div>
  )
}

// ============================================
// EXAMPLE 5: Error Handling Patterns
// ============================================

export const errorHandlingExample = async () => {
  // Pattern 1: Try-catch with specific error messages
  try {
    const response = await getVolunteerTasksWithAI()
    console.log('Tasks:', response.tasks)
  } catch (error) {
    if (error.message.includes('401')) {
      console.error('Not authenticated, redirect to login')
    } else if (error.message.includes('403')) {
      console.error('Not authorized as volunteer')
    } else {
      console.error('Unknown error:', error.message)
    }
  }
  
  // Pattern 2: Promise.catch with fallback
  getDonorDonationsWithAI()
    .then((response) => {
      console.log('Donations loaded:', response.donations.length)
    })
    .catch((error) => {
      console.error('Failed:', error)
      // Return empty array as fallback
      return []
    })
}

// ============================================
// EXAMPLE 6: Filter and Process AI Data
// ============================================

export const filterByAIFields = async () => {
  try {
    const response = await getAllDonationsWithAI()
    
    // Filter by priority level
    const highPriority = response.donations.filter(
      (d) => d.priority === 'High'
    )
    
    // Filter by spoilage risk
    const highRisk = response.donations.filter(
      (d) => d.spoilageRisk === 'High'
    )
    
    // Filter by remaining time
    const urgent = response.donations.filter(
      (d) => d.remainingHours < 6
    )
    
    // Sort by remaining hours (ascending)
    const sortedByUrgency = response.donations.sort(
      (a, b) => a.remainingHours - b.remainingHours
    )
    
    // Group by priority
    const groupedByPriority = {
      High: response.donations.filter((d) => d.priority === 'High'),
      Medium: response.donations.filter((d) => d.priority === 'Medium'),
      Low: response.donations.filter((d) => d.priority === 'Low')
    }
    
    return {
      highPriority,
      highRisk,
      urgent,
      sortedByUrgency,
      groupedByPriority
    }
  } catch (error) {
    console.error('Failed to filter donations:', error.message)
    return null
  }
}

// ============================================
// EXAMPLE 7: Real-time Updates with Auto-refresh
// ============================================

export const useAutoRefreshDonations = (intervalMs = 30000) => {
  const [donations, setDonations] = React.useState([])
  const [lastUpdate, setLastUpdate] = React.useState(null)
  
  const fetchDonations = React.useCallback(async () => {
    try {
      const response = await getDonorDonationsWithAI()
      setDonations(response.donations)
      setLastUpdate(new Date())
      console.log('Donations refreshed at', new Date().toLocaleTimeString())
    } catch (error) {
      console.error('Auto-refresh failed:', error.message)
    }
  }, [])
  
  React.useEffect(() => {
    // Initial fetch
    fetchDonations()
    
    // Set up interval for auto-refresh
    const interval = setInterval(fetchDonations, intervalMs)
    
    // Cleanup
    return () => clearInterval(interval)
  }, [fetchDonations, intervalMs])
  
  return { donations, lastUpdate, refresh: fetchDonations }
}

// ============================================
// EXAMPLE 8: Export and Batch Operations
// ============================================

export const exportDonationsToCSV = async () => {
  try {
    const response = await getAllDonationsWithAI()
    
    // Prepare CSV headers
    const headers = [
      'ID',
      'Food Name',
      'Category',
      'Quantity',
      'Priority',
      'Priority Reason',
      'Spoilage Risk',
      'Remaining Hours',
      'Estimated Delivery Time',
      'Status'
    ]
    
    // Prepare CSV rows
    const rows = response.donations.map((d) => [
      d._id,
      d.foodName,
      d.category,
      d.quantity,
      d.priority,
      d.priorityReason,
      d.spoilageRisk,
      d.remainingHours,
      d.estimatedDeliveryTime,
      d.status
    ])
    
    // Create CSV content
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n')
    
    // Trigger download
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `donations-${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    
    console.log('Export successful')
  } catch (error) {
    console.error('Export failed:', error.message)
  }
}
