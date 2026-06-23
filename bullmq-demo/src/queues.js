const {Queue} = require('bullmq');
const connection = require('./redis')

//email queue
const emailQueue = new Queue('email', {connection})

//image queue
const imageQueue = new Queue('image',{connection})

//notofication
const notificationQueue = new Queue('notification', {connection})

console.log('Queues Initialize')

module.exports = {
    emailQueue, imageQueue, notificationQueue
}