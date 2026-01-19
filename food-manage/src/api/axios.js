import axios from 'axios'
import { API_BASE } from '../config/apiConfig'

// Centralized axios instance for backend API
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 10000
})

// Attach JWT token from localStorage if available
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default apiClient
