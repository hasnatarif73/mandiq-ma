import { createBrowserRouter } from 'react-router-dom'
// import ApiCheck from './components/ApiCheck'
import HomePage from './pages/HomePage'
import MainLayout from './layouts/MainLayout'
import ErrorPage from './pages/ErrorPage'
import NotFoundPage from './pages/NotFoundPage'
// import PlaceholderPage from './pages/PlaceholderPage'
import AboutPage from './pages/AboutPage'
import ServicesPage from './pages/ServicesPage'
import LeadershipPage from './pages/LeadershipPage'
import WorkPage from './pages/WorkPage'
import ContactPage from './pages/ContactPage'
import LegalDocPage from './pages/LegalDocPage'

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
          
          { path: 'contact', element: <ContactPage /> },
          {
            path: 'privacy-policy',
            element: <LegalDocPage slug="privacy-policy" fallbackTitle="Privacy Policy" />,
          },
          {
            path: 'terms',
            element: <LegalDocPage slug="terms" fallbackTitle="Terms and Conditions" />,
          },
        ],
      },
    ],
  },
])