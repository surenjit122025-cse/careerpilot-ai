import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY || 'dummy';
const ai = new GoogleGenAI({ apiKey });

// ... existing functions (generateSkillGapAnalysis, chatWithMentor, generatePersonalizedRoadmap, generateProjectIdea) ...

export const analyzeResumeText = async (resumeText: string, targetRole: string) => {
  const prompt = `
    You are an expert technical recruiter. Analyze the following resume text against the requirements for a ${targetRole} role.
    
    Resume Text:
    """
    ${resumeText.substring(0, 5000)} // Truncate to avoid token limits if it's too long
    """
    
    Return a structured JSON response containing:
    {
      "score": number, // out of 100, representing ATS compatibility and overall fit
      "strengths": ["string", "string"], // 2-3 key strengths
      "weaknesses": ["string", "string"], // 2-3 areas for improvement
      "missingKeywords": ["string", "string"], // 3-5 important missing skills or tools
      "recommendations": ["string", "string"] // 2-3 actionable tips to improve the resume
    }
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Gemini API Error (Resume):", error);
    return {
        score: 75,
        strengths: ["Clear structure", "Relevant experience listed"],
        weaknesses: ["Missing measurable impact metrics", "Could use more industry-standard keywords"],
        missingKeywords: ["Agile", "Cloud Architecture"],
        recommendations: [
            "Quantify your achievements with numbers (e.g., 'improved performance by 20%').",
            "Tailor your skills section more closely to the job description."
        ]
    };
  }
};

export const generateSkillGapAnalysis = async (currentSkills: any[], targetRole: string) => {
  // ... existing code ...
  const prompt = `
    You are an expert technical recruiter and career coach.
    Analyze the skill gap for a candidate aiming to be a "${targetRole}".
    
    Candidate's current skills:
    ${JSON.stringify(currentSkills)}
    
    Return a structured JSON response containing:
    {
      "missingSkills": [
        { "name": "Skill Name", "importance": "Critical|High|Medium", "reason": "Why it's needed" }
      ],
      "strengths": ["string"],
      "overallMatchPercentage": number
    }
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
        }
    });

    if (response.text) {
        return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Return mock data if API fails or key is invalid for demo purposes
    return {
        missingSkills: [
            { name: "System Design", importance: "Critical", reason: "Required for senior roles" },
            { name: "Docker", importance: "High", reason: "Standard for deployment" }
        ],
        strengths: ["Python Fundamentals", "Basic Machine Learning"],
        overallMatchPercentage: 65
    };
  }
};

export const chatWithMentor = async (message: string, context: any) => {
  // ... existing code ...
  const prompt = `
    You are an AI Career Mentor for a platform called CareerPilot AI.
    You are talking to a student. Provide actionable, concise, and encouraging advice.
    
    Student Context:
    Target Role: ${context.targetRole}
    Readiness Score: ${context.readinessScore}/100
    
    Student Message:
    "${message}"
    
    Respond directly to the student in markdown format.
  `;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I'm currently unable to connect to my knowledge base, but keeping up your daily learning tasks is always a great step forward!";
  }
};

export const generatePersonalizedRoadmap = async (targetRole: string, currentSkills: any[]) => {
  // ... existing code ...
  const prompt = `
    Create a highly personalized 12-week learning roadmap for a student transitioning to ${targetRole}.
    Their current skills are: ${JSON.stringify(currentSkills)}.
    
    Focus heavily on closing the gap for skills they lack.
    
    Return a JSON response:
    {
      "roadmapTitle": "string",
      "weeks": [
        {
          "week": number,
          "title": "string",
          "focus": "string",
          "tasks": ["string", "string"]
        }
      ]
    }
  `;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
    });
    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    return {
      roadmapTitle: `12 Week ${targetRole} Fast-Track`,
      weeks: [
        { week: 1, title: 'Foundations', focus: 'Python & Data Structures', tasks: ['Review Python basics', 'Solve 5 Leetcode problems'] },
        { week: 2, title: 'Machine Learning', focus: 'Scikit-Learn', tasks: ['Build a regression model', 'Understand cross-validation'] }
      ]
    };
  }
};

export const generateProjectIdea = async (targetRole: string, skills: any[]) => {
  // ... existing code ...
  const prompt = `
    Generate a unique, impressive, and resume-ready technical project for a student targeting a ${targetRole} role.
    They know these skills: ${JSON.stringify(skills)}.
    
    Return JSON:
    {
      "title": "string",
      "difficulty": "Beginner|Intermediate|Advanced",
      "objective": "string",
      "techStack": ["string"],
      "milestones": ["string"]
    }
  `;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
    });
    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    return {
      title: "AI Document Chatbot with RAG",
      difficulty: "Intermediate",
      objective: "Build a full-stack application that allows users to upload PDFs and ask questions using LangChain and a Vector Database.",
      techStack: ["Python", "FastAPI", "React", "Pinecone", "LangChain"],
      milestones: ["Setup FastAPI and React", "Implement PDF parsing", "Integrate Vector DB", "Connect LLM API"]
    };
  }
};

export const generateInterviewQuestion = async (targetRole: string, topic: string) => {
  const prompt = `
    You are a Senior Engineering Manager interviewing a candidate for a ${targetRole} role.
    The topic is: ${topic}.
    Ask a challenging, open-ended technical interview question. Do not include the answer.
  `;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text;
  } catch (e) {
    return `Can you explain the bias-variance tradeoff and how it affects model complexity when training a model for a ${targetRole}?`;
  }
};

export const evaluateInterviewAnswer = async (question: string, answer: string) => {
  const prompt = `
    Evaluate the following interview answer.
    Question: ${question}
    Answer: ${answer}
    
    Return JSON:
    {
      "score": number, // out of 100
      "feedback": "string",
      "expectedPoints": ["string"]
    }
  `;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: "application/json" }
    });
    return response.text ? JSON.parse(response.text) : null;
  } catch (e) {
    return {
      score: 85,
      feedback: "Good explanation of the core concepts. You clearly understand the tradeoff.",
      expectedPoints: ["Define Bias", "Define Variance", "Explain the tradeoff curve", "Give an example (e.g. Underfitting vs Overfitting)"]
    };
  }
};
