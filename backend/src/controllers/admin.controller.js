import { adminService } from '../services/adminService.js';
import { sendSuccess } from '../utils/response.js';

/**
 * CareerPilot AI - Phase 18 Admin Controller
 */

export const getDashboardMetrics = async (req, res, next) => {
  try {
    const data = await adminService.getDashboardMetrics();
    return sendSuccess(res, 'Admin dashboard metrics retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Users ---
export const getUsers = async (req, res, next) => {
  try {
    const data = await adminService.getUsers(req.query);
    return sendSuccess(res, 'Users retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const getUserById = async (req, res, next) => {
  try {
    const data = await adminService.getUserById(req.params.id);
    return sendSuccess(res, 'User profile retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const data = await adminService.updateUser(req.params.id, req.body);
    return sendSuccess(res, 'User updated successfully', data);
  } catch (err) {
    next(err);
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const data = await adminService.deleteUser(req.params.id);
    return sendSuccess(res, 'User deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Recruiters ---
export const getRecruiters = async (req, res, next) => {
  try {
    const data = await adminService.getRecruiters(req.query);
    return sendSuccess(res, 'Recruiters retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const verifyRecruiter = async (req, res, next) => {
  try {
    const data = await adminService.verifyRecruiter(req.params.id, req.body);
    return sendSuccess(res, 'Recruiter verification updated', data);
  } catch (err) {
    next(err);
  }
};

// --- Companies ---
export const getCompanies = async (req, res, next) => {
  try {
    const data = await adminService.getCompanies(req.query);
    return sendSuccess(res, 'Companies retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const createCompany = async (req, res, next) => {
  try {
    const data = await adminService.createCompany(req.body);
    return sendSuccess(res, 'Company created successfully', data, 201);
  } catch (err) {
    next(err);
  }
};

export const updateCompany = async (req, res, next) => {
  try {
    const data = await adminService.updateCompany(req.params.id, req.body);
    return sendSuccess(res, 'Company updated successfully', data);
  } catch (err) {
    next(err);
  }
};

export const deleteCompany = async (req, res, next) => {
  try {
    const data = await adminService.deleteCompany(req.params.id);
    return sendSuccess(res, 'Company deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Jobs ---
export const getJobs = async (req, res, next) => {
  try {
    const data = await adminService.getJobs(req.query);
    return sendSuccess(res, 'Jobs retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const updateJobStatus = async (req, res, next) => {
  try {
    const data = await adminService.updateJobStatus(req.params.id, req.body);
    return sendSuccess(res, 'Job status updated successfully', data);
  } catch (err) {
    next(err);
  }
};

export const deleteJob = async (req, res, next) => {
  try {
    const data = await adminService.deleteJob(req.params.id);
    return sendSuccess(res, 'Job requisition deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Skills Taxonomy ---
export const getSkills = async (req, res, next) => {
  try {
    const data = await adminService.getSkills(req.query);
    return sendSuccess(res, 'Skills retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const createSkill = async (req, res, next) => {
  try {
    const data = await adminService.createSkill(req.body);
    return sendSuccess(res, 'Skill created successfully', data, 201);
  } catch (err) {
    next(err);
  }
};

export const updateSkill = async (req, res, next) => {
  try {
    const data = await adminService.updateSkill(req.params.id, req.body);
    return sendSuccess(res, 'Skill updated successfully', data);
  } catch (err) {
    next(err);
  }
};

export const deleteSkill = async (req, res, next) => {
  try {
    const data = await adminService.deleteSkill(req.params.id);
    return sendSuccess(res, 'Skill deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Career Roles Taxonomy ---
export const getCareerRoles = async (req, res, next) => {
  try {
    const data = await adminService.getCareerRoles(req.query);
    return sendSuccess(res, 'Career roles retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const createCareerRole = async (req, res, next) => {
  try {
    const data = await adminService.createCareerRole(req.body);
    return sendSuccess(res, 'Career role created successfully', data, 201);
  } catch (err) {
    next(err);
  }
};

export const updateCareerRole = async (req, res, next) => {
  try {
    const data = await adminService.updateCareerRole(req.params.id, req.body);
    return sendSuccess(res, 'Career role updated successfully', data);
  } catch (err) {
    next(err);
  }
};

export const deleteCareerRole = async (req, res, next) => {
  try {
    const data = await adminService.deleteCareerRole(req.params.id);
    return sendSuccess(res, 'Career role deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Assessments ---
export const getAssessments = async (req, res, next) => {
  try {
    const data = await adminService.getAssessments(req.query);
    return sendSuccess(res, 'Assessments retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const invalidateAssessment = async (req, res, next) => {
  try {
    const data = await adminService.invalidateAssessment(req.params.id);
    return sendSuccess(res, 'Assessment invalidated successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Projects ---
export const getProjects = async (req, res, next) => {
  try {
    const data = await adminService.getProjects(req.query);
    return sendSuccess(res, 'Projects retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const createProjectTemplate = async (req, res, next) => {
  try {
    const data = await adminService.createProjectTemplate(req.body);
    return sendSuccess(res, 'Project blueprint created successfully', data, 201);
  } catch (err) {
    next(err);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const data = await adminService.deleteProject(req.params.id);
    return sendSuccess(res, 'Project deleted successfully', data);
  } catch (err) {
    next(err);
  }
};

// --- Content Moderation ---
export const getModerationQueue = async (req, res, next) => {
  try {
    const data = await adminService.getModerationQueue(req.query);
    return sendSuccess(res, 'Content moderation queue retrieved successfully', data);
  } catch (err) {
    next(err);
  }
};

export const createModerationReport = async (req, res, next) => {
  try {
    const data = await adminService.createModerationReport({
      ...req.body,
      reported_by: req.user?.id || null,
    });
    return sendSuccess(res, 'Moderation report submitted successfully', data, 201);
  } catch (err) {
    next(err);
  }
};

export const resolveModerationItem = async (req, res, next) => {
  try {
    const data = await adminService.resolveModerationItem(req.params.id, {
      ...req.body,
      adminId: req.user?.id,
    });
    return sendSuccess(res, 'Moderation decision recorded successfully', data);
  } catch (err) {
    next(err);
  }
};
