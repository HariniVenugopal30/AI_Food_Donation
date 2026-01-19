const express = require('express');
const cors = require('cors');
const aiRoutes = require('./routes/ai');

const app = express();

// Global middleware
app.use(cors());
app.use(express.json());

// Root route
app.get('/', (req, res) => {
  res.json({ message: 'AI Service Running' });
});

// Routes
app.use('/api/ai', aiRoutes);

module.exports = app;
