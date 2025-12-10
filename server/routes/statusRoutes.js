const express = require('express');
const router = express.Router();
const statusController = require('../controllers/statusController');
const { authenticate } = require('../middleware/auth');

router.get('/', authenticate, statusController.getAllStatuses);

module.exports = router;

