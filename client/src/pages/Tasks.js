import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Typography,
    Grid,
    Card,
    CardContent,
    MenuItem,
    Select,
    FormControl,
    InputLabel,
    IconButton
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon } from '@mui/icons-material';
import { taskService, projectService, statusService } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Tasks = () => {
    const [tasks, setTasks] = useState([]);
    const [projects, setProjects] = useState([]);
    const [statuses, setStatuses] = useState([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        project_id: '',
        status_id: '',
        priority: 1,
        start_plan: '',
        end_plan: '',
        effort_plan: ''
    });

    useEffect(() => {
        loadData();
    }, []);

    useEffect(() => {
        if (selectedProject) {
            loadTasks();
        }
    }, [selectedProject]);

    const loadData = async () => {
        try {
            const [projectsRes, statusesRes] = await Promise.all([
                projectService.getAll(false),
                statusService.getAll()
            ]);
            setProjects(projectsRes.data);
            setStatuses(statusesRes.data);
            if (projectsRes.data.length > 0) {
                setSelectedProject(projectsRes.data[0].project_id.toString());
            }
        } catch (error) {
            toast.error('Ошибка загрузки данных');
        }
    };

    const loadTasks = async () => {
        try {
            const response = await taskService.getByProject(selectedProject);
            setTasks(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки задач');
        }
    };

    const handleOpen = (task = null) => {
        if (task) {
            setEditing(task.task_id);
            setFormData({
                name: task.name,
                description: task.description,
                project_id: task.project_id?.toString() || '',
                status_id: task.status_id?.toString() || '',
                priority: task.priority,
                start_plan: task.start_plan ? format(new Date(task.start_plan), 'yyyy-MM-dd') : '',
                end_plan: task.end_plan ? format(new Date(task.end_plan), 'yyyy-MM-dd') : '',
                effort_plan: task.effort_plan
            });
        } else {
            setEditing(null);
            setFormData({
                name: '',
                description: '',
                project_id: selectedProject,
                status_id: '',
                priority: 1,
                start_plan: '',
                end_plan: '',
                effort_plan: ''
            });
        }
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
        setEditing(null);
    };

    const handleSubmit = async () => {
        try {
            const data = {
                ...formData,
                project_id: formData.project_id ? parseInt(formData.project_id) : null,
                status_id: formData.status_id ? parseInt(formData.status_id) : null,
                priority: parseInt(formData.priority),
                start_plan: new Date(formData.start_plan).toISOString(),
                end_plan: new Date(formData.end_plan).toISOString(),
                effort_plan: parseFloat(formData.effort_plan)
            };

            if (editing) {
                await taskService.update(editing, data);
                toast.success('Задача обновлена');
            } else {
                await taskService.create(data);
                toast.success('Задача создана');
            }
            handleClose();
            loadTasks();
        } catch (error) {
            const errorMsg = error.response?.data?.errors?.[0]?.msg || error.response?.data?.error || 'Ошибка сохранения';
            toast.error(errorMsg);
        }
    };

    const handleStatusChange = async (taskId, statusId) => {
        try {
            await taskService.updateStatus(taskId, statusId);
            toast.success('Статус изменён');
            loadTasks();
        } catch (error) {
            toast.error('Ошибка изменения статуса');
        }
    };

    const tasksByStatus = statuses.reduce((acc, status) => {
        acc[status.status_id] = tasks.filter(t => t.status_id === status.status_id);
        return acc;
    }, {});

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Задачи</Typography>
                <Box display="flex" gap={2} alignItems="center">
                    <FormControl sx={{ minWidth: 200 }}>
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
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpen()}
                    >
                        Добавить задачу
                    </Button>
                </Box>
            </Box>

            {selectedProject && (
                <Grid container spacing={2}>
                    {statuses.map((status) => (
                        <Grid item xs={12} md={3} key={status.status_id}>
                            <Card>
                                <CardContent>
                                    <Typography variant="h6" gutterBottom>
                                        {status.name} ({tasksByStatus[status.status_id]?.length || 0})
                                    </Typography>
                                    <Box sx={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                        {(tasksByStatus[status.status_id] || []).map((task) => (
                                            <Card key={task.task_id} sx={{ mb: 1, p: 1 }}>
                                                <Typography variant="subtitle2">{task.name}</Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    {task.effort_plan} ч.
                                                </Typography>
                                                <Box display="flex" gap={1} mt={1}>
                                                    <IconButton size="small" onClick={() => handleOpen(task)}>
                                                        <EditIcon fontSize="small" />
                                                    </IconButton>
                                                    <FormControl size="small" sx={{ minWidth: 120 }}>
                                                        <Select
                                                            value={task.status_id || ''}
                                                            onChange={(e) => handleStatusChange(task.task_id, e.target.value)}
                                                            displayEmpty
                                                        >
                                                            {statuses.map((s) => (
                                                                <MenuItem key={s.status_id} value={s.status_id}>
                                                                    {s.name}
                                                                </MenuItem>
                                                            ))}
                                                        </Select>
                                                    </FormControl>
                                                </Box>
                                            </Card>
                                        ))}
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>
                    ))}
                </Grid>
            )}

            <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editing ? 'Редактировать задачу' : 'Создать задачу'}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="Название *"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Описание"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
                    />
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Проект</InputLabel>
                        <Select
                            value={formData.project_id}
                            onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                            label="Проект"
                        >
                            {projects.map((project) => (
                                <MenuItem key={project.project_id} value={project.project_id.toString()}>
                                    {project.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Статус</InputLabel>
                        <Select
                            value={formData.status_id}
                            onChange={(e) => setFormData({ ...formData, status_id: e.target.value })}
                            label="Статус"
                        >
                            {statuses.map((status) => (
                                <MenuItem key={status.status_id} value={status.status_id.toString()}>
                                    {status.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label="Приоритет"
                        type="number"
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                        margin="normal"
                        inputProps={{ min: 1, max: 10 }}
                    />
                    <TextField
                        fullWidth
                        label="Дата начала *"
                        type="date"
                        value={formData.start_plan}
                        onChange={(e) => setFormData({ ...formData, start_plan: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                        required
                    />
                    <TextField
                        fullWidth
                        label="Дата окончания *"
                        type="date"
                        value={formData.end_plan}
                        onChange={(e) => setFormData({ ...formData, end_plan: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                        required
                    />
                    <TextField
                        fullWidth
                        label="Трудозатраты (план) *"
                        type="number"
                        value={formData.effort_plan}
                        onChange={(e) => setFormData({ ...formData, effort_plan: e.target.value })}
                        margin="normal"
                        required
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Отмена</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        Сохранить
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default Tasks;

