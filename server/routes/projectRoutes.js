const express = require('express');
const router = express.Router();
const projectController = require('../controllers/projectController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

const projectValidation = [
    body('name').notEmpty().withMessage('Название проекта обязательно'),
    body('budget_plan').isFloat({ min: 0 }).withMessage('Бюджет должен быть положительным числом'),
    body('start_plan').isISO8601().withMessage('Некорректная дата начала'),
    body('end_plan').isISO8601().withMessage('Некорректная дата окончания')
];

router.get('/', authenticate, authorize('Руководитель', 'PM'), projectController.getAllProjects);
router.get('/:id', authenticate, authorize('Руководитель', 'PM'), projectController.getProjectById);
router.post('/', authenticate, authorize('Руководитель', 'PM'), projectValidation, projectController.createProject);
router.put('/:id', authenticate, authorize('Руководитель', 'PM'), projectValidation, projectController.updateProject);
router.post('/:id/archive', authenticate, authorize('Руководитель', 'PM'), projectController.archiveProject);
router.delete('/:id', authenticate, authorize('Руководитель', 'PM'), projectController.deleteProject);

module.exports = router;

