import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getDashboardAnalytics = async (req: Request, res: Response): Promise<void> => {
  try {
    // 1. Total Students
    const totalStudents = await prisma.user.count({
      where: { role: 'STUDENT' }
    });

    // 2. Average Readiness
    const profiles = await prisma.studentProfile.findMany({
      select: { careerReadinessScore: true }
    });
    const avgReadiness = profiles.length > 0
      ? Math.round(profiles.reduce((sum, p) => sum + p.careerReadinessScore, 0) / profiles.length)
      : 0;

    // 3. Top Performers (Top 5 students)
    const topPerformers = await prisma.studentProfile.findMany({
      orderBy: { careerReadinessScore: 'desc' },
      take: 5,
      include: {
        user: true,
        targetRole: true
      }
    });

    const formattedTopPerformers = topPerformers.map(p => ({
      name: p.user.name,
      role: p.targetRole?.title || 'Unassigned',
      score: p.careerReadinessScore
    }));

    // 4. Skill Heatmap & Top Skill
    const allUserSkills = await prisma.userSkill.findMany({
      include: { skill: true }
    });

    const skillCounts: Record<string, number> = {};
    const skillHeatmapMap: Record<string, number[]> = {};

    allUserSkills.forEach(us => {
      const skillName = us.skill.name;
      
      // Top skill count
      if (!skillCounts[skillName]) skillCounts[skillName] = 0;
      skillCounts[skillName]++;

      // Heatmap bucket logic
      if (!skillHeatmapMap[skillName]) {
        skillHeatmapMap[skillName] = [0, 0, 0, 0, 0];
      }
      
      const p = us.proficiency;
      if (p <= 20) skillHeatmapMap[skillName][0]++;
      else if (p <= 40) skillHeatmapMap[skillName][1]++;
      else if (p <= 60) skillHeatmapMap[skillName][2]++;
      else if (p <= 80) skillHeatmapMap[skillName][3]++;
      else skillHeatmapMap[skillName][4]++;
    });

    let topSkill = 'N/A';
    let maxCount = 0;
    for (const [skill, count] of Object.entries(skillCounts)) {
      if (count > maxCount) {
        maxCount = count;
        topSkill = skill;
      }
    }

    const skillHeatmap = Object.entries(skillHeatmapMap).map(([skill, counts]) => ({
      skill,
      counts
    }));

    res.json({
      totalStudents,
      avgReadiness,
      topSkill,
      topPerformers: formattedTopPerformers,
      skillHeatmap
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
