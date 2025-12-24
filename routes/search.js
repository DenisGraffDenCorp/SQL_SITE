const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const q = req.query.q || '';
    const searchType = req.query.type || 'product';

    if (!q || q.length < 1) {
      return res.status(400).json({ error: 'Query too short' });
    }

    const searchPattern = `%${q}%`;
    let sql = '';

    if (searchType === 'seller') {
      // поиск по продавцам
      sql = `
        SELECT DISTINCT
          g.name  AS product_name,
          gfs.new_price AS price,
          s.name  AS seller_name
        FROM public.goods g
        INNER JOIN public.goods_for_sale gfs ON g.id = gfs.goods_id
        INNER JOIN public.sellers s ON gfs.seller_id = s.id
        WHERE LOWER(s.name) LIKE LOWER($1)
        ORDER BY gfs.new_price ASC
        LIMIT 50
      `;
    } else {
      // поиск по товарам (как было)
      sql = `
        SELECT DISTINCT
          g.name  AS product_name,
          gfs.new_price AS price,
          s.name  AS seller_name
        FROM public.goods g
        INNER JOIN public.goods_for_sale gfs ON g.id = gfs.goods_id
        INNER JOIN public.sellers s ON gfs.seller_id = s.id
        WHERE LOWER(g.name) LIKE LOWER($1)
        ORDER BY gfs.new_price ASC
        LIMIT 50
      `;
    }

    console.log(`Search (${searchType}) for:`, q);

    const result = await db.executeQuery(sql, [searchPattern]);

    console.log(`Found ${result.length} results`);

    res.json({ success: true, results: result, searchType });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
