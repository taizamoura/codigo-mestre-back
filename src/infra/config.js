require('dotenv').config()

const fs = require('fs')
const { isEmpty } = require('lodash')
const path = require('path')

const ssl = (option => {
  if (isEmpty(option) || option === 'no') {
    return false
  }

  if (option === 'yes') {
    return true
  }

  if (option.indexOf('.crt') > 0) {
    return {
      rejectUnauthorized: true,
      ca: fs.readFileSync(option).toString()
    }
  }

  throw new Error(`DB_SSL: ${option} is not valid option`)
})(process.env.DB_SSL)

const getDatabaseConfig = () =>
  Object.freeze({
    host: process.env.DB_HOST || '127.0.0.1',
    port: process.env.DB_PORT || '5432',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'local',
    ssl
  })

const auth = Object.freeze({
  JWT_KEY: process.env.AUTH_JWT_KEY
})

const storage = Object.freeze({
  bucketPrefix: process.env.BUCKET_PREFIX,
  options: {
    credentials: {
      accessKeyId: process.env.BUCKET_KEY || process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey:
        process.env.BUCKET_SECRET || process.env.AWS_SECRET_ACCESS_KEY
    },
    region:
      process.env.BUCKET_REGION ||
      process.env.AWS_DEFAULT_REGION ||
      'us-east-1',
    endpoint: process.env.BUCKET_ENDPOINT
  }
})

// fileserver
const fileManager = Object.freeze({
  drive: process.env.FILE_MANAGER_DRIVE || 'remote',
  remoteSystem: storage,
  fileSystem: {
    root:
      process.env.FILE_SYSTEM_ROOT || path.join(process.cwd(), 'file-system'),
    remoteURL: process.env.FILE_SYSTEM_REMOTE_URL || 'http://localhost:8833'
  }
})

/**
 * @type {import('amqplib').Options.Connect}
 */
const rabbitmq = {
  password: process.env.RABBIT_PASSWORD ?? 'password',
  username: process.env.RABBIT_USERNAME ?? 'user',
  hostname: process.env.RABBIT_HOST ?? 'localhost',
  port: process.env.RABBIT_PORT ?? 5674
}

module.exports = {
  getDatabaseConfig,
  auth,
  // storage,
  // redis,
  // fileManager,
  // rabbitmq
}
