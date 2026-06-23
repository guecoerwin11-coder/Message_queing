require('dotenv').config()
const express = require('express')
const {
  addWelcomeJobs, addImageProcess, addNotification, addSchedule, addPasswordResetJob
} = require('./src/jobs')
const { emailQueue, imageQueue, notificationQueue } = require('./src/queues')

const app = express()
app.use(express.json())

// ─────────────────────────────────
// ROUTES
// ─────────────────────────────────

// simulate user registration → adds welcome email job
app.post('/register', async (req, res) => {
  try {
    const { name, email } = req.body

    // normally you'd save to DB here...
    console.log(`\n👤 New user registered: ${name} (${email})`)

    // add email job to queue (non-blocking!)
    await addWelcomeJobs({ name, email })

    // add scheduled reminder (24 hours later)
    await addSchedule(
      { name, email },
      24 * 60 * 60 * 1000  // 24 hours in ms
    )

    // respond IMMEDIATELY — don't wait for email!
    res.status(201).json({
      message: 'Registered successfully! Welcome email will be sent shortly.',
      user: { name, email }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// simulate password reset request
app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body
    const resetLink = `http://localhost:3000/reset-password?token=abc123`

    await addPasswordResetJob(
      { name: 'User', email },
      resetLink
    )

    res.status(200).json({
      message: 'Password reset email will be sent shortly!'
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// simulate image upload → adds processing job
app.post('/upload', async (req, res) => {
  try {
    const { filename, path } = req.body

    await addImageProcess({ filename, path })

    res.status(200).json({
      message: 'Image uploaded! Processing will happen in background.',
      filename
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// send notification
app.post('/notify', async (req, res) => {
  try {
    const { userId, title, message, delay } = req.body

    await addNotification({ userId, title, message, delay })

    res.status(200).json({
      message: 'Notification queued!'
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// ─────────────────────────────────
// QUEUE STATUS ROUTES
// ─────────────────────────────────

// check queue status
app.get('/queue-status', async (req, res) => {
  try {
    const [
      emailWaiting,
      emailActive,
      emailCompleted,
      emailFailed,
      imageWaiting,
      imageCompleted
    ] = await Promise.all([
      emailQueue.getWaitingCount(),
      emailQueue.getActiveCount(),
      emailQueue.getCompletedCount(),
      emailQueue.getFailedCount(),
      imageQueue.getWaitingCount(),
      imageQueue.getCompletedCount()
    ])

    res.status(200).json({
      emailQueue: {
        waiting: emailWaiting,
        active: emailActive,
        completed: emailCompleted,
        failed: emailFailed
      },
      imageQueue: {
        waiting: imageWaiting,
        completed: imageCompleted
      }
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

// get all jobs in email queue
app.get('/jobs', async (req, res) => {
  try {
    const [waiting, active, completed, failed] = await Promise.all([
      emailQueue.getWaiting(),
      emailQueue.getActive(),
      emailQueue.getCompleted(),
      emailQueue.getFailed()
    ])

    res.status(200).json({
      waiting: waiting.map(j => ({ id: j.id, name: j.name, data: j.data })),
      active: active.map(j => ({ id: j.id, name: j.name })),
      completed: completed.map(j => ({ id: j.id, name: j.name })),
      failed: failed.map(j => ({ id: j.id, name: j.name, error: j.failedReason }))
    })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => {
  console.log(`🚀 API Server running on http://localhost:${PORT}`)
  console.log(`📊 Queue status: http://localhost:${PORT}/queue-status`)
})