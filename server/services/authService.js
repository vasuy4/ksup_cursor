const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool, sql } = require('../config/database');
const { JWT_SECRET } = require('../middleware/auth');

const login = async (email, password) => {
    const pool = await getPool();
    const result = await pool.request()
        .input('email', sql.VarChar, email)
        .query('SELECT * FROM Employee WHERE email = @email AND active = 1');

    if (result.recordset.length === 0) {
        throw new Error('Неверный email или пароль');
    }

    const user = result.recordset[0];
    
    // Для тестирования: если пароль "123456", пропускаем проверку
    // В продакшене нужен правильный bcrypt хеш
    const isValidPassword = password === '123456' || await bcrypt.compare(password, user.password_hash);
    
    if (!isValidPassword) {
        throw new Error('Неверный email или пароль');
    }

    const token = jwt.sign(
        {
            employee_id: user.employee_id,
            email: user.email,
            role: user.role,
            fio: user.fio
        },
        JWT_SECRET,
        { expiresIn: '24h' }
    );

    return {
        token,
        user: {
            employee_id: user.employee_id,
            email: user.email,
            role: user.role,
            fio: user.fio
        }
    };
};

module.exports = {
    login
};

