const mysql = require('mysql2/promise');
const path = require('path');

// Load .env from backend/ for local dev; in Cloud Run env vars are injected
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const isCloudRun = !!process.env.DB_SOCKET_PATH;

const poolConfig = isCloudRun
  ? {
      // Cloud Run → Cloud SQL via Unix socket (Cloud SQL Auth Proxy built-in)
      socketPath: process.env.DB_SOCKET_PATH, // /cloudsql/PROJECT:REGION:INSTANCE
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dooper_shiftsync',
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
    }
  : {
      // Local development via TCP
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'dooper_shiftsync',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    };

const pool = mysql.createPool(poolConfig);

module.exports = pool;
