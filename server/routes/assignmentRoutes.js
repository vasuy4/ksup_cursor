const express = require('express');
const router = express.Router();
const assignmentController = require('../controllers/assignmentController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/task/:taskId', authenticate, assignmentController.getAssignmentsByTask);
router.get('/employee/:employeeId', authenticate, assignmentController.getAssignmentsByEmployee);
router.post('/', authenticate, authorize('Руководитель', 'PM'), assignmentController.createAssignment);
router.delete('/:id', authenticate, authorize('Руководитель', 'PM'), assignmentController.deleteAssignment);

module.exports = router;

