import { profileService } from './profileService';
import { resumeService } from './resumeService';
import { applicationService } from './applicationService';
import { analyticsService } from './analyticsService';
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
    logo: '/logos/stripe.svg',
    location: 'Bengaluru, India',
    type: 'Full-time',
    workStyle: 'Hybrid',
    salary: '₹22L - ₹32L / yr',
    matchScore: 92,
    skills: ['React', 'Node.js', 'PostgreSQL', 'TypeScript'],
    postedDaysAgo: 2,
  },
  {
    id: 'job-2',
    title: 'Frontend Software Engineer',
    company: 'Razorpay',
    logo: '/logos/razorpay.svg',
    location: 'Bengaluru, India',
    type: 'Full-time',
    workStyle: 'Hybrid',
    salary: '₹20L - ₹28L / yr',
    matchScore: 88,
    skills: ['React', 'TypeScript', 'Tailwind CSS'],
    postedDaysAgo: 3,
  },
  {
    id: 'job-3',
    title: 'Backend Systems Developer',
    company: 'Postman',
    logo: '/logos/postman.svg',
    location: 'Remote, India',
    type: 'Full-time',
    workStyle: 'Remote',
    salary: '₹24L - ₹34L / yr',
    matchScore: 84,
    skills: ['Node.js', 'Docker', 'PostgreSQL', 'AWS'],
    postedDaysAgo: 5,
  },
  {
    id: 'job-4',
    title: 'AI Platform Engineer Intern',
    company: 'Google DeepMind',
    logo: '/logos/google-deepmind.svg',
    location: 'Bengaluru, India',
    type: 'Internship',
    workStyle: 'On-site',
    salary: '₹80,000 - ₹1,10,000 / mo',
    matchScore: 79,
    skills: ['Python', 'FastAPI', 'PyTorch', 'Docker'],
    postedDaysAgo: 1,
  },
];

export const dashboardService = {
  // Fetch unified dashboard data
  getDashboardData: async () => {
    // 1. Fetch live student profile, resumes, applications, analytics, and recommended jobs in parallel
    const [profile, careerRoles, resumesRes, appsRes, analyticsRes, jobsRes] = await Promise.all([
      profileService.getProfile(),
      profileService.getCareerRoles().catch(() => []),
      resumeService.getResumes().catch(() => []),
      applicationService.getApplications().catch(() => null),
      analyticsService.getStudentAnalytics(false).catch(() => null),
      apiClient.get('/jobs/recommended?limit=4').catch(() => null),
    ]);

    // 2. Determine target career
    const targetTitle =
      profile?.target_career ||
      (profile?.preferred_roles && profile.preferred_roles[0]) ||
      analyticsRes?.summary?.target_role ||
      'Full Stack Developer';
    let targetRoleDetails = null;

    if (careerRoles.length > 0) {
      const matched =
        careerRoles.find(
          (r) =>
            r.title.toLowerCase() === targetTitle.toLowerCase() ||
            r.slug.toLowerCase().includes(targetTitle.toLowerCase())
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

    // 3. Calculate real skill gap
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

    const skillMatchPercentage =
      requiredSkills.length > 0
        ? Math.round((acquiredSkills.length / requiredSkills.length) * 100)
        : Math.min(100, studentSkills.length * 15);

    // 4. Compute real resume, interview, projects, and application metrics
    const resumeList = Array.isArray(resumesRes) ? resumesRes : resumesRes?.resumes || [];
    const latestResumeScore =
      resumeList.length > 0
        ? Math.round(resumeList[0]?.overall_score ?? resumeList[0]?.ats_score ?? 0)
        : 0;

    const appStats = appsRes?.statistics || {};
    const activeApplicationsCount = appStats.applications ?? 0;
    const interviewsCount = appStats.interviews ?? 0;

    const summary = analyticsRes?.summary || {};
    const interviewScore = Math.round(summary.average_interview_score ?? summary.interview_score ?? 0);
    const interviewSessionCount = analyticsRes?.actual_records_count?.interviews ?? 0;
    const projectsCompleted = summary.projects_completed ?? analyticsRes?.actual_records_count?.projects ?? 0;
    const projectsScore =
      summary.projects_score !== undefined
        ? Math.round(summary.projects_score)
        : projectsCompleted > 0
        ? Math.min(100, projectsCompleted * 35)
        : 0;

    const readinessScore =
      profile?.career_readiness_score && profile.career_readiness_score > 0
        ? Math.round(profile.career_readiness_score)
        : summary.current_readiness_score
        ? Math.round(summary.current_readiness_score)
        : Math.min(95, Math.max(25, Math.round(skillMatchPercentage * 0.5 + latestResumeScore * 0.25)));

    // 5. Map live recommended jobs (fallback to DEMO_JOBS only if none returned)
    const liveJobs = jobsRes?.data?.data?.jobs || jobsRes?.data?.data || [];
    const mappedRecommendedJobs =
      Array.isArray(liveJobs) && liveJobs.length > 0
        ? liveJobs.slice(0, 4).map((j) => {
            const minSal = j.salary_min ? `₹${Math.round(j.salary_min / 100000)}L` : null;
            const maxSal = j.salary_max ? `₹${Math.round(j.salary_max / 100000)}L` : null;
            const salaryText =
              minSal && maxSal ? `${minSal} – ${maxSal} / yr` : j.salary_range || 'Competitive';
            const matchScore = Math.round(j.match_score ?? j.match?.match_score ?? 80);
            const rawSkills = (j.required_skills || j.skills || [])
              .slice(0, 6)
              .map((s) => (typeof s === 'string' ? s : s.skill_name || s.name))
              .filter(Boolean);
            const appliedSet = new Set(
              (appsRes?.applications || [])
                .filter((a) => a.job_id && a.status !== 'SAVED')
                .map((a) => a.job_id)
            );
            const savedSet = new Set(
              (appsRes?.applications || [])
                .filter((a) => a.job_id && a.status === 'SAVED')
                .map((a) => a.job_id)
            );
            return {
              id: j.id,
              title: j.title,
              company: j.company_name,
              company_name: j.company_name,
              logo: j.logo_url || null,
              logo_url: j.logo_url || null,
              location: j.location || 'India',
              type: j.employment_type || 'Full-time',
              workStyle: j.work_mode || 'Hybrid',
              work_mode: j.work_mode || 'Hybrid',
              salary: salaryText,
              matchScore,
              isApplied: appliedSet.has(j.id),
              isSaved: savedSet.has(j.id),
              match: j.match || {
                match_score: matchScore,
                matching_skills: rawSkills
                  .filter((sk) => studentSkillNames.has(sk.toLowerCase()))
                  .map((sk) => ({ skill_name: sk })),
                missing_skills: rawSkills
                  .filter((sk) => !studentSkillNames.has(sk.toLowerCase()))
                  .map((sk) => ({ skill_name: sk })),
              },
              skills: rawSkills.slice(0, 4),
            };
          })
        : DEMO_JOBS;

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
        resumeScore: latestResumeScore,
        resumeCount: resumeList.length,
        skillMatch: skillMatchPercentage,
        interviewScore,
        interviewCount: interviewSessionCount,
        activeApplications: activeApplicationsCount,
        interviewsCount,
        projectsScore,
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
      recommendedJobs: mappedRecommendedJobs,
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
