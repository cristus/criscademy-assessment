import { supabase } from '../lib/supabaseClient';

export const SubmissionService = {
    saveSubmission: async (data) => {
        const submissionData = {
            // Let Supabase handle ID and Timestamp if configured, or send them.
            // Usually better to let DB handle defaults, but for consistency:
            status: 'Pending Review',
            ...data
            // Note: Arrays/Objects like 'scores' and 'answers' need to be stored as JSONB in Supabase
            // or separate tables. For simplicity, assuming the table has a 'data' jsonb column
            // OR we flattened the schema.
            // Let's assume a 'data' JSONB column for complex objects to minimize schema changes.
        };

        // Simplified approach: Insert explicit columns if possible, but for rapid migration:
        // We will assume the table has: id, email, status, created_at, answers (jsonb), scores (jsonb), coding_response (text), motivation_response (text)

        const payload = {
            email: data.email,
            status: 'Pending Review',
            scores: data.scores,
            answers: data.answers,
            coding_response: data.codingResponse,
            motivation_response: data.motivationResponse
            // created_at is handled automatically by Postgres default
            // timestamp: new Date().toISOString() // REMOVED: column doesn't exist
        };

        const { data: result, error } = await supabase
            .from('submissions')
            .insert([payload])
            .select();

        if (error) {
            console.error('Error saving submission:', error);
            throw error;
        }
        return result[0];
    },

    getSubmissions: async () => {
        const { data, error } = await supabase
            .from('submissions')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching submissions:', error);
            return [];
        }

        // Map back to app structure if needed (camelCase)
        return data.map(sub => ({
            id: sub.id,
            email: sub.email,
            email: sub.email,
            status: sub.status || 'Pending Review',
            timestamp: sub.created_at, // Use created_at from DB
            scores: sub.scores,
            answers: sub.answers,
            codingResponse: sub.coding_response,
            motivationResponse: sub.motivation_response
        }));
    },

    getSubmissionById: async (id) => {
        const { data, error } = await supabase
            .from('submissions')
            .select('*')
            .eq('id', id)
            .single();

        if (error) return null;

        return {
            id: data.id,
            email: data.email,
            email: data.email,
            status: data.status,
            timestamp: data.created_at, // Use created_at
            scores: data.scores,
            answers: data.answers,
            codingResponse: data.coding_response,
            motivationResponse: data.motivation_response
        };
    },

    updateSubmission: async (id, updates) => {
        const { data, error } = await supabase
            .from('submissions')
            .update(updates)
            .eq('id', id)
            .select();

        if (error) {
            console.error('Error updating submission:', error);
            return null;
        }

        const sub = data[0];
        return {
            id: sub.id,
            email: sub.email,
            email: sub.email,
            status: sub.status,
            timestamp: sub.created_at, // Use created_at
            scores: sub.scores,
            answers: sub.answers,
            codingResponse: sub.coding_response,
            motivationResponse: sub.motivation_response
        };
    }
};
