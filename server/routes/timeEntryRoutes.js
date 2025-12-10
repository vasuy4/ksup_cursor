const express = require('express');
const router = express.Router();
const timeEntryController = require('../controllers/timeEntryController');
const { authenticate } = require('../middleware/auth');
const { body } = require('express-validator');

const timeEntryValidation = [
    body('assignment_id').isInt().withMessage('ID назначения обязателен'),
    body('work_date').isISO8601().withMessage('Некорректная дата'),
    body('hours').isFloat({ min: 0.5, max: 24 }).withMessage('Часы должны быть от 0.5 до 24')
];

router.get('/assignment/:assignmentId', authenticate, timeEntryController.getTimeEntriesByAssignment);
router.get('/employee/:employeeId', authenticate, timeEntryController.getTimeEntriesByEmployee);
router.post('/', authenticate, timeEntryValidation, timeEntryController.createTimeEntry);
router.delete('/:id', authenticate, timeEntryController.deleteTimeEntry);

module.exports = router;

