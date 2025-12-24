const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const router = express.Router();

const adminOnly = (req, res, next) => {
  if (!req.user || !req.user.is_admin) {
    return res.status(403).json({ error: 'Admin only' });
  }
  next();
};

const ALLOWED_TABLES = [
  'sellers', 'goods', 'goods_for_sale', 'goods_in_order', 
  'orders', 'client', 'delivery', 'warehouse', 'amount', 'discount',
  'kind_of_payment', 'log_client_delete', 'log_client_update',
  'log_discount', 'log_discount_insert', 'client_and_kind',
  'client_update_view', 'goods_discount', 'client_delete_view'
];

router.get('/tables', auth, adminOnly, async (req, res) => {
  try {
    const sql = `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`;
    const result = await db.executeQuery(sql);
    
    console.log('Result type:', typeof result, 'is array:', Array.isArray(result));
    console.log('Result:', result);
    
    let tables = [];
    if (Array.isArray(result)) {
      tables = result.map(r => r.table_name);
    } else if (result && result.rows) {
      tables = result.rows.map(r => r.table_name);
    }
    
    res.json({ success: true, tables });
  } catch (err) {
    console.error('Error loading tables:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/table/:tableName', auth, adminOnly, async (req, res) => {
  try {
    const tableName = req.params.tableName;
    
    if (!ALLOWED_TABLES.includes(tableName)) {
      return res.status(400).json({ error: 'Invalid table' });
    }
    
    const sql = `SELECT * FROM "${tableName}" LIMIT 100`;
    const result = await db.executeQuery(sql);
    
    let data = [];
    if (Array.isArray(result)) {
      data = result;
    } else if (result && result.rows) {
      data = result.rows;
    }
    
    res.json({ success: true, data });
  } catch (err) {
    console.error('Error loading table:', err);
    res.status(500).json({ error: err.message });
  }
});

router.delete('/delete/:tableName/:id', auth, adminOnly, async (req, res) => {
  try {
    const { tableName, id } = req.params;
    
    if (!ALLOWED_TABLES.includes(tableName)) {
      return res.status(400).json({ error: 'Invalid table' });
    }
    
    const sql = `DELETE FROM "${tableName}" WHERE id = $1`;
    await db.executeQuery(sql, [id]);
    res.json({ success: true });
  } catch (err) {
    console.error('Error deleting row:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
