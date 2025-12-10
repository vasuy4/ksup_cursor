const { getPool, sql } = require('../config/database');

const getProjectReport = async (projectId) => {
    const pool = await getPool();
    
    // Основная информация о проекте
    const projectResult = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query('SELECT * FROM Project WHERE project_id = @projectId');

    if (projectResult.recordset.length === 0) {
        throw new Error('Проект не найден');
    }

    const project = projectResult.recordset[0];

    // Статистика задач
    const tasksStatsResult = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query(`
            SELECT 
                s.name as status_name,
                COUNT(*) as task_count,
                SUM(t.effort_plan) as total_effort_plan
            FROM Task t
            LEFT JOIN Status s ON t.status_id = s.status_id
            WHERE t.project_id = @projectId
            GROUP BY s.name
        `);

    // План-факт трудозатрат
    const effortResult = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query(`
            SELECT 
                SUM(t.effort_plan) as effort_plan,
                SUM(te.hours) as effort_fact
            FROM Task t
            LEFT JOIN Assignment a ON t.task_id = a.task_id
            LEFT JOIN Time_entry te ON a.assignment_id = te.assignment_id
            WHERE t.project_id = @projectId
        `);

    // План-факт бюджета
    const budgetResult = await pool.request()
        .input('projectId', sql.Int, projectId)
        .query(`
            SELECT 
                p.budget_plan,
                p.budget_fact,
                SUM(te.hours * a.hourly_rate) as calculated_budget
            FROM Project p
            LEFT JOIN Task t ON p.project_id = t.project_id
            LEFT JOIN Assignment a ON t.task_id = a.task_id
            LEFT JOIN Time_entry te ON a.assignment_id = te.assignment_id
            WHERE p.project_id = @projectId
            GROUP BY p.budget_plan, p.budget_fact
        `);

    return {
        project,
        tasksStats: tasksStatsResult.recordset,
        effort: effortResult.recordset[0] || { effort_plan: 0, effort_fact: 0 },
        budget: budgetResult.recordset[0] || { budget_plan: project.budget_plan, budget_fact: project.budget_fact, calculated_budget: 0 }
    };
};

const getEmployeeLoadReport = async (startDate, endDate) => {
    const pool = await getPool();
    
    let query = `
        SELECT 
            e.employee_id,
            e.fio,
            e.email,
            SUM(te.hours) as total_hours,
            COUNT(DISTINCT te.work_date) as work_days,
            COUNT(DISTINCT a.task_id) as tasks_count
        FROM Employee e
        LEFT JOIN Assignment a ON e.employee_id = a.employee_id
        LEFT JOIN Time_entry te ON a.assignment_id = te.assignment_id
        WHERE e.active = 1
    `;
    
    const request = pool.request();
    
    if (startDate) {
        query += ' AND te.work_date >= @startDate';
        request.input('startDate', sql.DateTime, startDate);
    }
    
    if (endDate) {
        query += ' AND te.work_date <= @endDate';
        request.input('endDate', sql.DateTime, endDate);
    }
    
    query += ' GROUP BY e.employee_id, e.fio, e.email ORDER BY total_hours DESC';

    const result = await request.query(query);
    return result.recordset;
};

module.exports = {
    getProjectReport,
    getEmployeeLoadReport
};

