import React, { useEffect, useState } from 'react';
import {
    Box,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Button,
    Card,
    CardContent,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper
} from '@mui/material';
import { projectService, reportService } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Reports = () => {
    const [projects, setProjects] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [projectReport, setProjectReport] = useState(null);
    const [employeeLoadReport, setEmployeeLoadReport] = useState([]);

    useEffect(() => {
        loadProjects();
        loadEmployeeLoadReport();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            loadProjectReport();
        }
    }, [selectedProject]);

    const loadProjects = async () => {
        try {
            const response = await projectService.getAll(false);
            setProjects(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки проектов');
        }
    };

    const loadProjectReport = async () => {
        try {
            const response = await reportService.getProjectReport(selectedProject);
            setProjectReport(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки отчёта');
        }
    };

    const loadEmployeeLoadReport = async () => {
        try {
            const response = await reportService.getEmployeeLoadReport();
            setEmployeeLoadReport(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки отчёта по загрузке');
        }
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Отчёты
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Отчёт по проекту
                            </Typography>
                            <FormControl fullWidth sx={{ mb: 2 }}>
                                <InputLabel>Проект</InputLabel>
                                <Select
                                    value={selectedProject}
                                    onChange={(e) => setSelectedProject(e.target.value)}
                                    label="Проект"
                                >
                                    {projects.map((project) => (
                                        <MenuItem key={project.project_id} value={project.project_id.toString()}>
                                            {project.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            {projectReport && (
                                <Box>
                                    <Typography variant="subtitle1" gutterBottom>
                                        {projectReport.project.name}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Бюджет (план): {projectReport.project.budget_plan.toLocaleString()} ₽
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Бюджет (факт): {projectReport.project.budget_fact.toLocaleString()} ₽
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Трудозатраты (план): {projectReport.effort.effort_plan || 0} ч.
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" gutterBottom>
                                        Трудозатраты (факт): {projectReport.effort.effort_fact || 0} ч.
                                    </Typography>

                                    <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
                                        Статистика задач по статусам:
                                    </Typography>
                                    <TableContainer>
                                        <Table size="small">
                                            <TableHead>
                                                <TableRow>
                                                    <TableCell>Статус</TableCell>
                                                    <TableCell>Количество</TableCell>
                                                    <TableCell>Трудозатраты (план)</TableCell>
                                                </TableRow>
                                            </TableHead>
                                            <TableBody>
                                                {projectReport.tasksStats.map((stat, idx) => (
                                                    <TableRow key={idx}>
                                                        <TableCell>{stat.status_name || 'Без статуса'}</TableCell>
                                                        <TableCell>{stat.task_count}</TableCell>
                                                        <TableCell>{stat.total_effort_plan || 0} ч.</TableCell>
                                                    </TableRow>
                                                ))}
                                            </TableBody>
                                        </Table>
                                    </TableContainer>
                                </Box>
                            )}
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Отчёт по загрузке сотрудников
                            </Typography>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Сотрудник</TableCell>
                                            <TableCell>Всего часов</TableCell>
                                            <TableCell>Рабочих дней</TableCell>
                                            <TableCell>Задач</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {employeeLoadReport.map((row) => (
                                            <TableRow key={row.employee_id}>
                                                <TableCell>{row.fio}</TableCell>
                                                <TableCell>{row.total_hours || 0}</TableCell>
                                                <TableCell>{row.work_days || 0}</TableCell>
                                                <TableCell>{row.tasks_count || 0}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Reports;

