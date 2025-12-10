const { getPool, sql } = require('../config/database');

const getTimeEntriesByAssignment = async (assignmentId) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('assignmentId', sql.Int, assignmentId)
        .query(`
            SELECT te.*, a.task_id, t.name as task_name
            FROM Time_entry te
            LEFT JOIN Assignment a ON te.assignment_id = a.assignment_id
            LEFT JOIN Task t ON a.task_id = t.task_id
            WHERE te.assignment_id = @assignmentId
            ORDER BY te.work_date DESC
        `);

    return result.recordset;
};

const getTimeEntriesByEmployee = async (employeeId, startDate, endDate) => {
    const pool = await getPool();
    let query = `
        SELECT te.*, a.task_id, t.name as task_name, p.name as project_name
        FROM Time_entry te
        LEFT JOIN Assignment a ON te.assignment_id = a.assignment_id
        LEFT JOIN Task t ON a.task_id = t.task_id
        LEFT JOIN Project p ON t.project_id = p.project_id
        WHERE a.employee_id = @employeeId
    `;
    const request = pool.request().input('employeeId', sql.Int, employeeId);

    if (startDate) {
        query += ' AND te.work_date >= @startDate';
        request.input('startDate', sql.DateTime, startDate);
    }

    if (endDate) {
        query += ' AND te.work_date <= @endDate';
        request.input('endDate', sql.DateTime, endDate);
    }

    query += ' ORDER BY te.work_date DESC';

    const result = await request.query(query);
    return result.recordset;
};

const createTimeEntry = async (timeEntryData) => {
    const pool = await getPool();
    
    // Валидация: не более 24 часов
    if (timeEntryData.hours > 24) {
        throw new Error('Нельзя списать более 24 часов за день');
    }

    // Валидация: не более 7 дней назад
    const workDate = new Date(timeEntryData.work_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const daysDiff = Math.floor((today - workDate) / (1000 * 60 * 60 * 24));
    
    if (daysDiff > 7) {
        throw new Error('Нельзя списать время за дату более 7 дней назад');
    }

    // Валидация: минимум 0.5 часа
    if (timeEntryData.hours < 0.5) {
        throw new Error('Минимальное количество часов: 0.5');
    }

    const result = await pool.request()
        .input('assignment_id', sql.Int, timeEntryData.assignment_id)
        .input('work_date', sql.DateTime, timeEntryData.work_date)
        .input('hours', sql.Float, timeEntryData.hours)
        .input('comment', sql.VarChar, timeEntryData.comment || '')
        .query(`
            INSERT INTO Time_entry (assignment_id, work_date, hours, comment)
            OUTPUT INSERTED.*
            VALUES (@assignment_id, @work_date, @hours, @comment)
        `);

    return result.recordset[0];
};

const deleteTimeEntry = async (id) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .query('DELETE FROM Time_entry WHERE time_entry_id = @id');

    return { success: true };
};

module.exports = {
    getTimeEntriesByAssignment,
    getTimeEntriesByEmployee,
    createTimeEntry,
    deleteTimeEntry
};

