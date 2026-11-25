import { createBrowserRouter } from 'react-router-dom'
// import ApiCheck from './components/ApiCheck'
import HomePage from './pages/HomePage'
import MainLayout from './layouts/MainLayout'
import ErrorPage from './pages/ErrorPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import LeadershipPage from './pages/LeadershipPage'
import WorkPage from './pages/WorkPage'

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    errorElement: <ErrorPage />, // last resort, if the layout itself crashes
    children: [
      {
        // A page that crashes shows the error INSIDE the layout, so the navbar and footer stay
        errorElement: <ErrorPage />,
        children: [
          {
            index: true, element: <HomePage /> ,
          },
          { path: 'about', element: <AboutPage /> },
          { path: 'services', element: <ServicesPage /> },
          { path: 'work', element: <WorkPage /> },
          { path: 'leadership', element: <LeadershipPage /> },
          { path: 'contact', element: <PlaceholderPage title="Contact" step="4.7" /> },
          { path: 'privacy-policy', element: <PlaceholderPage title="Privacy Policy" step="4.7" /> },
          { path: 'terms', element: <PlaceholderPage title="Terms and Conditions" step="4.7" /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])