const express = require('express');
const multer = require('multer');
const { analyzeFoodImage, predictShelfLife, categorizeFood } = require('../controllers/aiController');

const router = express.Router();

// Configure multer for memory storage (no permanent file storage)
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// POST /api/ai/analyze-food (with image upload)
router.post('/analyze-food', upload.single('image'), analyzeFoodImage);

// POST /api/ai/predict-shelf-life
router.post('/predict-shelf-life', predictShelfLife);

// POST /api/ai/categorize-food
router.post('/categorize-food', categorizeFood);

// Health check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'AI Service' });
});

module.exports = router;
