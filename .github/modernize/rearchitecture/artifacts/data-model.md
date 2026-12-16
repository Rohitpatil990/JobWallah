# Data Model

## Existing MongoDB Collections
- User: name, email, password, premium state, job search quota, Razorpay ids, timestamps.
- Resume: userId, title, personalInfo, summary, education, experience, projects, skills, achievements, timestamps.
- Application: user, company, role, status, appliedDate, notes, timestamps.
- Reminder: user, application, title, remindAt, completed, emailSent, timestamps.
- Payment: userId, Razorpay order/payment ids, amount, currency, status, plan, timestamps.
- Analysis: userId, resumeText, jdText, inputHash, score, strengths/improvements, timestamps.

## Target MySQL Relationships
- users 1:N resumes
- users 1:N applications
- users 1:N reminders
- applications 1:N reminders
- users 1:N payments
- users 1:N resume analyses
- resumes 1:N education/experience/projects/skills/achievements

## Key Entities
- User is the ownership and premium/quota root.
- Resume and application are user-owned resources.
- Reminder belongs to a user and application.
- Payment records verified Razorpay transactions.
- Analysis caches resume/job-description analysis results.
