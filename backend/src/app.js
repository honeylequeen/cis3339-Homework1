const express = require('express');
const cors = require('cors');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const { requireDatabase, apiNotFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Health check (does not need the database)
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// REST API
app.use('/api', requireDatabase);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api', apiNotFound);

app.use(errorHandler);

module.exports = app;
