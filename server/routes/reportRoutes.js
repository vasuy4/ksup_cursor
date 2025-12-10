const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/project/:projectId', authenticate, authorize('Руководитель', 'PM'), reportController.getProjectReport);
router.get('/employee-load', authenticate, authorize('Руководитель', 'PM'), reportController.getEmployeeLoadReport);

module.exports = router;

