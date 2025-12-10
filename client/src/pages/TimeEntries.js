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
    Typography,
    MenuItem,
    FormControl,
    InputLabel,
    Select
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { timeEntryService, assignmentService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const TimeEntries = () => {
    const { user } = useAuth();
    const [entries, setEntries] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [open, setOpen] = useState(false);
    const [formData, setFormData] = useState({
        assignment_id: '',
        work_date: format(new Date(), 'yyyy-MM-dd'),
        hours: '',
        comment: ''
    });

    useEffect(() => {
        loadAssignments();
        loadEntries();
    }, []);

    const loadAssignments = async () => {
        try {
            const response = await assignmentService.getByEmployee(user.employee_id);
            setAssignments(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки назначений');
        }
    };

    const loadEntries = async () => {
        try {
            const response = await timeEntryService.getByEmployee(user.employee_id);
            setEntries(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки трудозатрат');
        }
    };

    const handleOpen = () => {
        setFormData({
            assignment_id: '',
            work_date: format(new Date(), 'yyyy-MM-dd'),
            hours: '',
            comment: ''
        });
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleSubmit = async () => {
        try {
            const data = {
                ...formData,
                assignment_id: parseInt(formData.assignment_id),
                hours: parseFloat(formData.hours),
                work_date: new Date(formData.work_date).toISOString()
            };

            await timeEntryService.create(data);
            toast.success('Трудозатраты списаны');
            handleClose();
            loadEntries();
        } catch (error) {
            const errorMsg = error.response?.data?.error || 'Ошибка сохранения';
            toast.error(errorMsg);
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Учёт трудозатрат</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleOpen}
                >
                    Списать время
                </Button>
            </Box>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Дата</TableCell>
                            <TableCell>Задача</TableCell>
                            <TableCell>Часы</TableCell>
                            <TableCell>Комментарий</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {entries.map((entry) => (
                            <TableRow key={entry.time_entry_id}>
                                <TableCell>
                                    {format(new Date(entry.work_date), 'dd.MM.yyyy')}
                                </TableCell>
                                <TableCell>{entry.task_name}</TableCell>
                                <TableCell>{entry.hours}</TableCell>
                                <TableCell>{entry.comment}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>Списать время</DialogTitle>
                <DialogContent>
                    <FormControl fullWidth margin="normal">
                        <InputLabel>Задача *</InputLabel>
                        <Select
                            value={formData.assignment_id}
                            onChange={(e) => setFormData({ ...formData, assignment_id: e.target.value })}
                            label="Задача *"
                        >
                            {assignments.map((assignment) => (
                                <MenuItem key={assignment.assignment_id} value={assignment.assignment_id.toString()}>
                                    {assignment.task_name} ({assignment.project_name})
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <TextField
                        fullWidth
                        label="Дата *"
                        type="date"
                        value={formData.work_date}
                        onChange={(e) => setFormData({ ...formData, work_date: e.target.value })}
                        margin="normal"
                        InputLabelProps={{ shrink: true }}
                        required
                        inputProps={{ max: format(new Date(), 'yyyy-MM-dd') }}
                    />
                    <TextField
                        fullWidth
                        label="Часы *"
                        type="number"
                        value={formData.hours}
                        onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                        margin="normal"
                        required
                        inputProps={{ min: 0.5, max: 24, step: 0.5 }}
                        helperText="От 0.5 до 24 часов"
                    />
                    <TextField
                        fullWidth
                        label="Комментарий"
                        value={formData.comment}
                        onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                        margin="normal"
                        multiline
                        rows={3}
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

export default TimeEntries;

