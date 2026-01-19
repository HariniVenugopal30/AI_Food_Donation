/**
 * API Service Layer
 * Centralizes all API calls to backend
 * 
 * Backend Base URL: configurable via Vite env `VITE_API_BASE_URL`
 * 
 * Authentication: JWT token stored in localStorage
 * - Token key: 'token'
 * - User key: 'user'
 */

import { API_BASE } from '../config/apiConfig'

export const API_BASE_URL = API_BASE

/**
 * Helper function to get auth headers
 */
export const getAuthHeaders = () => {
  const token = localStorage.getItem('token')
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  }
}

/**
 * Helper function to handle API responses
 */
export const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }))
    throw new Error(error.message || 'Request failed')
  }
  return response.json()
}

// ============================================
// AUTHENTICATION APIs
// ============================================

/**
 * Register a new user
 * POST /api/auth/register
 * 
 * @param {Object} userData - User registration data
 * @param {string} userData.name - User's full name
 * @param {string} userData.email - User's email
 * @param {string} userData.password - User's password
 * @param {string} userData.role - User's role (donor/ngo/volunteer)
 * @returns {Promise<Object>} - { token, user }
 */
export const registerUser = async (userData) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData)
  })
  return handleResponse(response)
}

/**
 * Login user
 * POST /api/auth/login
 * 
 * @param {Object} credentials - Login credentials
 * @param {string} credentials.email - User's email
 * @param {string} credentials.password - User's password
 * @returns {Promise<Object>} - { token, user }
 */
export const loginUser = async (credentials) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  })
  return handleResponse(response)
}

// ============================================
// FOOD DONATION APIs
// ============================================

/**
 * Get all food donations (filtered by donor on backend)
 * GET /api/food
 * 
 * @returns {Promise<Array>} - Array of food donation objects
 */
export const getAllDonations = async () => {
  const response = await fetch(`${API_BASE_URL}/food`, {
    method: 'GET',
    headers: getAuthHeaders()
  })
  return handleResponse(response)
}

/**
 * Get a single food donation by ID
 * GET /api/food/:id
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Food donation object
 */
export const getDonationById = async (id) => {
  const response = await fetch(`${API_BASE_URL}/donations/${id}`, {
    method: 'GET',
    headers: getAuthHeaders()
  })
  return handleResponse(response)
}

/**
 * Create a new food donation
 * POST /api/food
 * 
 * Backend will automatically call AI service for analysis:
 * - AI categorization
 * - Shelf-life prediction
 * - Priority calculation
 * 
 * @param {Object} donationData - Donation data
 * @param {string} donationData.foodName - Name of the food
 * @param {string} donationData.category - Food category (Veg/Non-Veg/Bakery)
 * @param {string} donationData.quantity - Quantity with unit
 * @param {string} donationData.pickupLocation - Pickup address
 * @param {string} [donationData.imageUrl] - Optional image URL
 * @returns {Promise<Object>} - { success, food, aiAnalysis }
 */
export const createDonation = async (donationData) => {
  const response = await fetch(`${API_BASE_URL}/donations`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify(donationData)
  })
  return handleResponse(response)
}

/**
 * Update food donation status
 * PATCH /api/food/:id/status
 * 
 * Used by NGOs to accept donations, volunteers to update pickup/delivery status
 * 
 * @param {string} id - Donation ID
 * @param {string} status - New status (uploaded/accepted/picked/delivered)
 * @returns {Promise<Object>} - Updated food donation object
 */
export const updateDonationStatus = async (id, status) => {
  const response = await fetch(`${API_BASE_URL}/food/${id}/status`, {
    method: 'PATCH',
    headers: getAuthHeaders(),
    body: JSON.stringify({ status })
  })
  return handleResponse(response)
}

/**
 * Delete a food donation
 * DELETE /api/food/:id
 * 
 * Only donors can delete their own donations
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Success message
 */
export const deleteDonation = async (id) => {
  const response = await fetch(`${API_BASE_URL}/food/${id}`, {
    method: 'DELETE',
    headers: getAuthHeaders()
  })
  return handleResponse(response)
}

// ============================================
// DONOR-SPECIFIC APIs
// ============================================

/**
 * Get donations for the logged-in donor
 * GET /api/food (filtered client-side for now)
 * 
 * TODO: Backend should add /api/food/my-donations endpoint
 * 
 * @returns {Promise<Array>} - Array of donor's food donations
 */
export const getMyDonations = async (status) => {
  const query = status ? `?status=${encodeURIComponent(status)}` : ''

  const response = await fetch(`${API_BASE_URL}/donations/my${query}`, {
    method: 'GET',
    headers: getAuthHeaders()
  })

  const data = await handleResponse(response)
  return data.donations || []
}

/**
 * Get donation statistics for donor
 * Calculates stats from donation list
 * 
 * TODO: Backend could add /api/food/stats endpoint for better performance
 * 
 * @returns {Promise<Object>} - { total, delivered, pending, inTransit }
 */
export const getDonorStats = async () => {
  const donations = await getMyDonations()
  
  return {
    total: donations.length,
    delivered: donations.filter(d => d.status === 'delivered').length,
    pending: donations.filter(d => d.status === 'uploaded' || d.status === 'accepted').length,
    inTransit: donations.filter(d => d.status === 'picked_up').length
  }
}

// ============================================
// NGO-SPECIFIC APIs
// ============================================

/**
 * Get all available donations for NGO
 * GET /api/food
 * 
 * Filters donations with status='uploaded' or 'accepted'
 * 
 * @returns {Promise<Array>} - Array of available donations
 */
export const getAvailableDonations = async () => {
  const response = await fetch(`${API_BASE_URL}/donations/available`, {
    method: 'GET',
    headers: getAuthHeaders()
  })

  const data = await handleResponse(response)
  return data.donations || []
}

/**
 * Accept a donation (NGO action)
 * PATCH /api/food/:id/status
 * 
 * Changes status from 'uploaded' to 'accepted'
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Updated donation
 */
export const acceptDonation = async (id) => {
  return updateDonationStatus(id, 'accepted')
}

// ============================================
// VOLUNTEER-SPECIFIC APIs
// ============================================

/**
 * Mark donation as picked up (Volunteer action)
 * PATCH /api/food/:id/status
 * 
 * Changes status from 'accepted' to 'picked'
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Updated donation
 */
export const markAsPicked = async (id) => {
  return updateDonationStatus(id, 'picked')
}

/**
 * Mark donation as delivered (Volunteer action)
 * PATCH /api/food/:id/status
 * 
 * Changes status from 'picked' to 'delivered'
 * 
 * @param {string} id - Donation ID
 * @returns {Promise<Object>} - Updated donation
 */
export const markAsDelivered = async (id) => {
  return updateDonationStatus(id, 'delivered')
}

// ============================================
// UTILITY/HEALTH CHECK APIs
// ============================================

/**
 * Health check endpoint
 * GET /api/health
 * 
 * @returns {Promise<Object>} - { status, message }
 */
export const healthCheck = async () => {
  const response = await fetch(`${API_BASE_URL}/health`)
  return handleResponse(response)
}

/**
 * Test endpoint
 * GET /api/test
 * 
 * @returns {Promise<Object>} - Test response
 */
export const testAPI = async () => {
  const response = await fetch(`${API_BASE_URL}/test`)
  return handleResponse(response)
}

// ============================================
// FUTURE AI SERVICE INTEGRATION
// ============================================

/**
 * FUTURE: Analyze food image with AI
 * POST /api/ai/analyze-food
 * 
 * Currently handled automatically by backend when creating donation
 * This is for potential direct AI calls from frontend
 * 
 * @param {FormData} formData - FormData with image file
 * @returns {Promise<Object>} - AI analysis results
 */
export const analyzeFood = async (formData) => {
  // TODO: Implement when direct frontend-AI integration is needed
  // const response = await fetch('http://localhost:5001/api/ai/analyze-food', {
  //   method: 'POST',
  //   headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
  //   body: formData
  // })
  // return handleResponse(response)
  
  throw new Error('Direct AI analysis not yet implemented. Use createDonation() instead.')
}

// ============================================
// EXPORT ALL APIs
// ============================================

export default {
  // Auth
  registerUser,
  loginUser,
  
  // Food Donations
  getAllDonations,
  getDonationById,
  createDonation,
  updateDonationStatus,
  deleteDonation,
  
  // Donor
  getMyDonations,
  getDonorStats,
  
  // NGO
  getAvailableDonations,
  acceptDonation,
  
  // Volunteer
  markAsPicked,
  markAsDelivered,
  
  // Utility
  healthCheck,
  testAPI,
  
  // AI (Future)
  analyzeFood
}
