const reportService = require('../services/reportService');

const getProjectReport = async (req, res) => {
    try {
        const report = await reportService.getProjectReport(req.params.projectId);
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getEmployeeLoadReport = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const report = await reportService.getEmployeeLoadReport(startDate, endDate);
        res.json(report);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getProjectReport,
    getEmployeeLoadReport
};

