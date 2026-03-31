const { parseResumeFile } = require('../utils/resumeParser');
const aiService = require('../services/aiService');
const Analysis = require('../models/Analysis');

exports.uploadAndAnalyze = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // 1. Parse File to Text
    const text = await parseResumeFile(req.file);

    // 2. Perform Deep AI Analysis
    const analysisData = await aiService.analyzeResume(text);

    // 3. Save to DB
    const newAnalysis = new Analysis({
      userId: req.user.id,
      rawText: text,
      resumeData: analysisData
    });

    await newAnalysis.save();

    res.status(200).json({
      message: 'Analysis complete',
      analysis: newAnalysis
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to process resume', error: error.message });
  }
};

exports.getLatestAnalysis = async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    if (!analysis) {
      return res.status(404).json({ message: 'No analysis found' });
    }
    res.json(analysis);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
