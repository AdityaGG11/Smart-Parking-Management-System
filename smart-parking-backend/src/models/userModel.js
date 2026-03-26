const pool = require('../config/db');

// GET ALL USERS
const getAllUsers = async () => {
  const [rows] = await pool.query('SELECT * FROM User');
  return rows;
};

// CREATE USER
const createUser = async (name, email, password) => {
  const query = `
    INSERT INTO User (name, email, password)
    VALUES (?, ?, ?)
  `;
  const [result] = await pool.execute(query, [name, email, password]);
  return result;
};

// GET USER BY EMAIL (FIX FOR YOUR ERROR)
const getUserByEmail = async (email) => {
  const [rows] = await pool.query(
    'SELECT * FROM User WHERE email = ?',
    [email]
  );
  return rows;
};

module.exports = {
  getAllUsers,
  createUser,
  getUserByEmail
};