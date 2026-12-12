import axios from 'axios'

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'https://nutrify-1-qajv.onrender.com').replace(/\/+$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type':'application/json',
  },
})

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function decodeJwtUser(token) {
  if (!token || typeof token !== 'string') return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    )
    const payload = JSON.parse(jsonPayload)
    if (!payload?.id) return null
    return {
      id: payload.id,
      role: payload.role || 'User',
      email: payload.email || '',
    }
  } catch {
    return null
  }
}

export function getTodayInputDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Formats YYYY-MM-DD into D/M/YYYY to match Backend/index.js GET /mytrack/:id/:date
 */
export function toBackendTrackDate(yyyyMmDd) {
  const parsed = new Date(yyyyMmDd)
  if (Number.isNaN(parsed.getTime())) {
    const now = new Date()
    return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`
  }
  return `${parsed.getDate()}/${parsed.getMonth() + 1}/${parsed.getFullYear()}`
}

export function extractErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (typeof err?.response?.data === 'string') {
    return err.response.data
  }
  if (err?.response?.data?.message) {
    return err.response.data.message
  }
  if (err?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection or backend server.'
  }
  return fallback
}

// AUTH
export async function loginApi({ email, password }) {
  const response = await apiClient.post('/api/users/login', {
    Email: email,
    Password: password,
  })
  return response.data
}

export async function registerApi(userData) {
  const response = await apiClient.post('/api/users/register', {
    Name: userData.Name,
    Age: userData.Age,
    Email: userData.Email,
    Password: userData.Password,
    Height: userData.Height,
    Weight: userData.Weight,
    Role: userData.Role || 'User',
  })
  return response.data
}

// FOODS
export async function fetchAllFoods() {
  const response = await apiClient.get('/api/foods/foods')
  return Array.isArray(response.data) ? response.data : []
}

export async function searchFoodsByName(name) {
  const trimmed = name.trim()
  if (!trimmed) {
    return fetchAllFoods()
  }
  const response = await apiClient.get(`/api/foods/foods/${encodeURIComponent(trimmed)}`)
  return Array.isArray(response.data) ? response.data : []
}

// TRACKING
export async function fetchTrackByDate(userId, yyyyMmDd) {
  const response = await apiClient.get(`/api/tracks/mytrack/${encodeURIComponent(userId)}/${encodeURIComponent(yyyyMmDd)}`)
  return Array.isArray(response.data) ? response.data : []
}

export async function addFoodTrackApi({ userID, foodID, date, quantity }) {
  const response = await apiClient.post('/api/tracks/addfoodTrack', {
    userID,
    foodID,
    date: toBackendTrackDate(date),
    quantity: Number(quantity),
  })
  return response.data
}

// ADMIN
export async function fetchAllUsersAdmin() {
  const response = await apiClient.get('/users')
  return Array.isArray(response.data) ? response.data : []
}

export async function addFoodAdmin(foodPayload) {
  const response = await apiClient.post('/api/foods/addNewFood', foodPayload)
  return response.data
}
