import { ENVConstants } from '@/constant/env.constants'
import axios from 'axios'

// Set the baseline URL to cleanly match your FastAPI router prefix configuration
const API_BASE_URL = ENVConstants?.VITE_APP_BACKEND_URI 
    ? `${ENVConstants.VITE_APP_BACKEND_URI}/api/v1` 
    : 'http://127.0.0.1:8000/api/v1';

export const axiosClient = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json'
    }
})

// Automatically append token properties out of localStorage into request states
axiosClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token')
        if (token) {
            config.headers.Authorization = `Bearer ${token}`
        }
        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)