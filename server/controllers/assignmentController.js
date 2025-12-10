const assignmentService = require('../services/assignmentService');

const getAssignmentsByTask = async (req, res) => {
    try {
        const assignments = await assignmentService.getAssignmentsByTask(req.params.taskId);
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getAssignmentsByEmployee = async (req, res) => {
    try {
        const assignments = await assignmentService.getAssignmentsByEmployee(req.params.employeeId);
        res.json(assignments);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const createAssignment = async (req, res) => {
    try {
        const assignment = await assignmentService.createAssignment(req.body);
        res.status(201).json(assignment);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const deleteAssignment = async (req, res) => {
    try {
        await assignmentService.deleteAssignment(req.params.id);
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getAssignmentsByTask,
    getAssignmentsByEmployee,
    createAssignment,
    deleteAssignment
};

