const sql = require('mssql');

const config = {
    server: 'localhost',
    database: 'KSUP_DB',
    user: 'sa',
    password: 'YOUR_PASSWORD',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true
    },
    port: 1433
};

let pool = null;

const getPool = async () => {
    if (pool) {
        return pool;
    }
    try {
        pool = await sql.connect(config);
        console.log('Connected to SQL Server');
        return pool;
    } catch (err) {
        console.error('Database connection error:', err);
        throw err;
    }
};

const closePool = async () => {
    if (pool) {
        await pool.close();
        pool = null;
    }
};

module.exports = {
    getPool,
    closePool,
    sql
};

