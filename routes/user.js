const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);

// Поиск товаров по названию
router.get('/search', async (req, res) => {
  try {
    const { query } = req.query;
    let sql = `
      SELECT 
        g.id,
        g.name,
        gfs.id as goods_for_sale_id,
        gfs.new_price,
        s.name as seller_name,
        d.discount_percent
      FROM goods g
      JOIN goods_for_sale gfs ON g.id = gfs.goods_id
      JOIN sellers s ON gfs.seller_id = s.id
      LEFT JOIN discount d ON gfs.id = d.goods_for_sale_id AND d.end_date >= NOW()
      WHERE 1=1
    `;

    if (query) {
      sql += ` AND g.name ILIKE '%${query}%'`;
    }

    sql += ` ORDER BY g.name`;

    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Активные скидки для пользователя
router.get('/active-discounts', async (req, res) => {
  try {
    const sql = `
      SELECT 
        d.id,
        d.name_discount,
        d.discount_percent,
        g.name,
        gfs.new_price,
        s.name as seller_name
      FROM discount d
      JOIN goods_for_sale gfs ON d.goods_for_sale_id = gfs.id
      JOIN goods g ON gfs.goods_id = g.id
      JOIN sellers s ON gfs.seller_id = s.id
      WHERE d.end_date >= NOW()
      ORDER BY d.end_date ASC
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Информация о складах
router.get('/warehouses', async (req, res) => {
  try {
    const sql = `
      SELECT 
        w.id,
        w.location,
        g.name as goods_name,
        s.name as seller_name,
        a.quantity,
        a.weight
      FROM warehouse w
      JOIN goods_for_sale gfs ON w.goods_for_sale_id = gfs.id
      JOIN goods g ON gfs.goods_id = g.id
      JOIN sellers s ON gfs.seller_id = s.id
      LEFT JOIN amount a ON w.id = a.warehouse_id
      ORDER BY w.location
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
