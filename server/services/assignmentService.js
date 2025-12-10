const { getPool, sql } = require('../config/database');

const getAssignmentsByTask = async (taskId) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('taskId', sql.Int, taskId)
        .query(`
            SELECT a.*, e.fio, e.email
            FROM Assignment a
            LEFT JOIN Employee e ON a.employee_id = e.employee_id
            WHERE a.task_id = @taskId
            ORDER BY a.date_from
        `);

    return result.recordset;
};

const getAssignmentsByEmployee = async (employeeId) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('employeeId', sql.Int, employeeId)
        .query(`
            SELECT a.*, t.name as task_name, p.name as project_name
            FROM Assignment a
            LEFT JOIN Task t ON a.task_id = t.task_id
            LEFT JOIN Project p ON t.project_id = p.project_id
            WHERE a.employee_id = @employeeId
            ORDER BY a.date_from
        `);

    return result.recordset;
};

const createAssignment = async (assignmentData) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('employee_id', sql.Int, assignmentData.employee_id)
        .input('task_id', sql.Int, assignmentData.task_id)
        .input('role_on_task', sql.VarChar, assignmentData.role_on_task)
        .input('allocation_pct', sql.Int, assignmentData.allocation_pct)
        .input('hourly_rate', sql.Decimal(18, 2), assignmentData.hourly_rate)
        .input('date_from', sql.DateTime, assignmentData.date_from)
        .input('date_to', sql.DateTime, assignmentData.date_to)
        .query(`
            INSERT INTO Assignment (employee_id, task_id, role_on_task, allocation_pct, hourly_rate, date_from, date_to)
            OUTPUT INSERTED.*
            VALUES (@employee_id, @task_id, @role_on_task, @allocation_pct, @hourly_rate, @date_from, @date_to)
        `);

    return result.recordset[0];
};

const deleteAssignment = async (id) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM Assignment WHERE assignment_id = @id');

    return { success: true };
};

module.exports = {
    getAssignmentsByTask,
    getAssignmentsByEmployee,
    createAssignment,
    deleteAssignment
};

