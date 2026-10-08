export const fetchGithubStats = async (username: string) => {
    // In a real application, you would use axios to fetch from https://api.github.com/users/${username}
    // and analyze their repos. For this demo, we mock it.
    
    return {
        username,
        totalCommits: 432,
        repositories: 14,
        pullRequests: 28,
        issues: 12,
        topLanguages: ["Python", "TypeScript", "JavaScript"],
        recentActivityScore: 85,
        analysis: "Your GitHub activity shows a strong consistency in Python and TypeScript. You have a healthy open-source contribution rate. To improve for an AI/ML role, try creating more repositories utilizing frameworks like PyTorch or TensorFlow."
    };
};
