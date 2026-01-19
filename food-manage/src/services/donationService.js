/**
 * Donation Service Layer
 * Wrapper around API calls for donation-related operations
 * Used by NGO, Volunteer, and Donor dashboards
 * 
 * Features:
 * - Axios-based HTTP client with JWT authentication
 * - Returns full backend responses including AI fields
 * - Comprehensive error handling and logging
 * - Support for all donation endpoints with AI enrichment
 */

import axios from 'axios'
import { API_BASE_URL } from './api'

/**
 * Create axios instance with default config
 */
const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

/**
 * Add JWT token to every request
 */
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error('[DonationService] Request interceptor error:', error)
    return Promise.reject(error)
  }
)

/**
 * Handle response errors globally
 */
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'API request failed'
    console.error('[DonationService] Response error:', {
      status: error.response?.status,
      message,
      data: error.response?.data
    })
    return Promise.reject(new Error(message))
  }
)

/**
 * Get all available donations with AI fields
 * GET /api/donations
 * 
 * Returns all donations from the database with calculated AI fields:
 * - priority: High/Medium/Low
 * - priorityReason: AI reasoning
 * - spoilageRisk: High/Medium/Low
 * - remainingHours: Hours until spoilage
 * - estimatedDeliveryTime: Estimated delivery timestamp
 * 
 * @returns {Promise<Object>} - Full backend response
 *   {
 *     success: boolean,
 *     donations: Array<{
 *       _id, foodName, category, quantity,
 *       priority, priorityReason,
 *       spoilageRisk, remainingHours, estimatedDeliveryTime,
 *       ...other fields
 *     }>,
 *     _validation: { allFieldsPresent, invalidCount }
 *   }
 * @throws {Error} If request fails
 */
export const getAllDonationsWithAI = async () => {
  try {
    console.log('[DonationService] Fetching all donations with AI fields...')
    
    const response = await axiosInstance.get('/donations/ngo')
    
    console.log('[DonationService] Successfully fetched donations', {
      count: response.data.donations?.length,
      hasValidation: !!response.data._validation,
      validationStatus: response.data._validation
    })
    
    return response.data
  } catch (error) {
    console.error('[DonationService] Failed to fetch all donations:', error.message)
    throw error
  }
}

/**
 * Get donor's own donations with AI fields
 * GET /api/donations/my
 * 
 * Returns only donations created by the authenticated donor with AI fields.
 * 
 * @returns {Promise<Object>} - Full backend response
 *   {
 *     success: boolean,
 *     donations: Array<{
 *       _id, foodName, category, quantity,
 *       priority, priorityReason,
 *       spoilageRisk, remainingHours, estimatedDeliveryTime,
 *       status, ngo, statusHistory,
 *       ...other fields
 *     }>,
 *     _validation: { allFieldsPresent, invalidCount }
 *   }
 * @throws {Error} If request fails or user is not authenticated
 */
export const getDonorDonationsWithAI = async () => {
  try {
    console.log('[DonationService] Fetching donor donations with AI fields...')
    
    const response = await axiosInstance.get('/donations/my')
    
    console.log('[DonationService] Successfully fetched donor donations', {
      count: response.data.donations?.length,
      hasValidation: !!response.data._validation,
      validationStatus: response.data._validation
    })
    
    return response.data
  } catch (error) {
    console.error('[DonationService] Failed to fetch donor donations:', error.message)
    throw error
  }
}

/**
 * Get volunteer's assigned tasks with AI fields
 * GET /api/volunteer/tasks
 * 
 * Returns all donations assigned to the authenticated volunteer with:
 * - Task-specific information (pickup address, donor, NGO details)
 * - All AI fields with spoilage calculations
 * - Pickup and delivery tracking info
 * - Sorted by priority (High → Medium → Low) then by creation time
 * 
 * @returns {Promise<Object>} - Full backend response
 *   {
 *     success: boolean,
 *     count: number,
 *     tasks: Array<{
 *       _id, foodDetails, donor, ngo,
 *       priority, priorityReason,
 *       spoilageRisk, remainingHours, estimatedDeliveryTime,
 *       status, pickupStatus, pickupTime, deliveryTime,
 *       createdAt
 *     }>,
 *     _validation: { allFieldsPresent, invalidCount }
 *   }
 * @throws {Error} If request fails or user is not a volunteer
 */
export const getVolunteerTasksWithAI = async () => {
  try {
    console.log('[DonationService] Fetching volunteer tasks with AI fields...')
    const response = await axiosInstance.get('/volunteer/tasks')

    console.log('[DonationService] Successfully fetched volunteer tasks', {
      count: response.data.count,
      hasValidation: !!response.data._validation,
      validationStatus: response.data._validation
    })

    return response.data
  } catch (error) {
    const msg = (error?.message || '').toLowerCase()
    const needsFallback = msg.includes('404') || msg.includes('not found')
    console.error('[DonationService] Failed to fetch volunteer tasks:', error.message, 'fallback?', needsFallback)

    // Fallback to legacy endpoint used in some environments
    if (needsFallback) {
      console.warn('[DonationService] Falling back to /donations/volunteer/assigned')
      const fallback = await axiosInstance.get('/donations/volunteer/assigned')

      const tasks = (fallback.data?.donations || []).map((donation) => ({
        _id: donation?._id,
        pickupAddress: donation?.pickupAddress || donation?.donor?.address || 'No address provided',
        foodDetails: {
          name: donation?.foodName,
          category: donation?.category,
          quantity: donation?.quantity
        },
        donor: {
          name: donation?.donor?.name || 'Unknown',
          email: donation?.donor?.email || '',
          address: donation?.pickupAddress || donation?.donor?.address || 'No address provided'
        },
        ngo: {
          name: donation?.ngo?.name || 'Unknown',
          email: donation?.ngo?.email || ''
        },
        priority: donation?.priority || donation?.priorityLevel || 'Low',
        priorityReason: donation?.priorityReason || 'Standard priority assessment',
        spoilageRisk: donation?.spoilageRisk || 'Low',
        remainingHours: donation?.remainingHours ?? 0,
        estimatedDeliveryTime: typeof donation?.estimatedDeliveryTime === 'number' ? donation.estimatedDeliveryTime : 120,
        status: donation?.status,
        pickupStatus: donation?.pickupStatus || 'none',
        pickupTime: donation?.pickupTime,
        deliveryTime: donation?.deliveryTime,
        createdAt: donation?.createdAt
      }))

      return {
        success: fallback.data?.success ?? true,
        count: tasks.length,
        tasks,
        _fallback: 'donations/volunteer/assigned'
      }
    }

    throw error
  }
}

/**
 * Get all available donations for NGO (existing function)
 * GET /api/donations/ngo
 * 
 * @returns {Promise<Object>} - { donations: [...] }
 */
export const getNGODonations = async () => {
  try {
    console.log('[DonationService] Fetching NGO available donations...')
    
    const response = await axiosInstance.get('/donations/ngo')
    
    console.log('[DonationService] Successfully fetched NGO donations', {
      count: response.data.donations?.length
    })
    
    return response.data
  } catch (error) {
    console.error('[DonationService] Failed to fetch NGO donations:', error.message)
    throw error
  }
}

/**
 * Accept a donation as NGO (existing function)
 * PATCH /api/donations/:id/accept
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Updated donation
 */
export const acceptDonation = async (id) => {
  try {
    console.log('[DonationService] Accepting donation:', id)
    
    const response = await axiosInstance.patch(`/donations/${id}/accept`)
    
    console.log('[DonationService] Successfully accepted donation:', id)
    
    return response.data
  } catch (error) {
    console.error('[DonationService] Failed to accept donation:', error.message)
    throw error
  }
}

/**
 * Get axios instance for advanced usage
 * Can be used directly if needed for custom requests
 * 
 * @returns {AxiosInstance} - Configured axios instance with auth
 */
export const getAxiosInstance = () => axiosInstance

export default {
  // New AI-enhanced functions
  getAllDonationsWithAI,
  getDonorDonationsWithAI,
  getVolunteerTasksWithAI,
  
  // Existing functions
  getNGODonations,
  acceptDonation,
  
  // Utilities
  getAxiosInstance
}
