const { Pool } = require('pg');
require('dotenv').config();


const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});


pool.connect((err, client, release) => {
  if (err) console.error('❌ DB Error:', err);
  else {
    console.log('✅ PostgreSQL Connected');
    release();
  }
});


module.exports = {
  getAllTables: async () => {
    const res = await pool.query(`SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY table_name`);
    return res.rows.map(r => r.table_name);
  },
  
  getTableData: async (tableName, limit = 100, offset = 0) => {
    const res = await pool.query(`SELECT * FROM public."${tableName}" LIMIT $1 OFFSET $2`, [limit, offset]);
    return res.rows;
  },
  
  getTableCount: async (tableName) => {
    const res = await pool.query(`SELECT COUNT(*) as count FROM public."${tableName}"`);
    return parseInt(res.rows[0].count);
  },
  
  createRecord: async (tableName, data) => {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
    const columns = keys.map(k => `"${k}"`).join(', ');
    const res = await pool.query(`INSERT INTO public."${tableName}" (${columns}) VALUES (${placeholders}) RETURNING *`, values);
    return res.rows[0];
  },
  
  updateRecord: async (tableName, id, data) => {
    const keys = Object.keys(data);
    const values = Object.values(data);
    const setClause = keys.map((k, i) => `"${k}"=$${i + 1}`).join(', ');
    const res = await pool.query(`UPDATE public."${tableName}" SET ${setClause} WHERE id=$${keys.length + 1} RETURNING *`, [...values, id]);
    return res.rows[0];
  },
  
  deleteRecord: async (tableName, id) => {
    const res = await pool.query(`DELETE FROM public."${tableName}" WHERE id=$1 RETURNING *`, [id]);
    return res.rows[0];
  },
  
  executeQuery: async (sql, params = []) => {
    const res = await pool.query(sql, params);
    return res.rows;
  }
};
