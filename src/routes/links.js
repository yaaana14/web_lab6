const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { ApiError } = require('../errors');
const { rejectUnknownFields, validateUrl, validateAlias } = require('../validation');

const router = express.Router();

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const CODE_LENGTH = 6;
const MAX_ATTEMPTS = 5;
const UNIQUE_VIOLATION = '23505';

function generateCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += ALPHABET[crypto.randomInt(ALPHABET.length)];
  }
  return code;
}

function toDto(row) {
  return {
    code: row.code,
    shortUrl: `${process.env.BASE_URL}/${row.code}`,
    originalUrl: row.original_url,
    createdAt: row.created_at,
    clicks: row.clicks,
  };
}

function requireObjectBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new ApiError(400, 'INVALID_BODY',
      'Request body must be a JSON object with Content-Type: application/json');
  }
}

const INSERT = 'INSERT INTO links (code, original_url) VALUES ($1, $2) RETURNING *';

// POST /api/links
router.post('/', async (req, res) => {
  requireObjectBody(req.body);
  rejectUnknownFields(req.body, ['url', 'alias']);
  const originalUrl = validateUrl(req.body.url);

  let row;
  if (req.body.alias !== undefined) {
    const alias = validateAlias(req.body.alias);
    try {
      row = await db.one(INSERT, [alias, originalUrl]);
    } catch (err) {
      if (err.code === UNIQUE_VIOLATION) {
        throw new ApiError(409, 'ALIAS_TAKEN', 'Alias is already in use');
      }
      throw err;
    }
  } else {
    for (let attempt = 0; attempt < MAX_ATTEMPTS && !row; attempt++) {
      try {
        row = await db.one(INSERT, [generateCode(), originalUrl]);
      } catch (err) {
        if (err.code !== UNIQUE_VIOLATION) throw err;
      }
    }
    if (!row) throw new Error('Could not generate a unique code');
  }

  res.status(201).location(`/api/links/${row.code}`).json(toDto(row));
});

// GET /api/links
router.get('/', async (req, res) => {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC');
  res.json(rows.map(toDto));
});

// GET /api/links/:code
router.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw new ApiError(404, 'LINK_NOT_FOUND', 'Link not found');
  res.json(toDto(row));
});

// PATCH /api/links/:code
router.patch('/:code', async (req, res) => {
  requireObjectBody(req.body);
  rejectUnknownFields(req.body, ['url']);
  const originalUrl = validateUrl(req.body.url);

  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $2 WHERE code = $1 RETURNING *',
    [req.params.code, originalUrl]
  );
  if (!row) throw new ApiError(404, 'LINK_NOT_FOUND', 'Link not found');
  res.json(toDto(row));
});

// DELETE /api/links/:code
router.delete('/:code', async (req, res) => {
  const deleted = await db.result(
    'DELETE FROM links WHERE code = $1',
    [req.params.code],
    (r) => r.rowCount
  );
  if (deleted === 0) throw new ApiError(404, 'LINK_NOT_FOUND', 'Link not found');
  res.sendStatus(204);
});

module.exports = router;