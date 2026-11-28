const path = require('path');
const fs = require('fs');

// Load environment variables from the project-root .env file (HW1/.env)
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env'), quiet: true });

const express = require('express');
const mongoose = require('mongoose');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');
const studentRoutes = require('./routes/students');
const courseRoutes = require('./routes/courses');
const enrollmentRoutes = require('./routes/enrollments');
const errorHandler = require('./middleware/errorHandler');

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const DIST_DIR = path.resolve(__dirname, '..', 'frontend', 'dist');

const app = express();
app.use(express.json());

// ---------- REST API ----------
// If MongoDB isn't connected, fail fast with a clear message instead of hanging.
app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ error: 'Database is not connected. Is MongoDB running?' });
  }
  next();
});

app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/enrollments', enrollmentRoutes);

// Unknown API routes return JSON 404 (not the Vue page)
app.use('/api', (req, res) => {
  res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
});

// ---------- Vue production build ----------
if (fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
  app.use(express.static(DIST_DIR));
  // History-mode fallback: any other GET (e.g. a refresh on /courses) gets index.html,
  // and Vue Router renders the right view. This prevents 404s on refresh.
  app.get('/{*splat}', (req, res) => {
    // Missing files (e.g. /assets/old-file.js) should be a real 404, not the HTML page.
    if (path.extname(req.path)) {
      return res.status(404).send('Not found');
    }
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res
      .status(503)
      .send('The frontend has not been built yet. Run "npm run build" in the project folder, then restart the server.');
  });
}

app.use(errorHandler);

// ---------- Startup ----------
async function start() {
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set. Add it to the .env file in the project root.');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  } catch (error) {
    console.error(`Could not connect to MongoDB at ${MONGODB_URI}`);
    console.error('Make sure MongoDB Community Edition is installed and running locally.');
    console.error(`Details: ${error.message}`);
    process.exit(1);
  }

  // Creates the collections and unique indexes if the database is empty or doesn't exist yet.
  await Promise.all([Student.init(), Course.init(), Enrollment.init()]);
  console.log(`Connected to MongoDB database "${mongoose.connection.name}"`);

  mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  mongoose.connection.on('reconnected', () => console.log('MongoDB reconnected'));

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

// Close the database connection cleanly on Ctrl+C
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  process.exit(0);
});

start().catch((error) => {
  console.error('Failed to start the server:', error);
  process.exit(1);
});
