import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Interceptor для добавления токена
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Interceptor для обработки ошибок
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authService = {
    login: (email, password) => api.post('/auth/login', { email, password })
};

export const employeeService = {
    getAll: (search, role) => api.get('/employees', { params: { search, role } }),
    getById: (id) => api.get(`/employees/${id}`),
    create: (data) => api.post('/employees', data),
    update: (id, data) => api.put(`/employees/${id}`, data),
    delete: (id) => api.delete(`/employees/${id}`)
};

export const projectService = {
    getAll: (archived) => api.get('/projects', { params: { archived } }),
    getById: (id) => api.get(`/projects/${id}`),
    create: (data) => api.post('/projects', data),
    update: (id, data) => api.put(`/projects/${id}`, data),
    archive: (id) => api.post(`/projects/${id}/archive`),
    delete: (id) => api.delete(`/projects/${id}`)
};

export const taskService = {
    getAll: () => api.get('/tasks'),
    getByProject: (projectId) => api.get(`/tasks/project/${projectId}`),
    getById: (id) => api.get(`/tasks/${id}`),
    create: (data) => api.post('/tasks', data),
    update: (id, data) => api.put(`/tasks/${id}`, data),
    updateStatus: (id, statusId) => api.patch(`/tasks/${id}/status`, { status_id: statusId }),
    delete: (id) => api.delete(`/tasks/${id}`)
};

export const statusService = {
    getAll: () => api.get('/statuses')
};

export const assignmentService = {
    getByTask: (taskId) => api.get(`/assignments/task/${taskId}`),
    getByEmployee: (employeeId) => api.get(`/assignments/employee/${employeeId}`),
    create: (data) => api.post('/assignments', data),
    delete: (id) => api.delete(`/assignments/${id}`)
};

export const timeEntryService = {
    getByAssignment: (assignmentId) => api.get(`/time-entries/assignment/${assignmentId}`),
    getByEmployee: (employeeId, startDate, endDate) => 
        api.get(`/time-entries/employee/${employeeId}`, { params: { startDate, endDate } }),
    create: (data) => api.post('/time-entries', data),
    delete: (id) => api.delete(`/time-entries/${id}`)
};

export const reportService = {
    getProjectReport: (projectId) => api.get(`/reports/project/${projectId}`),
    getEmployeeLoadReport: (startDate, endDate) => 
        api.get('/reports/employee-load', { params: { startDate, endDate } })
};

export default api;

