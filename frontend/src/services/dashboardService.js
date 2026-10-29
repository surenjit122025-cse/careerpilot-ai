import { profileService } from './profileService';
import { apiClient } from './api';

const DEFAULT_TASKS = [
  { id: 'task-1', title: 'Complete React & TypeScript state assessment', dueTime: 'Today, 5:00 PM', priority: 'High', completed: false, category: 'Skills' },
  { id: 'task-2', title: 'Update resume bullets with quantified impact metrics', dueTime: 'Today, 8:30 PM', priority: 'Medium', completed: false, category: 'Resume' },
  { id: 'task-3', title: 'Practice 15-minute AI mock interview on System Design', dueTime: 'Tomorrow, 10:00 AM', priority: 'High', completed: false, category: 'Interview' },
  { id: 'task-4', title: 'Review Docker multi-stage container optimization guide', dueTime: 'Tomorrow, 2:00 PM', priority: 'Low', completed: true, category: 'Roadmap' },
];

const DEFAULT_ACTIVITIES = [
  { id: 'act-1', type: 'skill', title: 'Proficiency updated', description: 'Upgraded Python to Advanced proficiency', time: '2 hours ago', icon: 'Award' },
  { id: 'act-2', type: 'profile', title: 'Career profile updated', description: 'Target role set to Full Stack Developer', time: '5 hours ago', icon: 'User' },
  { id: 'act-3', type: 'onboarding', title: 'Onboarding completed', description: 'Completed 5-step career diagnostic setup', time: '1 day ago', icon: 'CheckCircle2' },
  { id: 'act-4', type: 'assessment', title: 'Assessment completed', description: 'Scored 85% on JavaScript Algorithms benchmark (Demo)', time: '2 days ago', icon: 'Bot' },
];

const DEMO_JOBS = [
  {
    id: 'job-1',
    title: 'Junior Full Stack Engineer',
    company: 'Stripe',
    logo: '💳',
    location: 'San Francisco, CA',
    type: 'Full-time',
    workStyle: 'Hybrid',
    salary: '$115,000 - $140,000',
    matchScore: 92,
    skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
    postedDaysAgo: 2,
  },
  {
    id: 'job-2',
    title: 'Frontend Software Engineer',
    company: 'Linear',
    logo: '⚡',
    location: 'Remote',
    type: 'Full-time',
    workStyle: 'Remote',
    salary: '$120,000 - $145,000',
    matchScore: 88,
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    postedDaysAgo: 3,
  },
  {
    id: 'job-3',
    title: 'Backend Systems Developer',
    company: 'Cloudflare',
    logo: '🌐',
    location: 'Austin, TX',
    type: 'Full-time',
    workStyle: 'Hybrid',
    salary: '$110,000 - $135,000',
    matchScore: 84,
    skills: ['Go', 'Docker', 'PostgreSQL', 'Linux'],
    postedDaysAgo: 5,
  },
  {
    id: 'job-4',
    title: 'AI Platform Engineer Intern',
    company: 'Anthropic',
    logo: '🤖',
    location: 'San Francisco, CA',
    type: 'Internship',
    workStyle: 'On-site',
    salary: '$55 - $70 / hr',
    matchScore: 79,
    skills: ['Python', 'FastAPI', 'PyTorch', 'Docker'],
    postedDaysAgo: 1,
  },
];

export const dashboardService = {
  // Fetch unified dashboard data
  getDashboardData: async () => {
    // 1. Fetch live student profile & skills
    const profile = await profileService.getProfile();

    // 2. Fetch career roles list
    const careerRoles = await profileService.getCareerRoles().catch(() => []);

    // 3. Determine target career
    const targetTitle = (profile?.preferred_roles && profile.preferred_roles[0]) || 'Full Stack Developer';
    let targetRoleDetails = null;

    if (careerRoles.length > 0) {
      const matched = careerRoles.find(
        (r) => r.title.toLowerCase() === targetTitle.toLowerCase() || r.slug.toLowerCase().includes(targetTitle.toLowerCase())
      ) || careerRoles[0];

      if (matched) {
        try {
          const res = await apiClient.get(`/careers/${matched.id}`);
          targetRoleDetails = res.data?.data;
        } catch {
          targetRoleDetails = matched;
        }
      }
    }

    // 4. Calculate real skill gap
    const studentSkills = profile?.skills || [];
    const studentSkillNames = new Set(studentSkills.map((s) => s.name.toLowerCase()));

    const requiredSkills = targetRoleDetails?.skills || [];
    const acquiredSkills = [];
    const missingSkills = [];

    requiredSkills.forEach((reqSkill) => {
      if (studentSkillNames.has(reqSkill.name.toLowerCase())) {
        acquiredSkills.push(reqSkill);
      } else {
        missingSkills.push(reqSkill);
      }
    });

    const skillMatchPercentage = requiredSkills.length > 0
      ? Math.round((acquiredSkills.length / requiredSkills.length) * 100)
      : Math.min(100, studentSkills.length * 15);

    // 5. Compute career readiness
    const readinessScore = profile?.career_readiness_score && profile.career_readiness_score > 0
      ? Math.round(profile.career_readiness_score)
      : Math.min(95, Math.max(45, Math.round(skillMatchPercentage * 0.5 + 40)));

    // 6. Retrieve persisted tasks or defaults
    let tasks = DEFAULT_TASKS;
    try {
      const storedTasks = localStorage.getItem('careerpilot_tasks');
      if (storedTasks) tasks = JSON.parse(storedTasks);
    } catch {}

    // 7. Retrieve persisted activities or defaults
    let activities = DEFAULT_ACTIVITIES;
    try {
      const storedActivities = localStorage.getItem('careerpilot_activities');
      if (storedActivities) activities = JSON.parse(storedActivities);
    } catch {}

    return {
      profile,
      targetRole: targetRoleDetails || {
        title: targetTitle,
        domain: 'Software Engineering',
        salary_min: 85000,
        salary_max: 145000,
        skills: [],
      },
      stats: {
        careerReadiness: readinessScore,
        resumeScore: 84, // Demo benchmark for Phase 5
        skillMatch: skillMatchPercentage,
        interviewScore: 88, // Demo benchmark for Phase 7
        activeApplications: 4, // Demo benchmark for Phase 6
        targetCareer: targetTitle,
      },
      skillsAnalysis: {
        totalRequired: requiredSkills.length,
        acquired: acquiredSkills,
        missing: missingSkills,
        studentSkills,
      },
      tasks,
      activities,
      recommendedJobs: DEMO_JOBS,
    };
  },

  // Task actions (persisted to localStorage)
  saveTasks: (tasks) => {
    try {
      localStorage.setItem('careerpilot_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.warn('Failed to persist tasks', e);
    }
  },

  // Save activity
  logActivity: (activity) => {
    try {
      const stored = localStorage.getItem('careerpilot_activities');
      const list = stored ? JSON.parse(stored) : DEFAULT_ACTIVITIES;
      const updated = [activity, ...list].slice(0, 20);
      localStorage.setItem('careerpilot_activities', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to persist activity', e);
    }
  },
};
