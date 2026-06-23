const {Redis} = require('ioredis')

const connection = new Redis({
    host: process.env.REDIS_HOST,
    port: parseInt(process.env.REDIS_PORT || '6379'),
    password: process.env.REDIS_PASS,
    tls: {},
    maxRetriesPerRequest: null 
})

connection.on('connect', () => console.log('Redis connected'));
connection.on('error', () => console.log('Redis error', err.message))

module.exports = connection;