# Donation API Service - Quick Reference

## Installation

Axios is now installed. The donation service is ready to use.

## Three Main Functions

### 1. `getAllDonationsWithAI()`
Fetch all donations with AI fields. Requires admin/manager role.

```javascript
import { getAllDonationsWithAI } from '@/services/donationService'

try {
  const response = await getAllDonationsWithAI()
  const donations = response.donations // Array of donations
  const validation = response._validation // { allFieldsPresent, invalidCount }
} catch (error) {
  console.error('Failed:', error.message)
}
```

**Returns:**
```json
{
  "success": true,
  "donations": [
    {
      "_id": "...",
      "foodName": "Rice",
      "category": "Cooked Meals",
      "priority": "High",
      "priorityReason": "Early uploaded, high spoilage risk",
      "spoilageRisk": "High",
      "remainingHours": 4,
      "estimatedDeliveryTime": "2026-01-17T15:30:00.000Z"
    }
  ],
  "_validation": {
    "allFieldsPresent": true,
    "invalidCount": 0
  }
}
```

---

### 2. `getDonorDonationsWithAI()`
Fetch donations created by the logged-in donor.

```javascript
import { getDonorDonationsWithAI } from '@/services/donationService'

try {
  const response = await getDonorDonationsWithAI()
  const myDonations = response.donations // Only my donations
  
  // Group by status
  const pending = myDonations.filter(d => d.status !== 'delivered')
  const delivered = myDonations.filter(d => d.status === 'delivered')
} catch (error) {
  console.error('Failed:', error.message)
}
```

**AI Fields Included:**
- `priority` - High/Medium/Low
- `priorityReason` - AI reasoning
- `spoilageRisk` - High/Medium/Low
- `remainingHours` - Hours until spoilage
- `estimatedDeliveryTime` - ISO timestamp

---

### 3. `getVolunteerTasksWithAI()`
Fetch volunteer's assigned pickup/delivery tasks with AI fields.

```javascript
import { getVolunteerTasksWithAI } from '@/services/donationService'

try {
  const response = await getVolunteerTasksWithAI()
  const tasks = response.tasks // Already sorted by priority
  const count = response.count // Total tasks
  
  // Find urgent tasks
  const urgent = tasks.filter(t => t.spoilageRisk === 'High' || t.remainingHours <= 4)
} catch (error) {
  console.error('Failed:', error.message)
}
```

**Task Structure:**
```json
{
  "_id": "...",
  "foodDetails": {
    "name": "Cooked Chicken",
    "category": "Non-Veg",
    "quantity": "5 kg"
  },
  "donor": {
    "name": "John Doe",
    "email": "john@example.com",
    "address": "123 Main St"
  },
  "ngo": {
    "name": "Local NGO",
    "email": "ngo@example.com"
  },
  "priority": "High",
  "priorityReason": "Perishable, early upload",
  "spoilageRisk": "High",
  "remainingHours": 3,
  "estimatedDeliveryTime": "2026-01-17T14:00:00.000Z",
  "status": "accepted",
  "pickupStatus": "assigned",
  "pickupTime": null,
  "deliveryTime": null
}
```

---

## Key Features

✅ **Axios-based** - Modern HTTP client with interceptors
✅ **JWT Authentication** - Automatic token injection from localStorage
✅ **Error Handling** - Comprehensive error logging and handling
✅ **Full Responses** - Returns complete backend response with validation metadata
✅ **AI Fields** - All endpoints include AI-calculated fields
✅ **Logging** - Console logs for debugging and monitoring

---

## Error Handling

### All functions use try-catch pattern:
```javascript
try {
  const response = await getAllDonationsWithAI()
  // Process response
} catch (error) {
  console.error('Error:', error.message)
  // Handle error - show to user, retry, etc.
}
```

### Common Errors:
```javascript
// Not authenticated
// Error: Unauthorized

// Not authorized (wrong role)
// Error: Only NGOs can view available donations

// Server error
// Error: Failed to fetch donations
```

---

## Usage in React Components

### Basic Setup:
```javascript
import { getDonorDonationsWithAI } from '@/services/donationService'

function DonorDashboard() {
  const [donations, setDonations] = React.useState([])
  const [loading, setLoading] = React.useState(true)
  
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await getDonorDonationsWithAI()
        setDonations(response.donations)
      } catch (error) {
        console.error('Failed to load:', error)
      } finally {
        setLoading(false)
      }
    }
    
    fetchData()
  }, [])
  
  if (loading) return <div>Loading...</div>
  
  return (
    <div>
      {donations.map(d => (
        <div key={d._id}>
          <h3>{d.foodName}</h3>
          <p>Priority: {d.priority}</p>
          <p>Spoilage Risk: {d.spoilageRisk}</p>
          <p>Remaining: {d.remainingHours} hours</p>
        </div>
      ))}
    </div>
  )
}
```

---

## Advanced Usage

### Filter by AI Fields:
```javascript
const response = await getAllDonationsWithAI()

// High priority items
const highPriority = response.donations.filter(d => d.priority === 'High')

// Urgent (spoilage risk + low hours)
const urgent = response.donations.filter(
  d => d.spoilageRisk === 'High' || d.remainingHours < 6
)

// Sort by urgency
const sorted = response.donations.sort((a, b) => a.remainingHours - b.remainingHours)
```

### Validation Checking:
```javascript
const response = await getVolunteerTasksWithAI()

if (!response._validation.allFieldsPresent) {
  console.warn(`${response._validation.invalidCount} tasks missing AI fields`)
}
```

### Error Recovery:
```javascript
const getDonationsWithFallback = async () => {
  try {
    return await getDonorDonationsWithAI()
  } catch (error) {
    console.error('Primary fetch failed, retrying...')
    // Retry with exponential backoff
    await new Promise(resolve => setTimeout(resolve, 1000))
    return await getDonorDonationsWithAI()
  }
}
```

---

## Console Logging

The service logs all operations:

```
[DonationService] Fetching all donations with AI fields...
[DonationService] Successfully fetched donations {
  count: 15,
  hasValidation: true,
  validationStatus: { allFieldsPresent: true, invalidCount: 0 }
}
```

Check browser console to see:
- API requests being made
- Response counts and validation status
- Error messages if requests fail

---

## Response Structure

All three functions return this structure:

```javascript
{
  success: boolean,          // true if successful
  donations/tasks: Array,    // Array of items with AI fields
  _validation: {             // Backend validation metadata
    allFieldsPresent: boolean,
    invalidCount: number
  }
}
```

---

## Migration Guide

If you were using the old fetch-based functions, migration is simple:

```javascript
// OLD (fetch-based)
import { getNGODonations } from '@/services/donationService'
const data = await getNGODonations()

// NEW (axios-based with AI)
import { getAllDonationsWithAI } from '@/services/donationService'
const data = await getAllDonationsWithAI()
// Both still work! Old functions still available.
```

---

## Testing Checklist

- [ ] Service imports without errors
- [ ] `getAllDonationsWithAI()` returns donations with AI fields
- [ ] `getDonorDonationsWithAI()` returns only my donations
- [ ] `getVolunteerTasksWithAI()` returns tasks with full structure
- [ ] JWT token appears in Authorization header (check Network tab)
- [ ] `_validation` metadata present in responses
- [ ] Console logs appear for all requests
- [ ] Error handling works (try with wrong token)
- [ ] React components can use the functions
- [ ] AI fields accessible in component props

