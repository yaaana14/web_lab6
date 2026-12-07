const express = require('express');
const db = require('../db');
const { ApiError } = require('../errors');

const router = express.Router();

// GET /:code, один атомарний запит: збільшити лічильник і отримати адресу
router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code]
  );
  if (!row) throw new ApiError(404, 'LINK_NOT_FOUND', 'Link not found');
  res.redirect(302, row.original_url);
});

module.exports = router;