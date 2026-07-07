import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'
import { Provider } from 'react-redux'
import { store } from './redux/store'
import MainContext from './context/MainContext.jsx'
import { ToastContainer } from 'react-toastify'

// CRITICAL FIX: Imports the structural CSS files needed to render toast alerts correctly
import 'react-toastify/dist/ReactToastify.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <MainContext>
          {/* Enhanced Toast configuration to prevent modal popups from freezing state updates */}
          <ToastContainer 
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />
          <App />
        </MainContext>
      </Provider>
    </BrowserRouter>
  </StrictMode>,
)