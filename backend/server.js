require('dotenv').config()

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')

const app = express()

// Security middleware
app.use(helmet())

// Frontend connection
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
}))

// Request handling
app.use(express.json())
app.use(morgan('dev'))

// Health check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SAKSHAM backend is running successfully!',
  })
})

// Start server
const PORT = process.env.PORT || 5000

app.listen(PORT, () => {
  console.log(`SAKSHAM server running on port ${PORT}`)
})