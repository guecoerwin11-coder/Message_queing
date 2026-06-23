const {emailQueue, imageQueue, notificationQueue} = require('./queues')

//welcome jobs
const addWelcomeJobs = async( user ) =>{
    const job = await emailQueue.add(
        'welcome-email',    //job name
        {
            to: user.email,     //job data
            name: user.name,
            type: 'welcome'
        }, 
        {
            attempts: 3,    //retry 3 times
            backoff: {
                type: 'exponential',    //wait longer between retries
                delay: 1000             //starts at 1 second
            }
        }
    )

    console.log(`Welcome Job Email added ID: ${job.id}`)
    return job
} 

const addPasswordResetJob = async (user, resetLink) => {
  const job = await emailQueue.add(
    'password-reset',
    {
      to: user.email,
      name: user.name,
      resetLink,
      type: 'password-reset'
    },
    {
      attempts: 3,
      backoff: { type: 'exponential', delay: 1000 }
    }
  )

  console.log(`🔐 Password reset job added! ID: ${job.id}`)
  return job
}


const addImageProcess = async (imageData) => {
    const job = await imageQueue.add(
        'rezise-image', 
        {
            filename: imageData.filename,
            path: imageData.path,
            sizes: [100, 300, 600]
        },
        {
            attempts: 2,
            backoff: {  
                type: 'exponential', 
                delay: 2000
            }
        }
    )

    console.log(`Image process is success ID: ${job.id}`)
    return job
}

const addNotification = async (notification) => {
    const job = await notificationQueue.add(
        'send-notification', {
            userId: notification.id,
            title: notification.title,
            message: notification.message
        },
        {
            attempts: 3,
            delay: notification.delay || 0  //optional delay
        }
    )
    console.log(`Notification send Id${job.id}`)
    return job
}

const addSchedule = async (user, delayMs) => {
    const job = await emailQueue.add(
        'schedule-email',
        {
            to: user.email,
            name: user.name,
            type: 'reminder'
        },
        {
            delay: delayMs,
            attempts: 3
        }
    )

    console.log(`Schedule email job added! ID: ${job.id}`)
    return job
}


module.exports = {
    addWelcomeJobs, addImageProcess, addNotification, addSchedule, addPasswordResetJob 
}