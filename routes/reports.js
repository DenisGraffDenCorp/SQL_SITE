const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const router = express.Router();

router.use(auth);

// 1. Товары по продавцам
router.post('/sellers-products', async (req, res) => {
  try {
    const sql = `
      SELECT 
        s.id,
        s.name as seller_name,
        COUNT(gfs.id) as product_count,
        AVG(gfs.new_price) as avg_price
      FROM sellers s
      LEFT JOIN goods_for_sale gfs ON s.id = gfs.seller_id
      GROUP BY s.id, s.name
      ORDER BY product_count DESC
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Активные скидки
router.post('/active-discounts', async (req, res) => {
  try {
    const sql = `
      SELECT 
        d.id,
        d.name_discount,
        d.discount_percent,
        g.name as goods_name,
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

// 3. Заказы по статусам
router.post('/orders-by-status', async (req, res) => {
  try {
    const sql = `
      SELECT 
        status,
        COUNT(*) as order_count,
        COALESCE(SUM(sum_price), 0) as total_sum
      FROM orders
      WHERE status IS NOT NULL
      GROUP BY status
      ORDER BY order_count DESC
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Доставки по статусам
router.post('/deliveries-by-status', async (req, res) => {
  try {
    const sql = `
      SELECT 
        status_delivery,
        COUNT(*) as delivery_count,
        delivery_service
      FROM delivery
      WHERE status_delivery IS NOT NULL
      GROUP BY status_delivery, delivery_service
      ORDER BY delivery_count DESC
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Остатки на складе
router.post('/warehouse-inventory', async (req, res) => {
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

// 6. Клиенты и их заказы
router.post('/customers-orders', async (req, res) => {
  try {
    const sql = `
      SELECT 
        c.id,
        c.login,
        c.email,
        c.phone,
        COUNT(o.id) as order_count,
        COALESCE(SUM(o.sum_price), 0) as total_spent
      FROM client c
      LEFT JOIN orders o ON c.id = o.client_id
      WHERE c.is_deleted = FALSE
      GROUP BY c.id, c.login, c.email, c.phone
      ORDER BY total_spent DESC
    `;
    const data = await db.executeQuery(sql);
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
