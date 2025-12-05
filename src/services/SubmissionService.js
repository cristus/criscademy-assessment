const STORAGE_KEY = 'assessment_submissions';

export const SubmissionService = {
    saveSubmission: (data) => {
        const submissions = SubmissionService.getSubmissions();
        const newSubmission = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            status: 'Pending Review',
            ...data
        };
        submissions.push(newSubmission);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
        return newSubmission;
    },

    getSubmissions: () => {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    getSubmissionById: (id) => {
        const submissions = SubmissionService.getSubmissions();
        return submissions.find(s => s.id === id);
    },

    updateSubmission: (id, updates) => {
        const submissions = SubmissionService.getSubmissions();
        const index = submissions.findIndex(s => s.id === id);
        if (index !== -1) {
            submissions[index] = { ...submissions[index], ...updates };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
            return submissions[index];
        }
        return null;
    }
};
