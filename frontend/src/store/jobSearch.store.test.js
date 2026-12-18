import assert from 'node:assert/strict'
import { test } from 'node:test'
import axios from '../utils/axios.js'
import { useJobSearchStore } from './jobSearch.store.js'

const resetStore = () => useJobSearchStore.setState({
    jobs: [],
    isLoading: false,
    error: null,
    searchesRemaining: null,
    warnings: [],
    hasSearched: false
})

test('clears previous listings after a failed search', async () => {
    const previousPost = axios.post
    const requestError = Object.assign(new Error('Request failed'), {
        response: { data: { message: 'Search provider unavailable' } }
    })
    axios.post = async () => {
        throw requestError
    }
    useJobSearchStore.setState({
        jobs: [{ title: 'Old listing', company: 'Old company' }],
        isLoading: false,
        error: null,
        searchesRemaining: 2,
        warnings: ['Old warning'],
        hasSearched: true
    })

    try {
        await assert.rejects(
            useJobSearchStore.getState().searchJobs({ keyword: 'New role' }),
            (error) => error === requestError
        )

        const state = useJobSearchStore.getState()
        assert.deepEqual(state.jobs, [])
        assert.equal(state.error, 'Search provider unavailable')
        assert.deepEqual(state.warnings, [])
        assert.equal(state.hasSearched, true)
        assert.equal(state.isLoading, false)
        assert.equal(state.searchesRemaining, 2)
    } finally {
        axios.post = previousPost
        resetStore()
    }
})

test('replaces listings with successful search results', async () => {
    const previousPost = axios.post
    const jobs = [{ title: 'New listing', company: 'New company' }]
    axios.post = async () => ({
        data: {
            data: {
                jobs,
                searchesRemaining: 1,
                warnings: []
            }
        }
    })
    useJobSearchStore.setState({
        jobs: [{ title: 'Old listing', company: 'Old company' }],
        isLoading: false,
        error: null,
        searchesRemaining: 2,
        warnings: [],
        hasSearched: true
    })

    try {
        await useJobSearchStore.getState().searchJobs({ keyword: 'New role' })

        const state = useJobSearchStore.getState()
        assert.deepEqual(state.jobs, jobs)
        assert.equal(state.error, null)
        assert.equal(state.searchesRemaining, 1)
        assert.equal(state.hasSearched, true)
        assert.equal(state.isLoading, false)
    } finally {
        axios.post = previousPost
        resetStore()
    }
})
