import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
    Box,
    Drawer,
    AppBar,
    Toolbar,
    List,
    Typography,
    Divider,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    IconButton
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    Folder as FolderIcon,
    Assignment as AssignmentIcon,
    AccessTime as AccessTimeIcon,
    Assessment as AssessmentIcon,
    ExitToApp as ExitToAppIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const drawerWidth = 240;

const menuItems = [
    { text: 'Дашборд', icon: <DashboardIcon />, path: '/', roles: ['Руководитель', 'PM', 'Исполнитель'] },
    { text: 'Сотрудники', icon: <PeopleIcon />, path: '/employees', roles: ['Руководитель', 'PM'] },
    { text: 'Проекты', icon: <FolderIcon />, path: '/projects', roles: ['Руководитель', 'PM'] },
    { text: 'Задачи', icon: <AssignmentIcon />, path: '/tasks', roles: ['Руководитель', 'PM', 'Исполнитель'] },
    { text: 'Трудозатраты', icon: <AccessTimeIcon />, path: '/time-entries', roles: ['Руководитель', 'PM', 'Исполнитель'] },
    { text: 'Отчёты', icon: <AssessmentIcon />, path: '/reports', roles: ['Руководитель', 'PM'] }
];

const Layout = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout, isAuthorized } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const filteredMenuItems = menuItems.filter(item => isAuthorized(item.roles));

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar
                position="fixed"
                sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <Toolbar>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        КСУП - ООО "Чиж"
                    </Typography>
                    <Typography variant="body2" sx={{ mr: 2 }}>
                        {user?.fio} ({user?.role})
                    </Typography>
                    <IconButton color="inherit" onClick={handleLogout}>
                        <ExitToAppIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>
            <Drawer
                variant="permanent"
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                    },
                }}
            >
                <Toolbar />
                <Box sx={{ overflow: 'auto' }}>
                    <List>
                        {filteredMenuItems.map((item) => (
                            <ListItem key={item.text} disablePadding>
                                <ListItemButton
                                    selected={location.pathname === item.path}
                                    onClick={() => navigate(item.path)}
                                >
                                    <ListItemIcon>{item.icon}</ListItemIcon>
                                    <ListItemText primary={item.text} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Box>
            </Drawer>
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    bgcolor: 'background.default',
                    p: 3,
                    mt: 8
                }}
            >
                {children}
            </Box>
        </Box>
    );
};

export default Layout;

