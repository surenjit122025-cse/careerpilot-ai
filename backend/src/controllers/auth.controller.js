import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { sendSuccess, sendError } from '../utils/response.js';

const SALT_ROUNDS = 12;

function generateTokens(user) {
  const payload = {
    id: user.id,
    email: user.email,
    role: (user.role || 'STUDENT').toUpperCase(),
  };

  const accessToken = jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiresIn,
  });

  const refreshToken = jwt.sign({ id: user.id }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });

  return { accessToken, refreshToken };
}

function setRefreshTokenCookie(res, refreshToken) {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: config.env === 'production',
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export const register = async (req, res, next) => {
  try {
    const { email, password, fullName, role, educationLevel, companyName } = req.body;
    const normalizedEmail = email.toLowerCase().trim();
    const normalizedRole = (role || 'STUDENT').toUpperCase();

    // Prevent privilege escalation: only STUDENT or RECRUITER allowed during registration
    if (!['STUDENT', 'RECRUITER'].includes(normalizedRole)) {
      return sendError(res, "Registration role must be 'STUDENT' or 'RECRUITER'.", 'INVALID_ROLE', 400);
    }

    // Check duplicate email
    const existing = await query('SELECT id FROM users WHERE email = $1', [normalizedEmail]);
    if (existing.rows && existing.rows.length > 0) {
      return sendError(res, 'An account with this email address already exists.', 'DUPLICATE_EMAIL', 409);
    }

    // Hash password with bcrypt
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    await query('BEGIN');

    // Insert user
    const userRes = await query(
      'INSERT INTO users (email, password_hash, role) VALUES ($1, $2, $3) RETURNING id, email, role, created_at',
      [normalizedEmail, passwordHash, normalizedRole]
    );
    const user = userRes.rows[0];

    // Insert profile based on role
    if (normalizedRole === 'STUDENT') {
      await query(
        'INSERT INTO student_profiles (user_id, full_name, education_level) VALUES ($1, $2, $3)',
        [user.id, fullName.trim(), educationLevel || null]
      );
    } else if (normalizedRole === 'RECRUITER') {
      let companyId = null;
      if (companyName && companyName.trim()) {
        const companyRes = await query(
          'INSERT INTO companies (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id',
          [companyName.trim()]
        );
        companyId = companyRes.rows[0]?.id;
      }
      await query(
        'INSERT INTO recruiter_profiles (user_id, company_id, designation) VALUES ($1, $2, $3)',
        [user.id, companyId, 'Recruiter']
      );
    }

    await query('COMMIT');

    const tokens = generateTokens(user);
    setRefreshTokenCookie(res, tokens.refreshToken);

    return sendSuccess(
      res,
      'Registration successful',
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role.toUpperCase(),
          fullName: fullName.trim(),
        },
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
      201
    );
  } catch (error) {
    await query('ROLLBACK');
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    // Look up user
    const result = await query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
    if (!result.rows || result.rows.length === 0) {
      // Generic authentication error prevents email enumeration
      return sendError(res, 'Invalid email or password.', 'INVALID_CREDENTIALS', 401);
    }

    const user = result.rows[0];

    // Check active status
    if (user.is_active === false) {
      return sendError(res, 'Account has been deactivated. Please contact support.', 'ACCOUNT_DEACTIVATED', 403);
    }

    // Verify password hash
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return sendError(res, 'Invalid email or password.', 'INVALID_CREDENTIALS', 401);
    }

    // Fetch user profile name
    let fullName = 'User';
    if (user.role.toUpperCase() === 'STUDENT') {
      const sp = await query('SELECT full_name FROM student_profiles WHERE user_id = $1', [user.id]);
      if (sp.rows && sp.rows[0]) fullName = sp.rows[0].full_name;
    } else if (user.role.toUpperCase() === 'RECRUITER') {
      const rp = await query('SELECT designation FROM recruiter_profiles WHERE user_id = $1', [user.id]);
      if (rp.rows && rp.rows[0]) fullName = rp.rows[0].designation || 'Recruiter';
    } else if (user.role.toUpperCase() === 'ADMIN') {
      fullName = 'Administrator';
    }

    const tokens = generateTokens(user);
    setRefreshTokenCookie(res, tokens.refreshToken);

    return sendSuccess(res, 'Login successful', {
      user: {
        id: user.id,
        email: user.email,
        role: user.role.toUpperCase(),
        fullName,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie('refreshToken', { path: '/api/auth' });
  return sendSuccess(res, 'Logged out successfully');
};

export const refresh = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return sendError(res, 'Refresh token is required.', 'UNAUTHORIZED', 401);
    }

    let decoded;
    try {
      decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    } catch (err) {
      return sendError(res, 'Invalid or expired refresh token. Please sign in again.', 'UNAUTHORIZED', 401);
    }

    const result = await query('SELECT id, email, role, is_active FROM users WHERE id = $1', [decoded.id]);
    if (!result.rows || result.rows.length === 0) {
      return sendError(res, 'User associated with refresh token no longer exists.', 'UNAUTHORIZED', 401);
    }

    const user = result.rows[0];
    if (user.is_active === false) {
      return sendError(res, 'Account has been deactivated.', 'ACCOUNT_DEACTIVATED', 403);
    }

    const tokens = generateTokens(user);
    setRefreshTokenCookie(res, tokens.refreshToken);

    return sendSuccess(res, 'Token refreshed successfully', {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();

    const userResult = await query('SELECT id, email FROM users WHERE email = $1', [normalizedEmail]);

    let debugToken = null;

    if (userResult.rows && userResult.rows.length > 0) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString(); // 1 hour

      // Clean old tokens for this email
      await query('DELETE FROM password_resets WHERE email = $1', [normalizedEmail]);

      // Insert new reset token
      await query(
        'INSERT INTO password_resets (email, token, expires_at) VALUES ($1, $2, $3)',
        [normalizedEmail, resetToken, expiresAt]
      );

      debugToken = resetToken;
    }

    // Generic response prevents account enumeration
    return sendSuccess(res, 'If an account with that email exists, password reset instructions have been sent.', {
      ...(config.env !== 'production' && debugToken ? { debugToken } : {}),
    });
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;

    // Look up token
    const resetResult = await query('SELECT * FROM password_resets WHERE token = $1', [token]);
    if (!resetResult.rows || resetResult.rows.length === 0) {
      return sendError(res, 'Invalid or expired password reset token.', 'INVALID_TOKEN', 400);
    }

    const resetRecord = resetResult.rows[0];

    // Check expiration
    if (new Date(resetRecord.expires_at) < new Date()) {
      await query('DELETE FROM password_resets WHERE token = $1', [token]);
      return sendError(res, 'Password reset token has expired. Please request a new one.', 'TOKEN_EXPIRED', 400);
    }

    // Hash new password
    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

    // Update password in users table
    await query('UPDATE users SET password_hash = $1 WHERE email = $2', [newHash, resetRecord.email]);

    // Clean up used token
    await query('DELETE FROM password_resets WHERE token = $1', [token]);

    return sendSuccess(res, 'Password has been reset successfully. Please log in with your new credentials.');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const userResult = await query(
      'SELECT id, email, role, is_active, is_verified, created_at FROM users WHERE id = $1',
      [req.user.id]
    );

    if (!userResult.rows || userResult.rows.length === 0) {
      return sendError(res, 'User profile not found.', 'NOT_FOUND', 404);
    }

    const user = userResult.rows[0];
    let profileData = {};

    if (user.role.toUpperCase() === 'STUDENT') {
      const sp = await query('SELECT * FROM student_profiles WHERE user_id = $1', [user.id]);
      if (sp.rows && sp.rows[0]) profileData = sp.rows[0];
    } else if (user.role.toUpperCase() === 'RECRUITER') {
      const rp = await query('SELECT * FROM recruiter_profiles WHERE user_id = $1', [user.id]);
      if (rp.rows && rp.rows[0]) profileData = rp.rows[0];
    }

    return sendSuccess(res, 'Current user profile retrieved successfully', {
      user: {
        id: user.id,
        email: user.email,
        role: user.role.toUpperCase(),
        isActive: user.is_active,
        isVerified: user.is_verified,
        createdAt: user.created_at,
        profile: profileData,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return sendError(res, 'Current password and new password are required.', 'VALIDATION_ERROR', 400);
    }
    if (newPassword.length < 8) {
      return sendError(res, 'New password must be at least 8 characters long.', 'VALIDATION_ERROR', 400);
    }

    const userResult = await query('SELECT * FROM users WHERE id = $1', [userId]);
    const user = userResult.rows[0];
    if (!user) {
      return sendError(res, 'User not found.', 'NOT_FOUND', 404);
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      return sendError(res, 'Current password is incorrect.', 'INVALID_CREDENTIALS', 400);
    }

    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
    await query('UPDATE users SET password_hash = $1 WHERE id = $2', [newHash, userId]);

    return sendSuccess(res, 'Password updated successfully.', { updated: true }, 200);
  } catch (error) {
    next(error);
  }
};
