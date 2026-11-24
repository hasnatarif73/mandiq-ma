import { createBrowserRouter } from 'react-router-dom'
import ApiCheck from './components/ApiCheck'
import MainLayout from './layouts/MainLayout'
import ErrorPage from './pages/ErrorPage'
import NotFoundPage from './pages/NotFoundPage'
import PlaceholderPage from './pages/PlaceholderPage'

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
            index: true,
            element: (
              <PlaceholderPage title="Home" step="4.4">
                <ApiCheck />
              </PlaceholderPage>
            ),
          },
          { path: 'about', element: <PlaceholderPage title="About us" step="4.5" /> },
          { path: 'services', element: <PlaceholderPage title="Services" step="4.5" /> },
          { path: 'work', element: <PlaceholderPage title="Our work" step="4.6" /> },
          { path: 'leadership', element: <PlaceholderPage title="Leadership" step="4.6" /> },
          { path: 'contact', element: <PlaceholderPage title="Contact" step="4.7" /> },
          { path: 'privacy-policy', element: <PlaceholderPage title="Privacy Policy" step="4.7" /> },
          { path: 'terms', element: <PlaceholderPage title="Terms and Conditions" step="4.7" /> },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
])