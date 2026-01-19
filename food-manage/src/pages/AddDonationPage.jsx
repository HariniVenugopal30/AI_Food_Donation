/*
 * SAFE REBUILD: This component was rebuilt to prevent white screen crashes.
 * Previous version had issues causing blank screen rendering failures.
 * This version uses minimal dependencies and safe React patterns only.
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MainLayout from '../layouts/MainLayout'
import { API_BASE } from '../config/apiConfig'

function AddDonationPage() {
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    foodName: '',
    category: '',
    quantity: '',
    pickupAddress: '',
    imageFile: null
  })
  
  const [errors, setErrors] = useState({})
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const categories = ['Veg', 'Non-Veg', 'Bakery']

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({ ...prev, imageFile: 'Please upload a valid image file' }))
        return
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({ ...prev, imageFile: 'Image size should be less than 5MB' }))
        return
      }
      setFormData(prev => ({ ...prev, imageFile: file }))
      setErrors(prev => ({ ...prev, imageFile: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.foodName.trim()) {
      newErrors.foodName = 'Food name is required'
    }

    if (!formData.category) {
      newErrors.category = 'Please select a category'
    }

    if (!formData.quantity.trim()) {
      newErrors.quantity = 'Quantity is required'
    }

    if (!formData.pickupAddress.trim()) {
      newErrors.pickupAddress = 'Pickup address is required'
    } else if (formData.pickupAddress.trim().length < 10) {
      newErrors.pickupAddress = 'Please provide a complete address'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setErrors({ submit: 'Please log in to submit a donation.' })
        setLoading(false)
        return
      }

      const donationData = {
        foodName: formData.foodName.trim(),
        category: formData.category,
        quantity: formData.quantity.trim(),
        pickupAddress: formData.pickupAddress.trim()
      }

      const response = await fetch(`${API_BASE}/donations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(donationData)
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit donation')
      }

      setSuccess('Donation submitted successfully!')
      setFormData({
        foodName: '',
        category: '',
        quantity: '',
        pickupAddress: '',
        imageFile: null
      })
      setErrors({})

      setTimeout(() => {
        navigate('/donor')
      }, 1500)
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to submit donation. Please try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <MainLayout>
      <div className="min-h-screen bg-gray-50 p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <button
              onClick={() => navigate('/donor')}
              className="text-green-600 hover:text-green-700 font-medium mb-4 flex items-center"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Add Food Donation</h1>
            <p className="text-gray-600">Fill in the details to donate food to those in need</p>
          </div>

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-6">
              {success}
            </div>
          )}

          {errors.submit && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {errors.submit}
            </div>
          )}

          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 space-y-6">
            <div>
              <label htmlFor="foodName" className="block text-sm font-medium text-gray-700 mb-2">
                Food Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="foodName"
                name="foodName"
                value={formData.foodName}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.foodName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., Fresh Vegetables, Cooked Rice"
              />
              {errors.foodName && (
                <p className="text-red-600 text-sm mt-1">{errors.foodName}</p>
              )}
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.category ? 'border-red-500' : 'border-gray-300'
                }`}
              >
                <option value="">Select a category</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-600 text-sm mt-1">{errors.category}</p>
              )}
            </div>

            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-2">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="quantity"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.quantity ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., 10 kg, 5 portions, 2 dozen"
              />
              {errors.quantity && (
                <p className="text-red-600 text-sm mt-1">{errors.quantity}</p>
              )}
            </div>

            <div>
              <label htmlFor="pickupAddress" className="block text-sm font-medium text-gray-700 mb-2">
                Pickup Address <span className="text-red-500">*</span>
              </label>
              <textarea
                id="pickupAddress"
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleChange}
                rows="3"
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${
                  errors.pickupAddress ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter complete pickup address with landmarks"
              />
              {errors.pickupAddress && (
                <p className="text-red-600 text-sm mt-1">{errors.pickupAddress}</p>
              )}
            </div>

            <div>
              <label htmlFor="imageFile" className="block text-sm font-medium text-gray-700 mb-2">
                Upload Image (Optional)
              </label>
              <div className="flex items-center gap-4">
                <input
                  type="file"
                  id="imageFile"
                  name="imageFile"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <label
                  htmlFor="imageFile"
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg border border-gray-300 hover:bg-gray-200 cursor-pointer transition-colors"
                >
                  Choose File
                </label>
                {formData.imageFile && (
                  <span className="text-sm text-gray-600">{formData.imageFile.name}</span>
                )}
              </div>
              {errors.imageFile && (
                <p className="text-red-600 text-sm mt-1">{errors.imageFile}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">Max size: 5MB. Formats: JPG, PNG, GIF</p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 py-3 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? 'Submitting...' : 'Submit Donation'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/donor')}
                className="px-6 py-3 bg-gray-200 text-gray-700 font-semibold rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>

          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Note:</span> Your donation will be reviewed by NGOs. 
              You will be able to track its status from your dashboard.
            </p>
          </div>
        </div>
      </div>
    </MainLayout>
  )
}

export default AddDonationPage
