const { getPool, sql } = require('../config/database');

const getAllStatuses = async () => {
    const pool = await getPool();
    const result = await pool.request()
        .query('SELECT * FROM Status ORDER BY status_id');

    return result.recordset;
};

const getStatusById = async (id) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM Status WHERE status_id = @id');

    return result.recordset[0];
};

module.exports = {
    getAllStatuses,
    getStatusById
};

