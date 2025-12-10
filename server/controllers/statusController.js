const statusService = require('../services/statusService');

const getAllStatuses = async (req, res) => {
    try {
        const statuses = await statusService.getAllStatuses();
        res.json(statuses);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    getAllStatuses
};

