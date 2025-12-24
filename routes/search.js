const express = require('express');
const db = require('../db');
const auth = require('../middleware/auth');
const router = express.Router();

router.get('/', auth, async (req, res) => {
  try {
    const q = req.query.q || '';
    
    if (!q || q.length < 1) {
      return res.status(400).json({ error: 'Query too short' });
    }
    
    const searchPattern = `%${q}%`;
    
    const sql = `
      SELECT DISTINCT
        g.name as product_name,
        gfs.new_price as price,
        s.name as seller_name
      FROM public.goods g
      INNER JOIN public.goods_for_sale gfs ON g.id = gfs.goods_id
      INNER JOIN public.sellers s ON gfs.seller_id = s.id
      WHERE LOWER(g.name) LIKE LOWER($1)
      ORDER BY gfs.new_price ASC
      LIMIT 50
    `;
    
    console.log('Search for:', q);
    
    const result = await db.executeQuery(sql, [searchPattern]);
    
    console.log(`Found ${result.length} results`);
    
    res.json({ success: true, results: result });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
