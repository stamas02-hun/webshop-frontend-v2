import './App.css'
import { BrowserRouter, Route, Routes } from "react-router-dom"
import HomePage from './pages/HomePage.tsx'
import Layout from './components/Layout.tsx'
import LoginPage from "./pages/LoginPage.tsx"
import SignupPage from "./pages/SignupPage.tsx";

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
      </>
  )
}

export default App
