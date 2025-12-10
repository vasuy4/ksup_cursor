const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { authenticate, authorize } = require('../middleware/auth');
const { body } = require('express-validator');

const employeeValidation = [
    body('fio').notEmpty().withMessage('ФИО обязательно'),
    body('email').isEmail().withMessage('Некорректный email'),
    body('phone').matches(/^[0-9]{11}$/).withMessage('Телефон должен содержать 11 цифр')
];

router.get('/', authenticate, authorize('Руководитель', 'PM'), employeeController.getAllEmployees);
router.get('/:id', authenticate, authorize('Руководитель', 'PM'), employeeController.getEmployeeById);
router.post('/', authenticate, authorize('Руководитель', 'PM'), employeeValidation, employeeController.createEmployee);
router.put('/:id', authenticate, authorize('Руководитель', 'PM'), employeeValidation, employeeController.updateEmployee);
router.delete('/:id', authenticate, authorize('Руководитель', 'PM'), employeeController.deleteEmployee);

module.exports = router;

