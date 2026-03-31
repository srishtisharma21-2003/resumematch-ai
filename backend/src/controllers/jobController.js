const scraperService = require('../services/scraperService');
const aiService = require('../services/aiService');
const Analysis = require('../models/Analysis');

exports.getMatchedJobs = async (req, res) => {
  try {
    const { query, location } = req.query;
    
    // 1. Get user's latest analysis
    const analysis = await Analysis.findOne({ userId: req.user.id }).sort({ createdAt: -1 });
    if (!analysis) {
      return res.status(400).json({ message: 'Please upload a resume first.' });
    }

    // 2. Scrape Jobs Real-time
    const searchQuery = query || analysis.resumeData.suggestedRoles[0] || "Software Engineer";
    const searchLocation = location || analysis.resumeData.preferredLocations[0] || "India";
    const jobs = await scraperService.scrapeJobs(searchQuery, searchLocation);

    // 3. Match Jobs with AI
    const matchedJobs = await Promise.all(jobs.map(async (job) => {
      const matchResult = await aiService.calculateMatch(
        analysis.resumeData,
        `${job.title} at ${job.company}. Location: ${job.location}. Description: ${job.description || ''}`
      );
      return { ...job, match: matchResult };
    }));

    // 4. Sort by fit score
    const sortedJobs = matchedJobs.sort((a, b) => b.match.fitScore - a.match.fitScore);

    res.json(sortedJobs);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching jobs' });
  }
};
