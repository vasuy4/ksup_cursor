import React, { useEffect, useState } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    IconButton,
    Typography,
    Chip,
    Alert
} from '@mui/material';
import {
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Archive as ArchiveIcon
} from '@mui/icons-material';
import { projectService } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Projects = () => {
    const [projects, setProjects] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        budget_plan: '',
        start_plan: '',
        end_plan: '',
        priority: 1
    });
    const [showArchived, setShowArchived] = useState(false);

    useEffect(() => {
        loadProjects();
    }, [showArchived]);

    const loadProjects = async () => {
        try {
            const response = await projectService.getAll(showArchived);
            setProjects(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки проектов');
        }
    };

    const handleOpen = (project = null) => {
        if (project) {
            setEditing(project.project_id);
            setFormData({
                name: project.name,
                description: project.description,
                budget_plan: project.budget_plan,
                start_plan: project.start_plan ? format(new Date(project.start_plan), 'yyyy-MM-dd') : '',
                end_plan: project.end_plan ? format(new Date(project.end_plan), 'yyyy-MM-dd') : '',
                priority: project.priority
            });
        } else {
            setEditing(null);
            setFormData({
                name: '',
                description: '',
                budget_plan: '',
                start_plan: '',
                end_plan: '',
                priority: 1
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
                budget_plan: parseFloat(formData.budget_plan),
                start_plan: new Date(formData.start_plan).toISOString(),
                end_plan: new Date(formData.end_plan).toISOString()
            };

            if (editing) {
                await projectService.update(editing, data);
                toast.success('Проект обновлён');
            } else {
                await projectService.create(data);
                toast.success('Проект создан');
            }
            handleClose();
            loadProjects();
        } catch (error) {
            const errorMsg = error.response?.data?.errors?.[0]?.msg || error.response?.data?.error || 'Ошибка сохранения';
            toast.error(errorMsg);
        }
    };

    const handleArchive = async (id) => {
        if (window.confirm('Архивировать проект?')) {
            try {
                await projectService.archive(id);
                toast.success('Проект архивирован');
                loadProjects();
            } catch (error) {
                toast.error(error.response?.data?.error || 'Ошибка архивации');
            }
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Удалить проект? Это действие нельзя отменить.')) {
            try {
                await projectService.delete(id);
                toast.success('Проект удалён');
                loadProjects();
            } catch (error) {
                toast.error(error.response?.data?.error || 'Ошибка удаления');
            }
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Проекты</Typography>
                <Box>
                    <Button
                        variant={showArchived ? 'outlined' : 'contained'}
                        onClick={() => setShowArchived(!showArchived)}
                        sx={{ mr: 2 }}
                    >
                        {showArchived ? 'Активные' : 'Архивные'}
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpen()}
                    >
                        Добавить
                    </Button>
                </Box>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Название</TableCell>
                            <TableCell>Бюджет (план)</TableCell>
                            <TableCell>Бюджет (факт)</TableCell>
                            <TableCell>Дата начала</TableCell>
                            <TableCell>Дата окончания</TableCell>
                            <TableCell>Приоритет</TableCell>
                            <TableCell>Статус</TableCell>
                            <TableCell>Действия</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {projects.map((project) => (
                            <TableRow key={project.project_id}>
                                <TableCell>{project.name}</TableCell>
                                <TableCell>{project.budget_plan.toLocaleString()} ₽</TableCell>
                                <TableCell>{project.budget_fact.toLocaleString()} ₽</TableCell>
                                <TableCell>
                                    {format(new Date(project.start_plan), 'dd.MM.yyyy')}
                                </TableCell>
                                <TableCell>
                                    {format(new Date(project.end_plan), 'dd.MM.yyyy')}
                                </TableCell>
                                <TableCell>{project.priority}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={project.is_archived ? 'Архивный' : 'Активный'}
                                        color={project.is_archived ? 'default' : 'primary'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleOpen(project)}>
                                        <EditIcon />
                                    </IconButton>
                                    {!project.is_archived && (
                                        <IconButton onClick={() => handleArchive(project.project_id)}>
                                            <ArchiveIcon />
                                        </IconButton>
                                    )}
                                    <IconButton onClick={() => handleDelete(project.project_id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editing ? 'Редактировать проект' : 'Создать проект'}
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
                    <TextField
                        fullWidth
                        label="Бюджет (план) *"
                        type="number"
                        value={formData.budget_plan}
                        onChange={(e) => setFormData({ ...formData, budget_plan: e.target.value })}
                        margin="normal"
                        required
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
                        label="Приоритет"
                        type="number"
                        value={formData.priority}
                        onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) })}
                        margin="normal"
                        inputProps={{ min: 1, max: 10 }}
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

export default Projects;

