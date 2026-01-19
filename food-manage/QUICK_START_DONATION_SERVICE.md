# Donation API Service - Quick Start

## Installation ✅

Axios is already installed. Service is ready to use.

## Import the Functions

```javascript
import {
  getAllDonationsWithAI,
  getDonorDonationsWithAI,
  getVolunteerTasksWithAI
} from '@/services/donationService'
```

## Use in Your Component

### Example 1: Get Volunteer Tasks
```javascript
function VolunteerDashboard() {
  const [tasks, setTasks] = React.useState([])
  
  React.useEffect(() => {
    const loadTasks = async () => {
      try {
        const response = await getVolunteerTasksWithAI()
        setTasks(response.tasks) // Already sorted by priority
      } catch (error) {
        console.error('Failed to load tasks:', error)
      }
    }
    loadTasks()
  }, [])
  
  return tasks.map(task => (
    <div key={task._id}>
      <h3>{task.foodDetails.name}</h3>
      <p>Priority: {task.priority}</p>
      <p>Spoilage Risk: {task.spoilageRisk}</p>
      <p>Time Remaining: {task.remainingHours} hours</p>
      <p>Pickup: {task.donor.address}</p>
    </div>
  ))
}
```

### Example 2: Get Donor Donations
```javascript
function DonorDashboard() {
  const [donations, setDonations] = React.useState([])
  
  React.useEffect(() => {
    const loadDonations = async () => {
      try {
        const response = await getDonorDonationsWithAI()
        setDonations(response.donations)
      } catch (error) {
        console.error('Failed to load donations:', error)
      }
    }
    loadDonations()
  }, [])
  
  return donations.map(donation => (
    <div key={donation._id}>
      <h3>{donation.foodName}</h3>
      <p>Status: {donation.status}</p>
      <p>Priority: {donation.priority} ({donation.priorityReason})</p>
    </div>
  ))
}
```

### Example 3: Get All Donations (with Filter)
```javascript
const loadAndFilter = async () => {
  try {
    const response = await getAllDonationsWithAI()
    
    // Find urgent donations
    const urgent = response.donations.filter(
      d => d.spoilageRisk === 'High' && d.remainingHours < 6
    )
    
    console.log(`${urgent.length} urgent donations found`)
  } catch (error) {
    console.error('Failed:', error)
  }
}
```

## What You Get

Each function returns a complete response object:

```javascript
{
  success: true,
  donations: [
    {
      _id: "...",
      foodName: "Rice",
      category: "Cooked Meals",
      quantity: "10 kg",
      
      // AI FIELDS (guaranteed present)
      priority: "High",
      priorityReason: "Early uploaded, short shelf-life",
      spoilageRisk: "High",
      remainingHours: 4,
      estimatedDeliveryTime: "2026-01-17T15:30:00Z",
      
      // Other fields
      status: "uploaded",
      donor: {...},
      ngo: {...},
      createdAt: "2026-01-17T10:00:00Z"
    }
  ],
  _validation: {
    allFieldsPresent: true,
    invalidCount: 0
  }
}
```

## Features Included

✅ **Automatic JWT Authentication**
- Token is automatically sent in every request
- Loaded from localStorage as `Authorization: Bearer {token}`

✅ **Full AI Field Support**
- All 5 AI fields included: priority, priorityReason, spoilageRisk, remainingHours, estimatedDeliveryTime
- Returns backend response with `_validation` metadata

✅ **Error Handling**
- Errors are caught and logged
- Meaningful error messages
- Returns rejected promise for caller to handle

✅ **Console Logging**
- Tracks all requests and responses
- Logs validation status
- Logs errors with context

## Verification in Browser

### 1. Check Network Tab
```
1. Open DevTools (F12)
2. Go to Network tab
3. Call: await getAllDonationsWithAI()
4. Look for /donations request
5. Check Headers tab
6. Verify: Authorization: Bearer {token}
```

### 2. Check Console Logs
```
[DonationService] Fetching all donations with AI fields...
[DonationService] Successfully fetched donations {
  count: 15,
  hasValidation: true,
  validationStatus: { allFieldsPresent: true, invalidCount: 0 }
}
```

### 3. Verify AI Fields
```javascript
// In browser console:
const response = await getAllDonationsWithAI()
const d = response.donations[0]
console.log({
  priority: d.priority,
  spoilageRisk: d.spoilageRisk,
  remainingHours: d.remainingHours
})
```

## Error Scenarios

### User Not Logged In
```javascript
try {
  await getVolunteerTasksWithAI()
} catch (error) {
  // Error: Unauthorized
  // Handle: Redirect to login
}
```

### Wrong User Role
```javascript
try {
  await getVolunteerTasksWithAI() // Called as donor
} catch (error) {
  // Error: Access denied. Only volunteers can view tasks.
  // Handle: Show role-based error message
}
```

### Network Timeout
```javascript
try {
  await getAllDonationsWithAI()
} catch (error) {
  // Error: timeout of 10000ms exceeded
  // Handle: Retry or show offline message
}
```

## Three Functions Provided

| Function | Purpose | Returns |
|----------|---------|---------|
| `getAllDonationsWithAI()` | Get all donations | Array of all donations with AI fields |
| `getDonorDonationsWithAI()` | Get my donations | Array of only my donations with status tracking |
| `getVolunteerTasksWithAI()` | Get my tasks | Array of tasks (sorted by priority) with AI fields |

## That's It!

You're ready to use the donation service. All three functions:
- ✅ Use Axios
- ✅ Attach JWT token automatically
- ✅ Return full backend response with AI fields
- ✅ Handle errors safely
- ✅ Log everything to console

Start using in your components now!
