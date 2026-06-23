require('dotenv').config();
const { Worker } = require('bullmq');
const connection = require('./src/redis');
const {
    sendWelcomeEmail, resetPassword, reminderEmail
} = require('./src/emailService')

console.log('worker is now working, and wait for job')

//email worker

const emailWorker = new Worker(
    'email', //must match to queue name
    async(job) => {
        console.log(`\n process job: ${job.name}`)
        console.log(`job data: ${job.data}`)
    
    switch(job.name){
        case 'welcome-gmail':
            await sendWelcomeEmail(job.data.to, job.data.name)
            break
        
        case 'password-reset':
            await resetPassword(
                job.data.to,
                job.data.name,
                job.data.resetLink
            )
            break
        
        case 'schedule-email':
            await reminderEmail(
                job.data.to,
                job.data.name
            )
            break

        default:
            console.log(`Unknown Job type: ${job.name}`)
    }
    return {success: true, processAt: new Date()}
    
    },
    {connection}
)

const imageWorker = new Worker(
    'image',
    async(job) => {
        consoole.log(`\n Processing Image: ${job.data.filename}`)

        //simulate image processing using a loop
        for(const aize of job.data.sizes){
            console.log(`Resizing the image to ${size}px..`)
            await new Promise(resolve => setTimeout(resolve, 500))// simulate work
            console.log(`Size:${size}, done!`)
        }

        return{success: true, sizes: job.data.sizes}
    },
    {connection}
)


const notificationWorker = new Worker(
    'notification',
    async(job) => {
        console.log(`\n Sending notification to user ${job.data.userId}`);
        console.log(`Title: ${job.data.title}`);
        console.log(`Message: ${job.data.message}`)

        await new Promise(resolve => setTimeout(resolve, 200))
        console.log('Notification send!')

        return {success: true}
    },
    {connection}
)

//EVENT LISTENER
//runs when the job is complete

emailWorker.on('completed', (job, result) => {
    console.log(`Email job ${job.id}, Completed!`, result)
})

emailWorker.on('failed', (job, err) => {
    console.log(`Email job ${job.id}, Error`, err)
})

imageWorker.on('completed', (job, result) => {
    console.log(`Image job ${job.id}, Completed!`, result)
})

imageWorker.on('failed', (job, err) => {
    console.log(`Image job ${job.id}, Error`, err)
})

notificationWorker.on('completed', (job, result) => {
    console.log(`Notification job ${job.id}, Completed!`, result)
})

notificationWorker.on('failed', (job, err) => {
    console.log(`Notification job ${job.id}, Error`, err)
})

console.log('All workers is ready!')