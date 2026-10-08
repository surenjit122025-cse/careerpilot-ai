import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getCareerTwin = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.userId; // Assuming auth middleware sets this
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const profile = await prisma.studentProfile.findUnique({
      where: { userId },
      include: {
        targetRole: true,
      }
    });

    const skills = await prisma.userSkill.findMany({
      where: { userId },
      include: { skill: true }
    });

    const projects = await prisma.project.findMany({ where: { userId } });
    const resumes = await prisma.resume.findMany({ where: { userId }, orderBy: { uploadedAt: 'desc' }, take: 1 });
    const interviews = await prisma.interviewHistory.findMany({ where: { userId } });

    // Mock calculations for metrics (In a real app, this would be computed by analyzing the data)
    const skillScore = skills.length > 0 ? skills.reduce((acc, s) => acc + s.proficiency, 0) / skills.length : 10;
    const projectScore = projects.length * 15 > 100 ? 100 : Math.max(10, projects.length * 15);
    const resumeScore = resumes.length > 0 ? (resumes[0].atsScore || 50) : 10;
    const githubScore = profile?.githubUsername ? 80 : 10;
    const interviewScore = interviews.length > 0 ? interviews.reduce((acc, i) => acc + i.score, 0) / interviews.length : 10;
    const communicationScore = 75; // Default for now, ideally derived from interviews

    const careerReadinessScore = Math.round(
      (skillScore * 0.25) +
      (projectScore * 0.20) +
      (resumeScore * 0.15) +
      (githubScore * 0.10) +
      (interviewScore * 0.20) +
      (communicationScore * 0.10)
    );

    // Update the profile score in DB
    if (profile) {
      await prisma.studentProfile.update({
        where: { id: profile.id },
        data: { careerReadinessScore }
      });
    }

    res.json({
      twin: {
        profile,
        metrics: {
          skills: Math.round(skillScore),
          projects: Math.round(projectScore),
          resume: Math.round(resumeScore),
          github: Math.round(githubScore),
          interview: Math.round(interviewScore),
          communication: Math.round(communicationScore),
        },
        readiness: careerReadinessScore,
        skillsData: skills.map(s => ({ name: s.skill.name, proficiency: s.proficiency, category: s.skill.category })),
        targetRole: profile?.targetRole?.title || 'Not Selected'
      }
    });
  } catch (error) {
    console.error('Error fetching career twin:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
