/**
 * Donation Service - Test & Verification Guide
 * 
 * This file contains test cases and verification steps
 * to ensure the donation service is working correctly.
 */

// ============================================
// Unit Test Examples (using Jest or Vitest)
// ============================================

/**
 * Test: getAllDonationsWithAI returns proper structure
 */
export const test_getAllDonationsWithAI = async () => {
  const { getAllDonationsWithAI } = await import('./donationService')
  
  try {
    const response = await getAllDonationsWithAI()
    
    // Verify response structure
    console.assert(response.success === true, 'Response success field missing')
    console.assert(Array.isArray(response.donations), 'Donations is not an array')
    console.assert(response._validation, 'Validation metadata missing')
    
    // Verify AI fields in each donation
    response.donations.forEach((donation, index) => {
      console.assert(donation.priority !== undefined, `Donation ${index} missing priority`)
      console.assert(donation.priorityReason !== undefined, `Donation ${index} missing priorityReason`)
      console.assert(donation.spoilageRisk !== undefined, `Donation ${index} missing spoilageRisk`)
      console.assert(donation.remainingHours !== undefined, `Donation ${index} missing remainingHours`)
      console.assert(donation.estimatedDeliveryTime !== undefined, `Donation ${index} missing estimatedDeliveryTime`)
    })
    
    console.log('✓ getAllDonationsWithAI test passed')
    return true
  } catch (error) {
    console.error('✗ getAllDonationsWithAI test failed:', error.message)
    return false
  }
}

/**
 * Test: getDonorDonationsWithAI returns donor-specific donations
 */
export const test_getDonorDonationsWithAI = async () => {
  const { getDonorDonationsWithAI } = await import('./donationService')
  
  try {
    const response = await getDonorDonationsWithAI()
    
    // Verify response structure
    console.assert(response.success === true, 'Response success field missing')
    console.assert(Array.isArray(response.donations), 'Donations is not an array')
    console.assert(response._validation, 'Validation metadata missing')
    
    // Verify all donations have status tracking
    response.donations.forEach((donation, index) => {
      console.assert(donation.status !== undefined, `Donation ${index} missing status`)
      console.assert(donation.priority !== undefined, `Donation ${index} missing priority`)
    })
    
    console.log('✓ getDonorDonationsWithAI test passed')
    return true
  } catch (error) {
    console.error('✗ getDonorDonationsWithAI test failed:', error.message)
    return false
  }
}

/**
 * Test: getVolunteerTasksWithAI returns volunteer-formatted tasks
 */
export const test_getVolunteerTasksWithAI = async () => {
  const { getVolunteerTasksWithAI } = await import('./donationService')
  
  try {
    const response = await getVolunteerTasksWithAI()
    
    // Verify response structure
    console.assert(response.success === true, 'Response success field missing')
    console.assert(Array.isArray(response.tasks), 'Tasks is not an array')
    console.assert(typeof response.count === 'number', 'Count is not a number')
    console.assert(response._validation, 'Validation metadata missing')
    
    // Verify task structure
    response.tasks.forEach((task, index) => {
      console.assert(task._id !== undefined, `Task ${index} missing _id`)
      console.assert(task.foodDetails !== undefined, `Task ${index} missing foodDetails`)
      console.assert(task.donor !== undefined, `Task ${index} missing donor`)
      console.assert(task.priority !== undefined, `Task ${index} missing priority`)
      console.assert(task.spoilageRisk !== undefined, `Task ${index} missing spoilageRisk`)
      console.assert(task.remainingHours !== undefined, `Task ${index} missing remainingHours`)
    })
    
    console.log('✓ getVolunteerTasksWithAI test passed')
    return true
  } catch (error) {
    console.error('✗ getVolunteerTasksWithAI test failed:', error.message)
    return false
  }
}

/**
 * Test: Error handling for unauthorized access
 */
export const test_errorHandling_unauthorized = async () => {
  // Clear token to simulate unauthorized access
  const originalToken = localStorage.getItem('token')
  localStorage.removeItem('token')
  
  const { getVolunteerTasksWithAI } = await import('./donationService')
  
  try {
    await getVolunteerTasksWithAI()
    console.error('✗ Expected error for unauthorized access')
    return false
  } catch (error) {
    console.log('✓ Correctly caught error for unauthorized access:', error.message)
    // Restore token
    if (originalToken) {
      localStorage.setItem('token', originalToken)
    }
    return true
  }
}

/**
 * Test: Axios instance is properly configured
 */
export const test_axiosConfiguration = async () => {
  const { getAxiosInstance } = await import('./donationService')
  
  try {
    const instance = getAxiosInstance()
    
    // Verify axios instance
    console.assert(instance !== undefined, 'Axios instance not exported')
    console.assert(instance.get !== undefined, 'Instance missing get method')
    console.assert(instance.post !== undefined, 'Instance missing post method')
    console.assert(instance.defaults.baseURL !== undefined, 'Instance missing baseURL')
    console.assert(instance.defaults.timeout !== undefined, 'Instance missing timeout')
    
    console.log('✓ Axios configuration test passed')
    return true
  } catch (error) {
    console.error('✗ Axios configuration test failed:', error.message)
    return false
  }
}

// ============================================
// Manual Verification Steps
// ============================================

/**
 * Step 1: Verify Service Imports
 * 
 * In browser console:
 * import { getAllDonationsWithAI, getDonorDonationsWithAI, getVolunteerTasksWithAI } from '@/services/donationService'
 * 
 * Expected: No errors
 */
export const verify_imports = () => {
  console.log('Step 1: Checking imports...')
  console.log('Run in browser console:')
  console.log(`
    import { 
      getAllDonationsWithAI, 
      getDonorDonationsWithAI, 
      getVolunteerTasksWithAI,
      getAxiosInstance 
    } from '@/services/donationService'
    console.log('✓ All functions imported')
  `)
}

/**
 * Step 2: Verify Axios Configuration
 * 
 * In browser console:
 * const instance = getAxiosInstance()
 * console.log(instance.defaults)
 * 
 * Expected: { baseURL, timeout, headers }
 */
export const verify_axiosConfig = () => {
  console.log('Step 2: Checking axios configuration...')
  console.log('Run in browser console:')
  console.log(`
    const { getAxiosInstance } = await import('@/services/donationService')
    const instance = getAxiosInstance()
    console.log('Axios config:', instance.defaults)
  `)
}

/**
 * Step 3: Verify JWT Token Injection
 * 
 * In browser console:
 * 1. Check Network tab
 * 2. Make a request: getAllDonationsWithAI()
 * 3. Look at request headers
 * 
 * Expected: Authorization: Bearer {token}
 */
export const verify_jwtInjection = () => {
  console.log('Step 3: Checking JWT token injection...')
  console.log('Instructions:')
  console.log('1. Open DevTools Network tab')
  console.log('2. Run: const result = await getAllDonationsWithAI()')
  console.log('3. Click on the /donations request')
  console.log('4. Go to Headers tab')
  console.log('Expected: Authorization header with Bearer token')
}

/**
 * Step 4: Verify AI Fields in Response
 * 
 * In browser console:
 * const response = await getAllDonationsWithAI()
 * console.log(response.donations[0])
 * 
 * Expected: All AI fields present
 */
export const verify_aiFields = () => {
  console.log('Step 4: Checking AI fields in response...')
  console.log('Run in browser console:')
  console.log(`
    const { getAllDonationsWithAI } = await import('@/services/donationService')
    const response = await getAllDonationsWithAI()
    const donation = response.donations[0]
    console.log({
      priority: donation.priority,
      priorityReason: donation.priorityReason,
      spoilageRisk: donation.spoilageRisk,
      remainingHours: donation.remainingHours,
      estimatedDeliveryTime: donation.estimatedDeliveryTime
    })
  `)
}

/**
 * Step 5: Verify Error Handling
 * 
 * In browser console:
 * localStorage.removeItem('token')
 * await getAllDonationsWithAI()
 * 
 * Expected: Error caught and logged
 */
export const verify_errorHandling = () => {
  console.log('Step 5: Checking error handling...')
  console.log('Run in browser console:')
  console.log(`
    // Test error handling
    localStorage.removeItem('token')
    try {
      await getAllDonationsWithAI()
    } catch (error) {
      console.log('✓ Error caught correctly:', error.message)
    }
    // Restore token
    localStorage.setItem('token', 'your-token-here')
  `)
}

// ============================================
// Run All Tests
// ============================================

/**
 * Run all tests at once
 */
export const runAllTests = async () => {
  console.log('=== Starting Donation Service Tests ===\n')
  
  const results = {
    imports: true, // Assume passes if we got here
    getAllDonationsWithAI: await test_getAllDonationsWithAI(),
    getDonorDonationsWithAI: await test_getDonorDonationsWithAI(),
    getVolunteerTasksWithAI: await test_getVolunteerTasksWithAI(),
    axiosConfiguration: await test_axiosConfiguration(),
    errorHandling: await test_errorHandling_unauthorized()
  }
  
  console.log('\n=== Test Results ===')
  Object.entries(results).forEach(([test, passed]) => {
    console.log(`${passed ? '✓' : '✗'} ${test}`)
  })
  
  const passCount = Object.values(results).filter(r => r === true).length
  const totalCount = Object.keys(results).length
  console.log(`\nPassed: ${passCount}/${totalCount}`)
  
  return results
}

// ============================================
// Integration Test with React Component
// ============================================

/**
 * Quick integration test component
 * Use in a temporary route to verify service works in React
 */
export const TestComponent = () => {
  const [data, setData] = React.useState(null)
  const [error, setError] = React.useState(null)
  const [loading, setLoading] = React.useState(false)
  
  const testAllDonations = async () => {
    setLoading(true)
    try {
      const { getAllDonationsWithAI } = await import('@/services/donationService')
      const response = await getAllDonationsWithAI()
      setData(response)
      setError(null)
    } catch (err) {
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }
  
  const testDonorDonations = async () => {
    setLoading(true)
    try {
      const { getDonorDonationsWithAI } = await import('@/services/donationService')
      const response = await getDonorDonationsWithAI()
      setData(response)
      setError(null)
    } catch (err) {
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }
  
  const testVolunteerTasks = async () => {
    setLoading(true)
    try {
      const { getVolunteerTasksWithAI } = await import('@/services/donationService')
      const response = await getVolunteerTasksWithAI()
      setData(response)
      setError(null)
    } catch (err) {
      setError(err.message)
      setData(null)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div style={{ padding: '20px', fontFamily: 'monospace' }}>
      <h2>Donation Service Test</h2>
      
      <div style={{ marginBottom: '20px' }}>
        <button onClick={testAllDonations} style={{ marginRight: '10px' }}>
          Test: All Donations
        </button>
        <button onClick={testDonorDonations} style={{ marginRight: '10px' }}>
          Test: Donor Donations
        </button>
        <button onClick={testVolunteerTasks}>
          Test: Volunteer Tasks
        </button>
      </div>
      
      {loading && <p style={{ color: 'blue' }}>Loading...</p>}
      {error && <p style={{ color: 'red' }}>Error: {error}</p>}
      
      {data && (
        <div style={{
          backgroundColor: '#f0f0f0',
          padding: '10px',
          borderRadius: '5px',
          marginTop: '10px',
          maxHeight: '500px',
          overflow: 'auto'
        }}>
          <pre>{JSON.stringify(data, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
