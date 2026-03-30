import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import AuthForm from './components/register'
import TeacherDashboard from './components/teacher' 
import StudentDashboard from './components/student'
import { Routes, Route } from 'react-router-dom'
import AdminDashboard from './components/admin'

function App() {
  

  return (
    <>
    
         <Routes>
        <Route path="/" element={<AuthForm />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/teacher" element={<TeacherDashboard />} />
      </Routes>

    </>
  )
}

export default App
