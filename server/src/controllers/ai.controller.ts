import { Request, Response } from 'express';
import { generateSkillGapAnalysis, chatWithMentor, generatePersonalizedRoadmap, generateProjectIdea, generateInterviewQuestion, evaluateInterviewAnswer, analyzeResumeText } from '../services/ai.service';
import prisma from '../lib/prisma';
import pdfParse from 'pdf-parse';

// ... existing endpoints

export const getSkillGap = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = (req as any).user?.userId;
    const profile = await prisma.studentProfile.findUnique({
        where: { userId },
        include: { targetRole: true }
    });

    const userSkills = await prisma.userSkill.findMany({
      where: { userId },
      include: { skill: true }
    });

    const currentSkills = userSkills.map(s => ({ name: s.skill.name, proficiency: s.proficiency }));
    const targetRole = profile?.targetRole?.title || 'AI/ML Engineer';
    const analysis = await generateSkillGapAnalysis(currentSkills, targetRole);

    res.json(analysis);
  } catch (error) {
    console.error('Skill gap error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const mentorChat = async (req: Request, res: Response): Promise<void> => {
  try {
    const { message } = req.body;
    const context = { targetRole: 'Data Scientist', readinessScore: 82 };
    const reply = await chatWithMentor(message, context);
    res.json({ reply });
  } catch (error) {
    console.error('Mentor chat error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

export const generateRoadmap = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.userId;
        const profile = await prisma.studentProfile.findUnique({
            where: { userId },
            include: { targetRole: true }
        });
        const userSkills = await prisma.userSkill.findMany({ where: { userId }, include: { skill: true } });
        
        const targetRole = profile?.targetRole?.title || 'Software Engineer';
        const skills = userSkills.map(s => ({ name: s.skill.name })); 
        
        const roadmap = await generatePersonalizedRoadmap(targetRole, skills);
        res.json(roadmap);
    } catch (error) {
        console.error('Roadmap error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const generateProject = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.userId;
        const profile = await prisma.studentProfile.findUnique({
            where: { userId },
            include: { targetRole: true }
        });
        const userSkills = await prisma.userSkill.findMany({ where: { userId }, include: { skill: true } });
        
        const targetRole = profile?.targetRole?.title || 'Software Engineer';
        const skills = userSkills.map(s => ({ name: s.skill.name })); 
        
        const project = await generateProjectIdea(targetRole, skills);
        res.json(project);
    } catch (error) {
        console.error('Project error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const analyzeResume = async (req: Request, res: Response): Promise<void> => {
    try {
        const file = req.file;
        if (!file) {
            res.status(400).json({ error: 'No resume file uploaded' });
            return;
        }

        let resumeText = '';
        if (file.mimetype === 'application/pdf') {
            const data = await pdfParse(file.buffer);
            resumeText = data.text;
        } else {
            // Very naive fallback for word docs if not pdf
            resumeText = file.buffer.toString('utf-8');
        }

        const userId = (req as any).user?.userId;
        const profile = await prisma.studentProfile.findUnique({
            where: { userId },
            include: { targetRole: true }
        });
        const targetRole = profile?.targetRole?.title || 'Software Engineer';

        const result = await analyzeResumeText(resumeText, targetRole);
        res.json(result);
    } catch (error) {
        console.error('Resume error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const startInterview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { targetRole, topic } = req.body;
        const question = await generateInterviewQuestion(targetRole || 'Software Engineer', topic || 'Algorithms');
        res.json({ question });
    } catch (error) {
        console.error('Interview start error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

export const evaluateInterview = async (req: Request, res: Response): Promise<void> => {
    try {
        const { question, answer } = req.body;
        const evaluation = await evaluateInterviewAnswer(question, answer);
        res.json(evaluation);
    } catch (error) {
        console.error('Interview evaluate error:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
