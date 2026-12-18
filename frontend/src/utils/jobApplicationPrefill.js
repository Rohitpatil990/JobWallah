export const getApplicationPrefillFromJob = (job) => {
  const notes = [
    job?.source ? `Source: ${job.source}` : '',
    job?.location ? `Location: ${job.location}` : '',
    job?.applyLink ? `Listing: ${job.applyLink}` : ''
  ].filter(Boolean).join('\n')

  return {
    company: job?.company || '',
    role: job?.title || '',
    notes
  }
}
