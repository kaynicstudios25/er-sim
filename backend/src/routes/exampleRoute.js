const express = require('express');
const router = express.Router();
const pool = require('../../db');

// Example GET endpoint
router.get('/', async (req, res) => {
  try {
    // Example query
    const result = await pool.query('SELECT * FROM information_schema.tables LIMIT 5');
    res.json(result.rows);
  } catch (err) {
    console.error('Error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
