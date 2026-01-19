const { analyzeFoodImageService, predictShelfLifeService, categorizeFoodService } = require('../services/aiService');

const analyzeFoodImage = async (req, res) => {
  try {
    // Check if file was uploaded
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'Image file is required' });
    }

    // Get image buffer from multer
    const imageBuffer = req.file.buffer;
    
    const result = await analyzeFoodImageService(imageBuffer);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const predictShelfLife = async (req, res) => {
  try {
    const { foodData } = req.body;
    
    if (!foodData) {
      return res.status(400).json({ success: false, error: 'Food data is required' });
    }

    const result = await predictShelfLifeService(foodData);
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const categorizeFood = async (req, res) => {
  try {
    // TODO: Remove debug logs after testing
    console.log('=== categorizeFood DEBUG ===');
    console.log('Headers:', req.headers);
    console.log('Body:', req.body);
    console.log('============================');
    
    // Accept multiple field names for flexibility: foodName, foodDescription, or description
    // Normalize input internally for backward compatibility
    const { foodName, foodDescription, description } = req.body;
    
    // Trim inputs to avoid empty strings
    const trimmedDescription = foodDescription?.trim();
    const trimmedName = foodName?.trim();
    const trimmedDesc = description?.trim();
    
    // Priority order: foodDescription > foodName > description
    // Only returns error if ALL are missing
    const foodInput = trimmedDescription || trimmedName || trimmedDesc;
    
    if (!foodInput) {
      return res.status(400).json({ 
        success: false, 
        error: 'Required: Either foodName, foodDescription, or description' 
      });
    }

    // TODO: Replace with actual AI API call
    // This is where real AI categorization logic will be integrated
    const result = await categorizeFoodService(foodInput);
    
    // Return consistent success response
    res.status(200).json({ 
      success: true, 
      input: foodInput,
      category: result.category,
      confidence: result.confidence
    });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};

module.exports = {
  analyzeFoodImage,
  predictShelfLife,
  categorizeFood
};
