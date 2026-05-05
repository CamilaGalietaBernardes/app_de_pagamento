const { pool } = require('../db/pool');

const STATUS = {
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
};

async function create({ id, userId, amount, currency, description }) {
  const result = await pool.query(
    `INSERT INTO transactions (id, user_id, amount, currency, description, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [id, userId, amount, currency || 'BRL', description || null, STATUS.PENDING]
  );
  return result.rows[0];
}

async function updateStatus(id, status) {
  const result = await pool.query(
    `UPDATE transactions
     SET status = $1, updated_at = NOW()
     WHERE id = $2
     RETURNING *`,
    [status, id]
  );
  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query(`SELECT * FROM transactions WHERE id = $1`, [id]);
  return result.rows[0];
}

async function listAll() {
  const result = await pool.query(`SELECT * FROM transactions ORDER BY created_at DESC`);
  return result.rows;
}

module.exports = { create, updateStatus, findById, listAll, STATUS };
