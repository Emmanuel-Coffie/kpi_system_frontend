// src/api/index.js
import axios from './axios';

export const authAPI = {
  login: (credentials) => axios.post('auth/login/', credentials),
  refreshToken: (refresh) => axios.post('auth/token/refresh/', { refresh }),
  getUserInfo: () => axios.get('auth/me/'),
  logout: () => axios.post('auth/logout/'),
   changePassword: (data) => axios.post('auth/change-password/', data, {
    headers: {
      'Content-Type': 'application/json',
    }
  }),
};

export const kpiAPI = {
  getCurrentReportingPeriod: () => axios.get('reporting/current/'),

  getPreviousReports: (year, month) => axios.get('reporting/previous/', { params: { year, month } }),
  getReportingPeriods: () => axios.get('admin/reporting-periods/'),
  createReportingPeriod: (data) => axios.post('admin/reporting-periods/', data),
  getMonthlyTargets: (year, month, directorateId) => axios.get('admin/monthly-targets/', { 
    params: { year, month, directorate_id: directorateId } 
  }),
  getDirectorates: () => axios.get('admin/directorates/'),
  createDirectorate: (data) => axios.post('admin/directorates/', data),
  updateDirectorate: (id, data) => axios.put(`admin/directorates/${id}/`, data),
  deleteDirectorate: (id) => axios.delete(`admin/directorates/${id}/`),
  setKPITarget: (data) => axios.post('admin/set-targets/', data),
  toggleTargetPermission: (periodId, allow) => axios.patch(`admin/reporting-periods/${periodId}/`, { allow_user_targets: allow }),
  activateReportingPeriod: (periodId) => axios.patch(`admin/reporting-periods/${periodId}/`, { is_active: true }),
  deactivateReportingPeriod: (periodId) => axios.patch(`admin/reporting-periods/${periodId}/`, { is_active: false }),
  getDirectorateKPIs: (directorateId) => axios.get(`directorates/${directorateId}/kpis/`),
  getKPIData: (directorateId, year, month) => axios.get('reporting/data/', {
    params: {
      directorate_id: directorateId,
      year: year,
      month: month
    }
  }),
  
  getAdminKPISubmissions: (params) => axios.get('admin/kpi-submissions/', { params }),
  updateReportingPeriod: (id, data) => axios.patch(`admin/reporting-periods/${id}/`, data),
   deleteKPIDocument: (docId) => axios.delete(`kpi-actuals/documents/${docId}/`),
  
  // Ensure upload endpoint matches backend
  uploadKPIDocuments: (kpiActualId, formData, config) => axios.post(
    `kpi-actuals/${kpiActualId}/documents/`, 
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data'
      },
      ...config
    }
  ),
  
  deleteReportingPeriod: (id) => axios.delete(`admin/reporting-periods/${id}/`),
  
  // Ensure save endpoint matches backend
   saveKPIData: (data) => axios.post('reporting/data/', data, {
  headers: {
    'Content-Type': 'application/json'
  }
}),

 getDirectorateInitiatives: (directorateId, params) => 
    axios.get(`directorates/${directorateId}/initiatives/`, { params }),
 getActivitySubmissions: (params) => axios.get('admin/activity-submissions/', { params }),
 getDirectorateReports: (params) => axios.get('admin/directorate-reports/', { params }),
getInitiatives: (params) => axios.get('initiatives/', { params }),
    
submitActivityReport: (activityId, data) => 
  axios.post(`activities/${activityId}/reports/`, data),
    
updateActivityReport: (reportId, data) => 
  axios.patch(`activity-reports/${reportId}/`, data),

  getInitiativeActivities: (initiativeId, params) => 
  axios.get(`initiatives/${initiativeId}/activities/`, { 
    params: {
      year: params.year,
      month: params.month
    }
  }),
};


export default {
  authAPI,
  kpiAPI
};