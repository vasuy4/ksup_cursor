const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');
const { authenticate } = require('../middleware/auth');
const { body } = require('express-validator');

const taskValidation = [
    body('name').notEmpty().withMessage('Название задачи обязательно'),
    body('start_plan').isISO8601().withMessage('Некорректная дата начала'),
    body('end_plan').isISO8601().withMessage('Некорректная дата окончания'),
    body('effort_plan').isFloat({ min: 0 }).withMessage('Трудозатраты должны быть положительным числом')
];

router.get('/', authenticate, taskController.getAllTasks);
router.get('/project/:projectId', authenticate, taskController.getTasksByProject);
router.get('/:id', authenticate, taskController.getTaskById);
router.post('/', authenticate, taskValidation, taskController.createTask);
router.put('/:id', authenticate, taskValidation, taskController.updateTask);
router.patch('/:id/status', authenticate, taskController.updateTaskStatus);
router.delete('/:id', authenticate, taskController.deleteTask);

module.exports = router;

