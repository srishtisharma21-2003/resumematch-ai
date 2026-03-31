const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rawText: String,
  resumeData: {
    name: String,
    email: String,
    phone: String,
    location: String,
    education: {
      degree: String,
      branch: String,
      college: String,
      graduationYear: String,
      cgpa: String,
      specialization: String
    },
    technicalSkills: [String],
    softSkills: [String],
    domainSkills: [String],
    internships: [{
      company: String,
      role: String,
      duration: String,
      description: String
    }],
    projects: [{
      name: String,
      technologies: [String],
      description: String
    }],
    certifications: [String],
    achievements: [String],
    preferredRoles: [String],
    preferredLocations: [String],
    preferredIndustries: [String],
    expectedCTC: String,
    strengthAreas: [String],
    improvementAreas: [String],
    suggestedRoles: [String],
    careerPath: String
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Analysis', analysisSchema);
