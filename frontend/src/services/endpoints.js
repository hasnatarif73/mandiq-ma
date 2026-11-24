import { api } from './api'

// Each function returns just the data, not the whole Axios response.
export const getSiteSettings = () => api.get('/site-settings/').then((r) => r.data)
export const getServices = () => api.get('/services/').then((r) => r.data) // plain list
export const getPortfolio = (params) => api.get('/portfolio/', { params }).then((r) => r.data) // paginated: { count, next, previous, results }
export const getTeam = () => api.get('/team/').then((r) => r.data) // plain list
export const getLegalPage = (slug) => api.get(`/legal/${slug}/`).then((r) => r.data)
export const submitContact = (payload) => api.post('/contact/', payload).then((r) => r.data)