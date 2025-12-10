const { getPool, sql } = require('../config/database');

const getAllProjects = async (isArchived = false) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('isArchived', sql.Bit, isArchived)
        .query(`
            SELECT * FROM Project 
            WHERE is_archived = @isArchived
            ORDER BY priority, name
        `);

    return result.recordset;
};

const getProjectById = async (id) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT * FROM Project WHERE project_id = @id');

    return result.recordset[0];
};

const createProject = async (projectData) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('name', sql.VarChar, projectData.name)
        .input('description', sql.VarChar, projectData.description || '')
        .input('budget_plan', sql.Decimal(18, 2), projectData.budget_plan)
        .input('budget_fact', sql.Decimal(18, 2), projectData.budget_fact || 0)
        .input('start_plan', sql.DateTime, projectData.start_plan)
        .input('end_plan', sql.DateTime, projectData.end_plan)
        .input('start_actual', sql.DateTime, projectData.start_actual || null)
        .input('end_actual', sql.DateTime, projectData.end_actual || null)
        .input('priority', sql.Int, projectData.priority || 1)
        .input('is_archived', sql.Bit, 0)
        .query(`
            INSERT INTO Project (name, description, budget_plan, budget_fact, start_plan, end_plan, start_actual, end_actual, priority, is_archived)
            OUTPUT INSERTED.*
            VALUES (@name, @description, @budget_plan, @budget_fact, @start_plan, @end_plan, @start_actual, @end_actual, @priority, @is_archived)
        `);

    return result.recordset[0];
};

const updateProject = async (id, projectData) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .input('name', sql.VarChar, projectData.name)
        .input('description', sql.VarChar, projectData.description)
        .input('budget_plan', sql.Decimal(18, 2), projectData.budget_plan)
        .input('budget_fact', sql.Decimal(18, 2), projectData.budget_fact)
        .input('start_plan', sql.DateTime, projectData.start_plan)
        .input('end_plan', sql.DateTime, projectData.end_plan)
        .input('start_actual', sql.DateTime, projectData.start_actual || null)
        .input('end_actual', sql.DateTime, projectData.end_actual || null)
        .input('priority', sql.Int, projectData.priority)
        .query(`
            UPDATE Project 
            SET name = @name, description = @description, budget_plan = @budget_plan, budget_fact = @budget_fact,
                start_plan = @start_plan, end_plan = @end_plan, start_actual = @start_actual, end_actual = @end_actual, priority = @priority
            WHERE project_id = @id
        `);

    return getProjectById(id);
};

const archiveProject = async (id) => {
    const pool = await getPool();
    
    // Проверка на наличие активных задач
    const tasksResult = await pool.request()
        .input('id', sql.Int, id)
        .query(`
            SELECT COUNT(*) as count FROM Task t
            INNER JOIN Status s ON t.status_id = s.status_id
            WHERE t.project_id = @id AND s.name NOT IN ('Завершена', 'Отменена')
        `);

    if (tasksResult.recordset[0].count > 0) {
        throw new Error('Нельзя архивировать проект с активными задачами');
    }

    await pool.request()
        .input('id', sql.Int, id)
        .query('UPDATE Project SET is_archived = 1 WHERE project_id = @id');

    return { success: true };
};

const deleteProject = async (id) => {
    const pool = await getPool();
    
    // Проверка на наличие задач
    const tasksResult = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT COUNT(*) as count FROM Task WHERE project_id = @id');

    if (tasksResult.recordset[0].count > 0) {
        throw new Error('Нельзя удалить проект с привязанными задачами');
    }

    await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM Project WHERE project_id = @id');

    return { success: true };
};

module.exports = {
    getAllProjects,
    getProjectById,
    createProject,
    updateProject,
    archiveProject,
    deleteProject
};

