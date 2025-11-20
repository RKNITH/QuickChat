import React, { useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Profile from './pages/Profile.jsx'
import { Toaster } from 'react-hot-toast'
import { AuthContext } from './context/AuthContext.jsx'

const App = () => {

  const { authUser, loading } = useContext(AuthContext)

  // ⭐ Prevent redirect before auth check completes
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen text-xl font-semibold">
        Checking Authentication...
      </div>
    )
  }

  return (
    <div className="bg-[url('/bgImage.svg')] bg-contain">
      <Toaster />
      <Routes>
        <Route path='/' element={authUser ? <Home /> : <Navigate to='/login' />} />
        <Route path='/login' element={!authUser ? <Login /> : <Navigate to='/' />} />
        <Route path='/profile' element={authUser ? <Profile /> : <Navigate to='/login' />} />
      </Routes>
    </div>
  )
}

export default App
