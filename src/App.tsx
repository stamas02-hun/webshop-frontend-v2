import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import HomePage from './pages/HomePage.tsx'
import Layout from './components/Layout.tsx'
import LoginPage from "./pages/LoginPage.tsx"
import SignupPage from "./pages/SignupPage.tsx"

function App() {

  return (
      <>
          <BrowserRouter>
              <Routes>
                  <Route path='/' element={<Layout />} >
                      <Route index element={<HomePage />} />
                      <Route path='login' element={<LoginPage />} />
                      <Route path='signup' element={<SignupPage />} />
                  </Route>
              </Routes>
          </BrowserRouter>
          <Toaster
              position='top-right'
              reverseOrder={ true }
              containerStyle={{ top: '80px', gap: '16px'}}
              toastOptions={{
                  duration: 30000,
                  removeDelay: 500,
                  className: '!bg-black/35 !text-white my-1',
                  success: {
                      className: '![background:var(--background-primary-green)] my-1'
                  },
                  error: {
                      className: '![background:var(--background-primary-red)] my-1'
                  }
              }}
          />
      </>
  )
}

export default App
