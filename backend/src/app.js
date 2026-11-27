const fs = require('fs');
const path = require('path');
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

// ---------- Vue production build ----------
// `npm run build` writes the compiled frontend to frontend/dist; Express serves it here.
const distDir = path.join(__dirname, '..', '..', 'frontend', 'dist');
const indexHtml = path.join(distDir, 'index.html');

app.use(express.static(distDir));

// History-mode fallback: any other GET that isn't a file (e.g. /courses after a refresh)
// returns index.html so Vue Router can render the page instead of a 404.
app.use((req, res, next) => {
  if (!['GET', 'HEAD'].includes(req.method) || path.extname(req.path)) return next();
  if (!fs.existsSync(indexHtml)) {
    return res
      .status(503)
      .type('text')
      .send('The frontend has not been built yet. Run "npm run build" from the project root, then refresh this page.');
  }
  res.sendFile(indexHtml);
});

app.use(errorHandler);

module.exports = app;
