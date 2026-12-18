import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getApplicationPrefillFromJob } from './jobApplicationPrefill.js'

test('prefills role and company and preserves location and listing URL in notes', () => {
  assert.deepEqual(getApplicationPrefillFromJob({
    title: 'Platform Engineer',
    company: 'Example Company',
    location: 'Remote',
    applyLink: 'https://jobs.example.com/platform-engineer',
    source: 'Google Jobs'
  }), {
    company: 'Example Company',
    role: 'Platform Engineer',
    notes: [
      'Source: Google Jobs',
      'Location: Remote',
      'Listing: https://jobs.example.com/platform-engineer'
    ].join('\n')
  })
})

test('supports manual application creation without job-search state', () => {
  assert.deepEqual(getApplicationPrefillFromJob(undefined), {
    company: '',
    role: '',
    notes: ''
  })
})
