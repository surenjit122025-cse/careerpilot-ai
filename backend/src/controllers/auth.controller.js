import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { query } from '../config/db.js';
import { config } from '../config/env.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { sendEmail } from '../services/emailService.js';
import { passwordResetEmail, emailOtpTemplate } from '../services/emailTemplates.js';

const SALT_ROUNDS = 12;
const RESET_TOKEN_TTL_MINUTES = 15;
const OTP_TTL_MINUTES = 10;
const OTP_MAX_ATTEMPTS = 5;

function hashResetToken(token) {
  return crypto.createHash('sha256').update(String(token)).digest('hex');
}

function hashOtp(email, purpose, otp) {
  return crypto
    .createHmac('sha256', config.jwt.secret)
    .update(`${email.toLowerCase().trim()}:${purpose}:${String(otp).trim()}`)
    .digest('hex');
}

function verifyOtpHash(expectedHash, providedHash) {
  if (!expectedHash || !providedHash || expectedHash.length !== providedHash.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(expectedHash, 'hex'), Buffer.from(providedHash, 'hex'));
}

let otpTableInitialized = false;
async function ensureEmailOtpsTable() {
  if (otpTableInitialized) return;
  await query(`
    CREATE TABLE IF NOT EXISTS email_otps (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      email VARCHAR(255) NOT NULL,
      otp_hash VARCHAR(128) NOT NULL,
      purpose VARCHAR(32) NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 5,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `).catch(() => {});
  otpTableInitialized = true;
}

async function getUserDisplayName(user) {
  const role = (user.role || 'STUDENT').toUpperCase();
  if (role === 'STUDENT') {
    const sp = await query('SELECT full_name FROM student_profiles WHERE user_id = $1', [user.id]);
    if (sp.rows?.[0]?.full_name) return sp.rows[0].full_name;
  } else if (role === 'RECRUITER') {
    const rp = await query('SELECT designation FROM recruiter_profiles WHERE user_id = $1', [user.id]);
    if (rp.rows?.[0]?.designation) return rp.rows[0].designation;
    return 'Recruiter';
  } else if (role === 'ADMIN') {
    return 'Administrator';
  }
  return user.email?.split('@')[0] || 'User';
}

async function issueEmailOtp(email, purpose, userName) {
  const normalizedEmail = email.toLowerCase().trim();
  const otpCode = crypto.randomInt(100000, 1000000).toString();
  const otpHash = hashOtp(normalizedEmail, purpose, otpCode);
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000).toISOString();

  await ensureEmailOtpsTable();
  await query('DELETE FROM email_otps WHERE email = $1 AND purpose = $2', [normalizedEmail, purpose]);
  await query(
    'INSERT INTO email_otps (email, otp_hash, purpose, expires_at, attempts, max_attempts) VALUES ($1, $2, $3, $4, $5, $6)',
    [normalizedEmail, otpHash, purpose, expiresAt, 0, OTP_MAX_ATTEMPTS]
  );

  const subject =
    purpose === 'VERIFY_EMAIL'
      ? `${otpCode} — Verify your CareerPilot AI email`
      : `${otpCode} — Your CareerPilot AI sign-in code`;

  await sendEmail({
    to: normalizedEmail,
    subject,
    html: emailOtpTemplate({
      userName: userName || normalizedEmail.split('@')[0],
      otpCode,
      purpose,
      expiresInMinutes: OTP_TTL_MINUTES,
    }),
    text: `Your CareerPilot AI verification code is ${otpCode}. It expires in ${OTP_TTL_MINUTES} minutes.`,
  });
}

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

function getRefreshCookieOptions() {
  const configuredSameSite = (process.env.COOKIE_SAME_SITE || 'strict').toLowerCase();
  const sameSite = ['strict', 'lax', 'none'].includes(configuredSameSite) ? configuredSameSite : 'strict';
  const secure = sameSite === 'none' ? true : config.env === 'production';
  return {
    httpOnly: true,
    secure,
    sameSite,
    path: '/api/auth',
  };
}

function setRefreshTokenCookie(res, refreshToken) {
  res.cookie('refreshToken', refreshToken, {
    ...getRefreshCookieOptions(),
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

    // Send 6-digit email verification OTP in the background (non-blocking)
    await issueEmailOtp(normalizedEmail, 'VERIFY_EMAIL', fullName.trim()).catch(() => {});

    return sendSuccess(
      res,
      'Registration successful',
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role.toUpperCase(),
          fullName: fullName.trim(),
          isVerified: Boolean(user.is_verified),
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

    // Fetch user profile name & avatar
    let fullName = 'User';
    let avatarUrl = null;
    if (user.role.toUpperCase() === 'STUDENT') {
      const sp = await query('SELECT full_name, avatar_url FROM student_profiles WHERE user_id = $1', [user.id]);
      if (sp.rows && sp.rows[0]) {
        fullName = sp.rows[0].full_name;
        avatarUrl = sp.rows[0].avatar_url || null;
      }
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
        avatarUrl,
        isVerified: Boolean(user.is_verified),
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie('refreshToken', getRefreshCookieOptions());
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

    const userResult = await query('SELECT id, email, is_active FROM users WHERE email = $1', [normalizedEmail]);

    if (userResult.rows && userResult.rows.length > 0 && userResult.rows[0].is_active !== false) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      const tokenHash = hashResetToken(rawToken);
      const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000).toISOString();

      // Remove previous pending reset tokens for this account
      await query('DELETE FROM password_resets WHERE email = $1', [normalizedEmail]);

      // Persist only the SHA-256 hash of the token (never store raw reset tokens)
      await query(
        'INSERT INTO password_resets (email, token, expires_at) VALUES ($1, $2, $3)',
        [normalizedEmail, tokenHash, expiresAt]
      );

      const frontendBaseUrl = (process.env.FRONTEND_URL || config.corsOrigin || 'http://localhost:5173').replace(/\/+$/, '');
      const resetUrl = `${frontendBaseUrl}/reset-password?token=${rawToken}`;

      // Dispatch email without leaking delivery status or token to the HTTP response
      await sendEmail({
        to: normalizedEmail,
        subject: 'Reset your CareerPilot AI password',
        html: passwordResetEmail({
          userName: normalizedEmail.split('@')[0],
          resetUrl,
          expiresInMinutes: RESET_TOKEN_TTL_MINUTES,
        }),
        text: `Reset your CareerPilot AI password (expires in ${RESET_TOKEN_TTL_MINUTES} minutes): ${resetUrl}`,
      }).catch(() => {});
    }

    // Identical generic response prevents account enumeration and never exposes tokens
    return sendSuccess(res, 'If an account with that email exists, password reset instructions have been sent.', {});
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    const normalizedToken = (token || '').trim();

    if (!/^[a-f0-9]{64}$/i.test(normalizedToken)) {
      return sendError(res, 'Invalid or expired password reset token.', 'INVALID_TOKEN', 400);
    }

    const tokenHash = hashResetToken(normalizedToken);

    // Look up hashed token
    const resetResult = await query('SELECT * FROM password_resets WHERE token = $1', [tokenHash]);
    if (!resetResult.rows || resetResult.rows.length === 0) {
      return sendError(res, 'Invalid or expired password reset token.', 'INVALID_TOKEN', 400);
    }

    const resetRecord = resetResult.rows[0];

    // Check expiration
    if (new Date(resetRecord.expires_at) < new Date()) {
      await query('DELETE FROM password_resets WHERE token = $1', [tokenHash]);
      return sendError(res, 'Password reset token has expired. Please request a new one.', 'TOKEN_EXPIRED', 400);
    }

    const userResult = await query('SELECT id, password_hash, is_active FROM users WHERE email = $1', [resetRecord.email]);
    const user = userResult.rows?.[0];
    if (!user || user.is_active === false) {
      await query('DELETE FROM password_resets WHERE email = $1', [resetRecord.email]);
      return sendError(res, 'Invalid or expired password reset token.', 'INVALID_TOKEN', 400);
    }

    // Disallow reusing the current password
    const isSamePassword = await bcrypt.compare(newPassword, user.password_hash);
    if (isSamePassword) {
      return sendError(res, 'New password must be different from your current password.', 'VALIDATION_ERROR', 400);
    }

    // Hash new password
    const newHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

    // Update password in users table
    await query('UPDATE users SET password_hash = $1 WHERE email = $2', [newHash, resetRecord.email]);

    // Consume all reset tokens for this account and clear refresh cookie
    await query('DELETE FROM password_resets WHERE email = $1', [resetRecord.email]);
    res.clearCookie('refreshToken', getRefreshCookieOptions());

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
        fullName: profileData.full_name || undefined,
        avatarUrl: profileData.avatar_url || null,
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

export const sendEmailOtp = async (req, res, next) => {
  try {
    const { email, purpose = 'LOGIN' } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();
    const normalizedPurpose = purpose === 'VERIFY_EMAIL' ? 'VERIFY_EMAIL' : 'LOGIN';

    const userResult = await query('SELECT id, email, role, is_active, is_verified FROM users WHERE email = $1', [
      normalizedEmail,
    ]);
    const user = userResult.rows?.[0];

    if (user && user.is_active !== false) {
      const shouldSend = normalizedPurpose !== 'VERIFY_EMAIL' || !user.is_verified;
      if (shouldSend) {
        const displayName = await getUserDisplayName(user);
        await issueEmailOtp(normalizedEmail, normalizedPurpose, displayName).catch(() => {});
      }
    }

    // Identical generic response prevents account enumeration and never leaks OTP codes
    return sendSuccess(
      res,
      'If an account with that email exists, a 6-digit verification code has been sent.',
      { expiresInMinutes: OTP_TTL_MINUTES }
    );
  } catch (error) {
    next(error);
  }
};

export const verifyEmailOtp = async (req, res, next) => {
  try {
    const { email, otp, purpose = 'LOGIN' } = req.body;
    const normalizedEmail = (email || '').toLowerCase().trim();
    const normalizedPurpose = purpose === 'VERIFY_EMAIL' ? 'VERIFY_EMAIL' : 'LOGIN';
    const trimmedOtp = String(otp || '').trim();

    await ensureEmailOtpsTable();

    const otpRes = await query(
      'SELECT * FROM email_otps WHERE email = $1 AND purpose = $2 ORDER BY created_at DESC LIMIT 1',
      [normalizedEmail, normalizedPurpose]
    );
    const otpRecord = otpRes.rows?.[0];

    if (!otpRecord) {
      return sendError(res, 'Invalid or expired verification code.', 'INVALID_OTP', 400);
    }

    if (new Date(otpRecord.expires_at) < new Date()) {
      await query('DELETE FROM email_otps WHERE id = $1', [otpRecord.id]);
      return sendError(res, 'Verification code has expired. Please request a new one.', 'OTP_EXPIRED', 400);
    }

    const attempts = parseInt(otpRecord.attempts || 0, 10);
    const maxAttempts = parseInt(otpRecord.max_attempts || OTP_MAX_ATTEMPTS, 10);
    if (attempts >= maxAttempts) {
      await query('DELETE FROM email_otps WHERE id = $1', [otpRecord.id]);
      return sendError(res, 'Too many incorrect attempts. Please request a new verification code.', 'OTP_MAX_ATTEMPTS', 429);
    }

    const providedHash = hashOtp(normalizedEmail, normalizedPurpose, trimmedOtp);
    const isValid = verifyOtpHash(otpRecord.otp_hash, providedHash);

    if (!isValid) {
      await query('UPDATE email_otps SET attempts = $1 WHERE id = $2', [attempts + 1, otpRecord.id]);
      return sendError(res, 'Invalid or expired verification code.', 'INVALID_OTP', 400);
    }

    // Consume OTP immediately (single-use)
    await query('DELETE FROM email_otps WHERE email = $1 AND purpose = $2', [normalizedEmail, normalizedPurpose]);

    const userResult = await query('SELECT * FROM users WHERE email = $1', [normalizedEmail]);
    const user = userResult.rows?.[0];
    if (!user || user.is_active === false) {
      return sendError(res, 'Account not found or deactivated.', 'UNAUTHORIZED', 401);
    }

    // Mark email verified
    if (!user.is_verified) {
      await query('UPDATE users SET is_verified = true WHERE id = $1', [user.id]);
      user.is_verified = true;
    }

    const fullName = await getUserDisplayName(user);
    const tokens = generateTokens(user);
    setRefreshTokenCookie(res, tokens.refreshToken);

    return sendSuccess(
      res,
      normalizedPurpose === 'VERIFY_EMAIL' ? 'Email verified successfully' : 'OTP sign-in successful',
      {
        user: {
          id: user.id,
          email: user.email,
          role: user.role.toUpperCase(),
          fullName,
          isVerified: true,
        },
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      }
    );
  } catch (error) {
    next(error);
  }
};
