const express = require('express');
const router = express.Router();
const { query, sql } = require('../db');

// GET /api/users — fetch all users
router.get('/', async (req, res) => {
  try {
    const result = await query('SELECT * FROM users ORDER BY id DESC');
    res.status(200).json({ users: result.recordset });
  } catch (error) {
    console.error('GET /api/users error:', error);
    res.status(500).json({ error: 'Failed to fetch users', details: error.message });
  }
});

// POST /api/users — add a new user
router.post('/', async (req, res) => {
  try {
    const { name, mobile_number, address, email_id } = req.body;

    if (!name || !mobile_number || !address || !email_id) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const result = await query(
      `INSERT INTO users (name, mobile_number, address, email_id)
       OUTPUT INSERTED.id
       VALUES (@name, @mobile_number, @address, @email_id)`,
      { name, mobile_number, address, email_id }
    );

    const insertedId = result.recordset[0].id;
    res.status(201).json({ message: 'User created successfully', id: insertedId });
  } catch (error) {
    console.error('POST /api/users error:', error);
    // SQL Server unique constraint violation error number is 2627
    if (error.number === 2627) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Failed to create user', details: error.message });
  }
});

// PUT /api/users/:id — update a user
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, mobile_number, address, email_id } = req.body;

    if (!name || !mobile_number || !address || !email_id) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const result = await query(
      `UPDATE users
       SET name = @name, mobile_number = @mobile_number, address = @address, email_id = @email_id
       WHERE id = @id`,
      { name, mobile_number, address, email_id, id }
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('PUT /api/users/:id error:', error);
    if (error.number === 2627) {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: 'Failed to update user', details: error.message });
  }
});

// DELETE /api/users/:id — delete a user
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM users WHERE id = @id',
      { id }
    );

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('DELETE /api/users/:id error:', error);
    res.status(500).json({ error: 'Failed to delete user', details: error.message });
  }
});

module.exports = router;