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
    MenuItem,
    Typography,
    Chip
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { employeeService } from '../services/api';
import { toast } from 'react-toastify';

const Employees = () => {
    const [employees, setEmployees] = useState([]);
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [formData, setFormData] = useState({
        fio: '',
        email: '',
        phone: '',
        role: 'Исполнитель',
        active: true
    });
    const [search, setSearch] = useState('');

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const response = await employeeService.getAll(search);
            setEmployees(response.data);
        } catch (error) {
            toast.error('Ошибка загрузки сотрудников');
        }
    };

    const handleOpen = (employee = null) => {
        if (employee) {
            setEditing(employee.employee_id);
            setFormData({
                fio: employee.fio,
                email: employee.email,
                phone: employee.phone,
                role: employee.role,
                active: employee.active
            });
        } else {
            setEditing(null);
            setFormData({
                fio: '',
                email: '',
                phone: '',
                role: 'Исполнитель',
                active: true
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
            if (editing) {
                await employeeService.update(editing, formData);
                toast.success('Сотрудник обновлён');
            } else {
                await employeeService.create(formData);
                toast.success('Сотрудник добавлен');
            }
            handleClose();
            loadEmployees();
        } catch (error) {
            const errorMsg = error.response?.data?.errors?.[0]?.msg || error.response?.data?.error || 'Ошибка сохранения';
            toast.error(errorMsg);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Деактивировать сотрудника?')) {
            try {
                await employeeService.delete(id);
                toast.success('Сотрудник деактивирован');
                loadEmployees();
            } catch (error) {
                toast.error('Ошибка деактивации');
            }
        }
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Сотрудники</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpen()}
                >
                    Добавить
                </Button>
            </Box>
            <TextField
                fullWidth
                label="Поиск"
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value);
                    setTimeout(() => loadEmployees(), 300);
                }}
                sx={{ mb: 2 }}
            />
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ФИО</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Телефон</TableCell>
                            <TableCell>Роль</TableCell>
                            <TableCell>Статус</TableCell>
                            <TableCell>Действия</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {employees.map((employee) => (
                            <TableRow key={employee.employee_id}>
                                <TableCell>{employee.fio}</TableCell>
                                <TableCell>{employee.email}</TableCell>
                                <TableCell>{employee.phone}</TableCell>
                                <TableCell>{employee.role}</TableCell>
                                <TableCell>
                                    <Chip
                                        label={employee.active ? 'Активен' : 'Неактивен'}
                                        color={employee.active ? 'success' : 'default'}
                                        size="small"
                                    />
                                </TableCell>
                                <TableCell>
                                    <IconButton onClick={() => handleOpen(employee)}>
                                        <EditIcon />
                                    </IconButton>
                                    <IconButton onClick={() => handleDelete(employee.employee_id)}>
                                        <DeleteIcon />
                                    </IconButton>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>
                    {editing ? 'Редактировать сотрудника' : 'Добавить сотрудника'}
                </DialogTitle>
                <DialogContent>
                    <TextField
                        fullWidth
                        label="ФИО *"
                        value={formData.fio}
                        onChange={(e) => setFormData({ ...formData, fio: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Email *"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        margin="normal"
                        required
                    />
                    <TextField
                        fullWidth
                        label="Телефон *"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        margin="normal"
                        required
                        helperText="11 цифр"
                    />
                    <TextField
                        fullWidth
                        select
                        label="Роль"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        margin="normal"
                    >
                        <MenuItem value="Руководитель">Руководитель</MenuItem>
                        <MenuItem value="PM">PM</MenuItem>
                        <MenuItem value="Исполнитель">Исполнитель</MenuItem>
                    </TextField>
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

export default Employees;

