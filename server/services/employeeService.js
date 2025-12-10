const bcrypt = require('bcryptjs');
const { getPool, sql } = require('../config/database');

const getAllEmployees = async (search = '', role = '') => {
    const pool = await getPool();
    let query = 'SELECT employee_id, fio, email, phone, hire_date, active, role FROM Employee WHERE 1=1';
    const request = pool.request();

    if (search) {
        query += ' AND (fio LIKE @search OR email LIKE @search OR phone LIKE @search)';
        request.input('search', sql.VarChar, `%${search}%`);
    }

    if (role) {
        query += ' AND role = @role';
        request.input('role', sql.VarChar, role);
    }

    query += ' ORDER BY fio';

    const result = await request.query(query);
    return result.recordset;
};

const getEmployeeById = async (id) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('id', sql.Int, id)
        .query('SELECT employee_id, fio, email, phone, hire_date, active, role FROM Employee WHERE employee_id = @id');

    return result.recordset[0];
};

const createEmployee = async (employeeData) => {
    const pool = await getPool();
    const hashedPassword = await bcrypt.hash(employeeData.password || '123456', 10);
    
    const result = await pool.request()
        .input('fio', sql.VarChar, employeeData.fio)
        .input('email', sql.VarChar, employeeData.email)
        .input('phone', sql.VarChar, employeeData.phone)
        .input('hire_date', sql.DateTime, employeeData.hire_date || new Date())
        .input('active', sql.Bit, employeeData.active !== undefined ? employeeData.active : 1)
        .input('role', sql.VarChar, employeeData.role || 'Исполнитель')
        .input('password_hash', sql.VarChar, hashedPassword)
        .query(`
            INSERT INTO Employee (fio, email, phone, hire_date, active, role, password_hash)
            OUTPUT INSERTED.employee_id, INSERTED.fio, INSERTED.email, INSERTED.phone, INSERTED.hire_date, INSERTED.active, INSERTED.role
            VALUES (@fio, @email, @phone, @hire_date, @active, @role, @password_hash)
        `);

    return result.recordset[0];
};

const updateEmployee = async (id, employeeData) => {
    const pool = await getPool();
    const request = pool.request()
        .input('id', sql.Int, id)
        .input('fio', sql.VarChar, employeeData.fio)
        .input('email', sql.VarChar, employeeData.email)
        .input('phone', sql.VarChar, employeeData.phone)
        .input('active', sql.Bit, employeeData.active)
        .input('role', sql.VarChar, employeeData.role);

    if (employeeData.password) {
        const hashedPassword = await bcrypt.hash(employeeData.password, 10);
        request.input('password_hash', sql.VarChar, hashedPassword);
        const result = await request.query(`
            UPDATE Employee 
            SET fio = @fio, email = @email, phone = @phone, active = @active, role = @role, password_hash = @password_hash
            WHERE employee_id = @id
        `);
    } else {
        const result = await request.query(`
            UPDATE Employee 
            SET fio = @fio, email = @email, phone = @phone, active = @active, role = @role
            WHERE employee_id = @id
        `);
    }

    return getEmployeeById(id);
};

const deleteEmployee = async (id) => {
    const pool = await getPool();
    await pool.request()
        .input('id', sql.Int, id)
        .query('UPDATE Employee SET active = 0 WHERE employee_id = @id');

    return { success: true };
};

module.exports = {
    getAllEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
};

