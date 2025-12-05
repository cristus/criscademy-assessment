import { programmingQuiz, aiToolsQuiz, deploymentQuiz } from '../data/questions';

const STORAGE_KEYS = {
    PROGRAMMING: 'content_quiz_programming',
    AI_TOOLS: 'content_quiz_ai_tools',
    DEPLOYMENT: 'content_quiz_deployment',
    CODING: 'content_coding_challenge',
    MOTIVATION: 'content_motivation_prompt',
    PATHWAY_CONFIG: 'content_pathway_config'
};

const DEFAULTS = {
    coding: {
        title: "Coding Challenge: Student Grade Calculator",
        instructions: `**Time Limit:** 60 minutes
**Goal:** Create a program that calculates and displays student grades based on their scores.

### Requirements:
1. **Input Collection:**
   - Ask for student's name
   - Ask for scores in 5 subjects (Math, Science, English, History, Art)
   - Each score should be between 0-100

2. **Calculations:**
   - Calculate average score
   - Determine letter grade (A: 90-100, B: 80-89, C: 70-79, D: 60-69, F: <60)

3. **Output Display:**
   - Student Name
   - Individual Scores
   - Average Score (2 decimal places)
   - Letter Grade
   - Pass/Fail Status (Pass >= 60)`,
        initialCode: `// Write your solution here...
// Include comments explaining your logic.
// You can use JavaScript, Python, Java, or C#.`
    },
    motivation: "Why do you want to join this program? (400-600 words)",
    pathwayConfig: {
        c: {
            name: 'Already Advanced',
            description: 'Direct employment opportunities.',
            thresholds: { programming: 85, aiTools: 80, deployment: 80 }
        },
        b: {
            name: 'Ready for Program',
            description: 'Ready to join the AI-Powered Developer Launchpad.',
            thresholds: { programming: 60, aiTools: 50, deployment: 50 }
        },
        a: {
            name: 'Needs Foundational Training',
            description: 'Start with foundational course.'
        }
    }
};

export const ContentService = {
    getQuiz: (type) => {
        const key = STORAGE_KEYS[type.toUpperCase()];
        const stored = localStorage.getItem(key);
        if (stored) return JSON.parse(stored);

        // Fallback to defaults
        switch (type) {
            case 'programming': return programmingQuiz;
            case 'aiTools': return aiToolsQuiz;
            case 'deployment': return deploymentQuiz;
            default: return [];
        }
    },

    saveQuiz: (type, data) => {
        const key = STORAGE_KEYS[type.toUpperCase()];
        localStorage.setItem(key, JSON.stringify(data));
    },

    getCodingChallenge: () => {
        const stored = localStorage.getItem(STORAGE_KEYS.CODING);
        return stored ? JSON.parse(stored) : DEFAULTS.coding;
    },

    saveCodingChallenge: (data) => {
        localStorage.setItem(STORAGE_KEYS.CODING, JSON.stringify(data));
    },

    getMotivationPrompt: () => {
        const stored = localStorage.getItem(STORAGE_KEYS.MOTIVATION);
        return stored || DEFAULTS.motivation;
    },

    saveMotivationPrompt: (prompt) => {
        localStorage.setItem(STORAGE_KEYS.MOTIVATION, prompt);
    },

    getPathwayConfig: () => {
        const stored = localStorage.getItem(STORAGE_KEYS.PATHWAY_CONFIG);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                // Validate structure
                if (parsed && parsed.c && parsed.b && parsed.a) {
                    return parsed;
                }
            } catch (e) {
                console.error("Failed to parse pathway config", e);
            }
        }

        return DEFAULTS.pathwayConfig;
    },

    savePathwayConfig: (config) => {
        localStorage.setItem(STORAGE_KEYS.PATHWAY_CONFIG, JSON.stringify(config));
    },

    // Helper to reset specific content type to default
    resetContent: (type) => {
        const key = STORAGE_KEYS[type.toUpperCase()];
        localStorage.removeItem(key);
    }
};
