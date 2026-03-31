const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

dotenv.config();

const authController = require('./controllers/authController');
const resumeController = require('./controllers/resumeController');
const jobController = require('./controllers/jobController');

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

// Middleware
const auth = (req, res, next) => {
  const token = req.header('x-auth-token');
  if (!token) return res.status(401).json({ message: 'No token, authorization denied' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (e) {
    res.status(400).json({ message: 'Token is not valid' });
  }
};

// Routes
app.post('/api/auth/register', authController.register);
app.post('/api/auth/login', authController.login);

app.post('/api/resume/upload', [auth, upload.single('resume')], resumeController.uploadAndAnalyze);
app.get('/api/resume/analysis', auth, resumeController.getLatestAnalysis);

app.get('/api/jobs/search', auth, jobController.getMatchedJobs);

// Database & Start
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB Connected');
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => console.error(err));
