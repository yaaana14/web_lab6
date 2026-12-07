const { ApiError } = require('./errors');

const ALIAS_RE = /^[A-Za-z0-9_-]{3,32}$/;
const RESERVED = new Set(['api', 'docs', 'health']);
const MAX_URL_LENGTH = 2048;

function rejectUnknownFields(body, allowed) {
  const extra = Object.keys(body).filter((k) => !allowed.includes(k));
  if (extra.length > 0) {
    throw new ApiError(400, 'UNKNOWN_FIELD', `Unknown field: ${extra.join(', ')}`);
  }
}

function validateUrl(value) {
  const bad = (msg) => new ApiError(400, 'INVALID_URL', msg);
  if (typeof value !== 'string') throw bad('url is required and must be a string');
  const url = value.trim();
  if (url.length === 0 || url.length > MAX_URL_LENGTH) {
    throw bad(`url must be 1..${MAX_URL_LENGTH} characters`);
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    throw bad('url must be a valid http(s) address');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw bad('Only http and https addresses are allowed');
  }
  const ownHost = new URL(process.env.BASE_URL).host;
  if (parsed.host === ownHost) {
    throw bad('Links to this service are not allowed');
  }
  return url;
}

function validateAlias(value) {
  if (typeof value !== 'string' || !ALIAS_RE.test(value)) {
    throw new ApiError(400, 'INVALID_ALIAS',
      'alias must be 3-32 characters: A-Z, a-z, 0-9, _ or -');
  }
  if (RESERVED.has(value.toLowerCase())) {
    throw new ApiError(400, 'INVALID_ALIAS', 'This alias is reserved');
  }
  return value;
}

module.exports = { rejectUnknownFields, validateUrl, validateAlias };