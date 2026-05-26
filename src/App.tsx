import './App.css'
import { BrowserRouter, Route, Routes } from "react-router-dom";
import HomePage from './pages/HomePage.tsx'
import Layout from './components/Layout.tsx'

function App() {

  return (
      <>
          <BrowserRouter>
              <Routes>
                  <Route path='/' element={<Layout />} >
                      <Route index element={<HomePage />} />
                      {/*<Route path='login' element={} />*/}
                  </Route>
              </Routes>
          </BrowserRouter>
      </>
  )
}

export default App
