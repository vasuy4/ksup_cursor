const timeEntryService = require('../services/timeEntryService');

const getTimeEntriesByAssignment = async (req, res) => {
    try {
        const entries = await timeEntryService.getTimeEntriesByAssignment(req.params.assignmentId);
        res.json(entries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getTimeEntriesByEmployee = async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        const entries = await timeEntryService.getTimeEntriesByEmployee(
            req.params.employeeId,
            startDate,
            endDate
        );
        res.json(entries);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const createTimeEntry = async (req, res) => {
    try {
        const timeEntry = await timeEntryService.createTimeEntry(req.body);
        res.status(201).json(timeEntry);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const deleteTimeEntry = async (req, res) => {
    try {
        await timeEntryService.deleteTimeEntry(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getTimeEntriesByAssignment,
    getTimeEntriesByEmployee,
    createTimeEntry,
    deleteTimeEntry
};

