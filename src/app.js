import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import {
  getUniversities,
  getMajors,
  getCourses,
  getResources
} from './controllers/resourceController.js';
import { askCourseTutor } from './services/RagService.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));

// REST API Endpoints (MVC Architecture)
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'MASDAR Backend API is running' }));
app.get('/api/universities', getUniversities);
app.get('/api/majors', getMajors);
app.get('/api/majors/:universityId', getMajors);
app.get('/api/courses', getCourses);
app.get('/api/courses/:majorId', getCourses);
app.get('/api/resources', getResources);

app.post('/api/ai/ask', async (req, res) => {
  const { courseId, query } = req.body;
  if (!query) {
    return res.status(400).json({ success: false, error: 'Query is required' });
  }
  try {
    const result = await askCourseTutor(parseInt(courseId || 1), query);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve main MASDAR Web Platform on root route
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 MASDAR Fullstack Platform running at http://localhost:${PORT}`);
});