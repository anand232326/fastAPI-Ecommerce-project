import React, { createContext, useContext, useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { removeUser, setUser, UserSlicePath } from '@/redux/slice/user.slice'
import { toast } from 'react-toastify'
import { axiosClient } from '@/utils/axiosClient'
import LoaderComponent from '@/components/ui/LoaderComponent'
import { useNavigate } from 'react-router-dom'

const AuthContext = createContext({
  user: null,
  fetchUserProfile: () => {},
  logoutUser: () => {},
})

export const useAuthContext = () => useContext(AuthContext)

export const AuthContextProvider = ({ children }) => {
  const user = useSelector(UserSlicePath)
  const dispatch = useDispatch()
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  /**
   * Fetch User Profile with FastAPI-specific path handling
   */
  const fetchUserProfile = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem("token") || ""
      
      // Enforce clean state unlock for guest visitors
      if (!token) {
        setLoading(false)
        return 
      }

      let response;
      try {
        // 1. Try standard REST clean routing path
        response = await axiosClient.get("/auth/profile", {
          headers: { 'Authorization': 'Bearer ' + token }
        })
      } catch (err) {
        // 2. Fallback: If FastAPI strictly demands a trailing slash, retry automatically
        if (err?.response?.status === 404) {
          response = await axiosClient.get("/auth/profile/", {
            headers: { 'Authorization': 'Bearer ' + token }
          })
        } else {
          throw err; // Forward any non-404 network errors to the main catch block
        }
      }
      
      const data = response.data
      dispatch(setUser(data))
      
    } catch (error) {
      // Clear out mutated or expired tokens cleanly
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        localStorage.removeItem("token")
        dispatch(removeUser())
      }
      console.error("Authentication handshake rejected:", error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserProfile()
  }, [])

  /**
   * Clear user sessions safely
   */
  const logoutUser = () => {
    localStorage.removeItem("token")
    dispatch(removeUser())
    toast.success("Logout Success")
    navigate("/")
  }

  if (loading) {
    return (
      <div className='h-screen flex items-center justify-center'>
        <LoaderComponent />
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, logoutUser, fetchUserProfile }}>
      {children}
    </AuthContext.Provider>
  )
}