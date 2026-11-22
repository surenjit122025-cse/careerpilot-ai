import { query } from '../config/db.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';
import { sendEmail } from './emailService.js';
import { genericNotificationEmail } from './emailTemplates.js';
import { broadcastToUser } from './websocketService.js';

/**
 * CareerPilot AI - Phase 19 Notification System Service
 *
 * Notification Categories:
 * 1. APPLICATION_DEADLINE - Application deadlines approaching
 * 2. INTERVIEW_REMINDER   - Upcoming interview reminders
 * 3. JOB_MATCH            - New matching job requisitions
 * 4. ROADMAP_TASK         - Personalized learning roadmap tasks
 * 5. ASSESSMENT_RESULT    - Skill assessment score & proficiency outcomes
 * 6. SKILL_MILESTONE      - Verification & skill advancement milestones
 *
 * Delivery Channels:
 * - IN_APP
 * - EMAIL
 * - BOTH
 */

export const notificationService = {
  /**
   * Retrieves paginated notifications for a user with optional category & status filtering.
   * Also ensures default initial notifications are seeded if user is new.
   */
  getNotifications: async (userId, { type, is_read, limit = 20, page = 1 } = {}) => {
    // Check if user has notifications; if not, seed realistic starter notifications
    await notificationService.seedInitialNotificationsIfEmpty(userId);

    let sql = 'SELECT * FROM notifications WHERE user_id = $1';
    const params = [userId];
    let pIdx = 2;

    if (is_read !== undefined && is_read !== 'all') {
      const boolVal = is_read === 'true' || is_read === true;
      sql += ` AND is_read = $${pIdx++}`;
      params.push(boolVal);
    }

    if (type && type !== 'all') {
      sql += ` AND type = $${pIdx++}`;
      params.push(type.toUpperCase());
    }

    sql += ' ORDER BY created_at DESC';

    const res = await query(sql, params);
    const all = res.rows || [];

    const unreadCount = all.filter(n => !n.is_read).length;
    const total = all.length;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const paginated = all.slice(offset, offset + parseInt(limit, 10));

    return {
      notifications: paginated,
      unread_count: unreadCount,
      total,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    };
  },

  /**
   * Fast query for unread notifications count (used for live bell badges)
   */
  getUnreadCount: async (userId) => {
    await notificationService.seedInitialNotificationsIfEmpty(userId);
    const res = await query(
      'SELECT count(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    const count = parseInt(res.rows[0]?.count || 0, 10);
    return { unread_count: count };
  },

  /**
   * Marks a specific notification as read
   */
  markAsRead: async (userId, notificationId) => {
    const res = await query(
      'UPDATE notifications SET is_read = true, read_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = $1 AND user_id = $2 RETURNING *',
      [notificationId, userId]
    );

    if (res.rows.length === 0) {
      const err = new Error('Notification not found or unauthorized');
      err.statusCode = 404;
      throw err;
    }
    try {
      const countRes = await query('SELECT count(*) FROM notifications WHERE user_id = $1 AND is_read = false', [userId]);
      const unreadCount = parseInt(countRes.rows[0]?.count || 0, 10);
      broadcastToUser(userId, 'notification:unread_count', { unread_count: unreadCount });
    } catch {}
    return res.rows[0];
  },

  /**
   * Marks all unread notifications for a user as read
   */
  markAllAsRead: async (userId) => {
    await query(
      'UPDATE notifications SET is_read = true, read_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    try {
      broadcastToUser(userId, 'notification:unread_count', { unread_count: 0 });
    } catch {}
    return { success: true, message: 'All notifications marked as read', unread_count: 0 };
  },

  /**
   * Deletes a notification
   */
  deleteNotification: async (userId, notificationId) => {
    const res = await query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id',
      [notificationId, userId]
    );
    if (res.rowCount === 0 && (!res.rows || res.rows.length === 0)) {
      const err = new Error('Notification not found');
      err.statusCode = 404;
      throw err;
    }
    return { success: true, message: 'Notification deleted successfully' };
  },

  /**
   * Retrieves notification preferences for a user
   */
  getPreferences: async (userId) => {
    const res = await query('SELECT * FROM notification_preferences WHERE user_id = $1', [userId]);
    if (res.rows.length > 0) {
      return res.rows[0];
    }

    // Insert default preferences if not yet existing
    const defaultRes = await query(
      `INSERT INTO notification_preferences (
        user_id, email_enabled, in_app_enabled, application_deadlines,
        interview_reminders, job_matches, roadmap_tasks, assessment_results, skill_milestones
      ) VALUES ($1, true, true, true, true, true, true, true, true) RETURNING *`,
      [userId]
    );
    return defaultRes.rows[0];
  },

  /**
   * Updates notification preferences for a user
   */
  updatePreferences: async (userId, data) => {
    const current = await notificationService.getPreferences(userId);

    const email_enabled = data.email_enabled !== undefined ? data.email_enabled : current.email_enabled;
    const in_app_enabled = data.in_app_enabled !== undefined ? data.in_app_enabled : current.in_app_enabled;
    const application_deadlines = data.application_deadlines !== undefined ? data.application_deadlines : current.application_deadlines;
    const interview_reminders = data.interview_reminders !== undefined ? data.interview_reminders : current.interview_reminders;
    const job_matches = data.job_matches !== undefined ? data.job_matches : current.job_matches;
    const roadmap_tasks = data.roadmap_tasks !== undefined ? data.roadmap_tasks : current.roadmap_tasks;
    const assessment_results = data.assessment_results !== undefined ? data.assessment_results : current.assessment_results;
    const skill_milestones = data.skill_milestones !== undefined ? data.skill_milestones : current.skill_milestones;

    const res = await query(
      `UPDATE notification_preferences
       SET email_enabled = $1, in_app_enabled = $2, application_deadlines = $3,
           interview_reminders = $4, job_matches = $5, roadmap_tasks = $6,
           assessment_results = $7, skill_milestones = $8, updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $9 RETURNING *`,
      [
        email_enabled, in_app_enabled, application_deadlines, interview_reminders,
        job_matches, roadmap_tasks, assessment_results, skill_milestones, userId
      ]
    );

    return res.rows[0];
  },

  /**
   * Creates a notification while respecting user preferences for channel and category.
   */
  createNotification: async (userId, {
    title,
    message,
    type = 'SYSTEM',
    delivery_channel = 'IN_APP',
    action_url = null,
    metadata = {},
  }) => {
    // 1. Check user notification preferences
    const prefs = await notificationService.getPreferences(userId);

    // Map category to preference flag
    const categoryMap = {
      APPLICATION_DEADLINE: prefs.application_deadlines,
      INTERVIEW_REMINDER: prefs.interview_reminders,
      JOB_MATCH: prefs.job_matches,
      ROADMAP_TASK: prefs.roadmap_tasks,
      ASSESSMENT_RESULT: prefs.assessment_results,
      SKILL_MILESTONE: prefs.skill_milestones,
    };

    if (categoryMap[type] === false) {
      logger.info('Notification suppressed by user category preference', { userId, type });
      return null;
    }

    let effectiveChannel = delivery_channel;
    if (!prefs.in_app_enabled && (effectiveChannel === 'IN_APP' || effectiveChannel === 'BOTH')) {
      effectiveChannel = prefs.email_enabled ? 'EMAIL' : 'NONE';
    }
    if (!prefs.email_enabled && (effectiveChannel === 'EMAIL' || effectiveChannel === 'BOTH')) {
      effectiveChannel = prefs.in_app_enabled ? 'IN_APP' : 'NONE';
    }

    if (effectiveChannel === 'NONE') {
      logger.info('Notification suppressed by user global channel preference', { userId });
      return null;
    }

    // 2. Persist in-app notification if channel includes IN_APP
    let created = null;
    if (effectiveChannel === 'IN_APP' || effectiveChannel === 'BOTH') {
      const res = await query(
        `INSERT INTO notifications (user_id, title, message, type, delivery_channel, action_url, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
        [userId, title, message, type, effectiveChannel, action_url, JSON.stringify(metadata)]
      );
      created = res.rows[0];

      // Real-time WebSocket push for instant badge & popup
      try {
        broadcastToUser(userId, 'notification:new', created);
        const countRes = await query('SELECT count(*) FROM notifications WHERE user_id = $1 AND is_read = false', [userId]);
        const unreadCount = parseInt(countRes.rows[0]?.count || 0, 10);
        broadcastToUser(userId, 'notification:unread_count', { unread_count: unreadCount });
      } catch (err) {
        logger.warn('Failed to broadcast real-time notification', { error: err.message });
      }
    }

    // 3. Dispatch simulated email if channel includes EMAIL
    if (effectiveChannel === 'EMAIL' || effectiveChannel === 'BOTH') {
      const userRes = await query('SELECT email FROM users WHERE id = $1', [userId]);
      const email = userRes.rows[0]?.email || 'student@careerpilot.ai';
      await notificationService.sendEmailNotification(email, { title, message, type });
    }

    return created;
  },

  /**
   * Email Dispatch Simulator
   */
  sendEmailNotification: async (recipientEmail, { title, message, type }) => {
    const firstName = recipientEmail.split('@')[0];
    const result = await sendEmail({
      to: recipientEmail,
      subject: `[CareerPilot AI] ${title}`,
      html: genericNotificationEmail({
        studentName: firstName,
        title,
        message,
        actionUrl: 'http://localhost:5173/notifications',
        actionLabel: 'View Notification',
      }),
      text: `${title}\n\n${message}\n\nVisit: http://localhost:5173/notifications`,
    });
    return {
      sent: result.sent,
      recipient: recipientEmail,
      subject: title,
      timestamp: new Date().toISOString(),
      resend_id: result.id,
    };
  },

  /**
   * Seeds realistic starter notifications across all 6 core categories for demo/onboarding
   */
  seedInitialNotificationsIfEmpty: async (userId) => {
    const check = await query('SELECT count(*) FROM notifications WHERE user_id = $1', [userId]);
    const count = parseInt(check.rows[0]?.count || 0, 10);
    if (count > 0) return;

    const starterNotifications = [
      {
        title: 'Upcoming Application Deadline',
        message: 'Application deadline for Senior Machine Learning Engineer at Google DeepMind is approaching in 3 days.',
        type: 'APPLICATION_DEADLINE',
        delivery_channel: 'BOTH',
        action_url: '/applications',
        metadata: { company: 'Google DeepMind', role: 'Senior Machine Learning Engineer', days_left: 3 },
      },
      {
        title: 'Interview Reminder: Technical Round',
        message: 'Your Technical Mock Interview for Machine Learning Engineer is scheduled for tomorrow at 2:00 PM.',
        type: 'INTERVIEW_REMINDER',
        delivery_channel: 'BOTH',
        action_url: '/interviews',
        metadata: { interview_type: 'Technical', scheduled_time: 'Tomorrow, 2:00 PM' },
      },
      {
        title: 'New High-Match Job Opportunity',
        message: 'A new role matching 98% of your profile was posted: Senior Machine Learning Engineer at OpenAI.',
        type: 'JOB_MATCH',
        delivery_channel: 'IN_APP',
        action_url: '/jobs',
        metadata: { match_score: 98, role: 'Senior Machine Learning Engineer', company: 'OpenAI' },
      },
      {
        title: 'Roadmap Milestone Task Ready',
        message: 'Phase 3: Deep Learning & PyTorch hands-on practice project is now ready for you to complete.',
        type: 'ROADMAP_TASK',
        delivery_channel: 'IN_APP',
        action_url: '/roadmap',
        metadata: { phase: 3, skill: 'PyTorch' },
      },
      {
        title: 'Skill Assessment Results Verified',
        message: 'Congratulations! You scored 88% on Machine Learning. Advanced proficiency credential awarded.',
        type: 'ASSESSMENT_RESULT',
        delivery_channel: 'BOTH',
        action_url: '/assessments',
        metadata: { skill: 'Machine Learning', score: 88, proficiency: 'Advanced' },
      },
      {
        title: 'Skill Milestone Unlocked: Python Advanced',
        message: 'You have verified advanced proficiency in Python through adaptive testing and portfolio code.',
        type: 'SKILL_MILESTONE',
        delivery_channel: 'IN_APP',
        action_url: '/skills',
        metadata: { skill: 'Python', level: 'Advanced' },
      },
    ];

    for (const item of starterNotifications) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, delivery_channel, action_url, metadata)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, item.title, item.message, item.type, item.delivery_channel, item.action_url, JSON.stringify(item.metadata)]
      );
    }
  },
};
