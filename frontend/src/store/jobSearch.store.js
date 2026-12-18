import { create } from 'zustand';
import axios from '../utils/axios.js';

export const useJobSearchStore = create((set) => ({
    jobs: [],
    isLoading: false,
    error: null,
    searchesRemaining: null,
    warnings: [],
    hasSearched: false,

    searchJobs: async (searchParams) => {
        set({ isLoading: true, error: null, warnings: [] });
        try {
            const response = await axios.post('/api/jobs/search', searchParams);
            const data = response.data?.data;
            if (!Array.isArray(data?.jobs)) {
                throw new Error('Job search returned an invalid response');
            }
            set({
                jobs: data.jobs,
                searchesRemaining: data.searchesRemaining ?? null,
                warnings: Array.isArray(data.warnings) ? data.warnings : [],
                hasSearched: true,
                isLoading: false
            });
            return response.data;
        } catch (error) {
            set({
                jobs: [],
                error: error.response?.data?.message || error.message || 'Failed to search jobs',
                hasSearched: true,
                isLoading: false
            });
            throw error;
        }
    },

    clearJobs: () => set({ jobs: [], error: null, warnings: [], hasSearched: false })
}));
