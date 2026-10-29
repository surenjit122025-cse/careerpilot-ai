import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../config/db.js';
import { sendSuccess, sendError } from '../utils/response.js';

const generateTokens = (user) => {
  const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '15m' });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET || 'refresh_secret', { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

export const register = async (req, res, next) => {
  try {
    const { email, password, fullName, role, educationLevel, companyName } = req.body;
    
    // Check existing
    const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return sendError(res, 'Email already in use', 'DUPLICATE_EMAIL', 400);
    }

    const hash = await bcrypt.hash(password, 12);
    
    // Transaction
    await query('BEGIN');
    const userRes = await query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role',
      [email, hash, role]
    );
    const user = userRes.rows[0];

    if (role === 'student') {
      await query(
        'INSERT INTO student_profiles (user_id, full_name, education_level) VALUES ($1, $2, $3)',
        [user.id, fullName, educationLevel]
      );
    } else if (role === 'recruiter') {
      let companyRes = await query('SELECT id FROM companies WHERE name = $1', [companyName]);
      let companyId;
      if (companyRes.rows.length === 0) {
         companyRes = await query('INSERT INTO companies (name) VALUES ($1) RETURNING id', [companyName]);
      }
      companyId = companyRes.rows[0].id;
      
      await query(
        'INSERT INTO recruiter_profiles (user_id, company_id, full_name) VALUES ($1, $2, $3)',
        [user.id, companyId, fullName]
      );
    }
    await query('COMMIT');

    const { accessToken, refreshToken } = generateTokens(user);
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    
    sendSuccess(res, 'Registration successful', { accessToken, user: { id: user.id, email: user.email, role: user.role } }, 201);
  } catch (error) {
    await query('ROLLBACK');
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return sendError(res, 'Invalid email or password', 'INVALID_CREDENTIALS', 401);
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password', 'INVALID_CREDENTIALS', 401);
    }

    const { accessToken, refreshToken } = generateTokens(user);
    res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    
    sendSuccess(res, 'Login successful', { accessToken, user: { id: user.id, email: user.email, role: user.role } });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie('refreshToken');
  sendSuccess(res, 'Logged out successfully');
};

export const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) return sendError(res, 'No refresh token', 'UNAUTHORIZED', 401);

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET || 'refresh_secret');
    const result = await query('SELECT id, email, role FROM users WHERE id = $1', [decoded.id]);
    if (result.rows.length === 0) return sendError(res, 'User not found', 'UNAUTHORIZED', 401);

    const user = result.rows[0];
    const tokens = generateTokens(user);
    res.cookie('refreshToken', tokens.refreshToken, { httpOnly: true, secure: process.env.NODE_ENV === 'production', maxAge: 7 * 24 * 60 * 60 * 1000 });
    
    sendSuccess(res, 'Token refreshed', { accessToken: tokens.accessToken });
  } catch (error) {
    return sendError(res, 'Invalid refresh token', 'UNAUTHORIZED', 401);
  }
};

export const forgotPassword = async (req, res, next) => {
  sendSuccess(res, 'Password reset link sent to email (mock)');
};

export const resetPassword = async (req, res, next) => {
  sendSuccess(res, 'Password reset successfully (mock)');
};

export const getMe = async (req, res, next) => {
  try {
    const userResult = await query('SELECT id, email, role FROM users WHERE id = $1', [req.user.id]);
    sendSuccess(res, 'User profile', userResult.rows[0]);
  } catch (error) {
    next(error);
  }
};
