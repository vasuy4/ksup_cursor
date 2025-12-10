import React, { useEffect, useState } from 'react';
import { Grid, Card, CardContent, Typography, Box } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { projectService, taskService, employeeService } from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        projects: 0,
        tasks: 0,
        employees: 0
    });

    useEffect(() => {
        const loadStats = async () => {
            try {
                const [projectsRes, tasksRes, employeesRes] = await Promise.all([
                    projectService.getAll(false).catch(() => ({ data: [] })),
                    taskService.getAll().catch(() => ({ data: [] })),
                    employeeService.getAll().catch(() => ({ data: [] }))
                ]);

                setStats({
                    projects: projectsRes.data.length,
                    tasks: tasksRes.data.length,
                    employees: employeesRes.data.length
                });
            } catch (error) {
                toast.error('Ошибка загрузки статистики');
            }
        };

        loadStats();
    }, []);

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Добро пожаловать, {user?.fio}!
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
                Ваша роль: {user?.role}
            </Typography>
            <Grid container spacing={3}>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Проекты
                            </Typography>
                            <Typography variant="h4">
                                {stats.projects}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Задачи
                            </Typography>
                            <Typography variant="h4">
                                {stats.tasks}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} sm={4}>
                    <Card>
                        <CardContent>
                            <Typography color="text.secondary" gutterBottom>
                                Сотрудники
                            </Typography>
                            <Typography variant="h4">
                                {stats.employees}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;

