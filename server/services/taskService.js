const { getPool, sql } = require('../config/database');

const getTasksByProject = async (projectId) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query(`
            SELECT t.*, s.name as status_name 
            FROM Task t
            LEFT JOIN Status s ON t.status_id = s.status_id
            WHERE t.project_id = @projectId
            ORDER BY t.priority, t.start_plan
        `);

    return result.recordset;
};

const getAllTasks = async () => {
    const pool = await getPool();
    const result = await pool.request()
        .query(`
            SELECT t.*, s.name as status_name, p.name as project_name
            FROM Task t
            LEFT JOIN Status s ON t.status_id = s.status_id
            LEFT JOIN Project p ON t.project_id = p.project_id
            ORDER BY t.priority, t.start_plan
        `);

    return result.recordset;
};

const getTaskById = async (id) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query(`
            SELECT t.*, s.name as status_name, p.name as project_name
            FROM Task t
            LEFT JOIN Status s ON t.status_id = s.status_id
            LEFT JOIN Project p ON t.project_id = p.project_id
            WHERE t.task_id = @id
        `);

    return result.recordset[0];
};

const createTask = async (taskData) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('project_id', sql.Int, taskData.project_id || null)
        .input('status_id', sql.Int, taskData.status_id || null)
        .input('name', sql.VarChar, taskData.name)
        .input('description', sql.VarChar, taskData.description || '')
        .input('priority', sql.Int, taskData.priority || 1)
        .input('start_plan', sql.DateTime, taskData.start_plan)
        .input('end_plan', sql.DateTime, taskData.end_plan)
        .input('effort_plan', sql.Float, taskData.effort_plan)
        .input('start_actual', sql.DateTime, taskData.start_actual || null)
        .input('end_actual', sql.DateTime, taskData.end_actual || null)
        .query(`
            INSERT INTO Task (project_id, status_id, name, description, priority, start_plan, end_plan, effort_plan, start_actual, end_actual)
            OUTPUT INSERTED.*
            VALUES (@project_id, @status_id, @name, @description, @priority, @start_plan, @end_plan, @effort_plan, @start_actual, @end_actual)
        `);

    return result.recordset[0];
};

const updateTask = async (id, taskData) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .input('project_id', sql.Int, taskData.project_id || null)
        .input('status_id', sql.Int, taskData.status_id || null)
        .input('name', sql.VarChar, taskData.name)
        .input('description', sql.VarChar, taskData.description)
        .input('priority', sql.Int, taskData.priority)
        .input('start_plan', sql.DateTime, taskData.start_plan)
        .input('end_plan', sql.DateTime, taskData.end_plan)
        .input('effort_plan', sql.Float, taskData.effort_plan)
        .input('start_actual', sql.DateTime, taskData.start_actual || null)
        .input('end_actual', sql.DateTime, taskData.end_actual || null)
        .query(`
            UPDATE Task 
            SET project_id = @project_id, status_id = @status_id, name = @name, description = @description,
                priority = @priority, start_plan = @start_plan, end_plan = @end_plan, effort_plan = @effort_plan,
                start_actual = @start_actual, end_actual = @end_actual
            WHERE task_id = @id
        `);

    return getTaskById(id);
};

const updateTaskStatus = async (id, statusId) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .input('status_id', sql.Int, statusId)
        .query('UPDATE Task SET status_id = @status_id WHERE task_id = @id');

    return getTaskById(id);
};

const deleteTask = async (id) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM Task WHERE task_id = @id');

    return { success: true };
};

module.exports = {
    getTasksByProject,
    getAllTasks,
    getTaskById,
    createTask,
    updateTask,
    updateTaskStatus,
    deleteTask
};

