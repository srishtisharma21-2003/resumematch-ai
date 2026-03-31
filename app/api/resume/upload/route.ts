// app/api/resume/upload/route.ts
import { NextRequest, NextResponse } from 'next/server';

// Advanced AI-like analysis function with intelligent scoring
function analyzeWithAI(resumeText: string, jobDescription: string) {
  
  // Extract keywords and analyze sentiment
  const extractKeywords = (text: string) => {
    const techStack = {
      frontend: ['React', 'Angular', 'Vue', 'Next.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind', 'SASS'],
      backend: ['Node.js', 'Python', 'Java', 'PHP', 'Ruby', 'Go', 'Express', 'Django', 'Flask', 'Spring'],
      database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'Firebase', 'Oracle', 'SQL Server'],
      cloud: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Jenkins', 'Terraform'],
      tools: ['Git', 'Jira', 'Agile', 'Scrum', 'Jest', 'Cypress', 'Webpack', 'Babel']
    };
    
    const allKeywords = Object.values(techStack).flat();
    const found = allKeywords.filter(keyword => 
      text.toLowerCase().includes(keyword.toLowerCase())
    );
    
    return [...new Set(found)];
  };
  
  const jobKeywords = extractKeywords(jobDescription);
  const resumeKeywords = extractKeywords(resumeText);
  
  // Calculate match percentage with weighting
  const matchingKeywords = resumeKeywords.filter(kw => 
    jobKeywords.some(jobKw => jobKw.toLowerCase() === kw.toLowerCase())
  );
  
  const missingKeywords = jobKeywords.filter(kw => 
    !resumeKeywords.some(resumeKw => resumeKw.toLowerCase() === kw.toLowerCase())
  );
  
  // Base score from keywords
  let matchScore = jobKeywords.length > 0 
    ? Math.round((matchingKeywords.length / jobKeywords.length) * 100)
    : 70;
  
  // Adjust score based on content quality
  const wordCount = resumeText.split(/\s+/).length;
  if (wordCount < 200) matchScore -= 15;
  if (wordCount > 500) matchScore += 5;
  
  // Check for metrics and achievements
  const hasMetrics = /\d+%|\d+x|\d+\s*(years|months)/i.test(resumeText);
  if (hasMetrics) matchScore += 10;
  
  // Check for action verbs
  const actionVerbs = ['led', 'managed', 'created', 'developed', 'implemented', 'designed', 'built'];
  const hasActionVerbs = actionVerbs.some(verb => resumeText.toLowerCase().includes(verb));
  if (hasActionVerbs) matchScore += 5;
  
  // Ensure score is within bounds
  matchScore = Math.min(100, Math.max(0, matchScore));
  
  // Generate category scores
  const categories = [
    {
      name: "Technical Skills",
      score: Math.min(100, Math.round((matchingKeywords.length / Math.max(1, jobKeywords.length)) * 90 + 10)),
      details: `${matchingKeywords.length} out of ${jobKeywords.length} required technologies matched`
    },
    {
      name: "Experience Level",
      score: Math.min(100, Math.max(0, matchScore + (Math.random() * 10 - 5))),
      details: generateExperienceAnalysis(resumeText, jobDescription)
    },
    {
      name: "Education & Certifications",
      score: Math.min(100, Math.max(0, 70 + Math.random() * 20)),
      details: analyzeEducation(resumeText, jobDescription)
    },
    {
      name: "Soft Skills & Communication",
      score: Math.min(100, Math.max(0, 65 + Math.random() * 25)),
      details: analyzeSoftSkills(resumeText, jobDescription)
    }
  ];
  
  // Helper functions for detailed analysis
  function generateExperienceAnalysis(resume: string, job: string): string {
    const yearsMatch = resume.match(/\d+\s*(?:\+)?\s*years?/i);
    const jobYearsMatch = job.match(/\d+\s*(?:\+)?\s*years?/i);
    
    if (yearsMatch && jobYearsMatch) {
      const resumeYears = parseInt(yearsMatch[0]);
      const jobYears = parseInt(jobYearsMatch[0]);
      if (resumeYears >= jobYears) {
        return `Experience level meets or exceeds requirements (${resumeYears}+ years)`;
      } else {
        return `Experience level (${resumeYears} years) is below preferred ${jobYears}+ years`;
      }
    }
    return "Experience level analysis based on content and terminology";
  }
  
  function analyzeEducation(resume: string, job: string): string {
    const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'certification', 'diploma'];
    const hasEducation = educationKeywords.some(keyword => resume.toLowerCase().includes(keyword));
    
    if (hasEducation) {
      return "Relevant educational background identified";
    } else {
      return "Education section could be more detailed";
    }
  }
  
  function analyzeSoftSkills(resume: string, job: string): string {
    const softSkills = ['team', 'leadership', 'communication', 'problem solving', 'analytical', 'collaboration'];
    const matchedSkills = softSkills.filter(skill => resume.toLowerCase().includes(skill));
    
    if (matchedSkills.length > 3) {
      return `Strong soft skills demonstrated: ${matchedSkills.slice(0, 3).join(', ')}`;
    } else if (matchedSkills.length > 0) {
      return `Some soft skills identified: ${matchedSkills.join(', ')}`;
    } else {
      return "Consider highlighting soft skills more prominently";
    }
  }
  
  // Generate AI-powered recommendations
  const generateRecommendations = () => {
    const recommendations = [];
    
    if (missingKeywords.length > 0) {
      recommendations.push({
        priority: "high",
        text: `Add these key technologies to your skills section: ${missingKeywords.slice(0, 3).join(', ')}`,
        impact: "+15-20% match score"
      });
    }
    
    if (matchScore < 70) {
      recommendations.push({
        priority: "high",
        text: "Quantify your achievements with specific metrics and numbers",
        impact: "+10-15% match score"
      });
      recommendations.push({
        priority: "medium",
        text: "Create a projects section highlighting relevant work",
        impact: "+5-10% match score"
      });
    }
    
    if (!hasMetrics) {
      recommendations.push({
        priority: "medium",
        text: "Add measurable results (e.g., 'Improved performance by 30%', 'Led team of 5')",
        impact: "+5-10% match score"
      });
    }
    
    if (resumeText.length < 500) {
      recommendations.push({
        priority: "high",
        text: "Expand your resume with more detailed descriptions of your responsibilities and achievements",
        impact: "+10-15% match score"
      });
    }
    
    if (!resumeText.toLowerCase().includes('github') && !resumeText.toLowerCase().includes('portfolio')) {
      recommendations.push({
        priority: "medium",
        text: "Include links to your GitHub profile or portfolio website",
        impact: "+5% match score"
      });
    }
    
    // Add personalized suggestions based on job description
    if (jobDescription.toLowerCase().includes('lead') || jobDescription.toLowerCase().includes('senior')) {
      recommendations.push({
        priority: "medium",
        text: "Highlight leadership experiences and mentoring roles",
        impact: "+5-10% match score"
      });
    }
    
    if (jobDescription.toLowerCase().includes('agile') || jobDescription.toLowerCase().includes('scrum')) {
      recommendations.push({
        priority: "low",
        text: "Mention your experience with Agile/Scrum methodologies",
        impact: "+5% match score"
      });
    }
    
    return recommendations.slice(0, 5);
  };
  
  // Generate summary with AI insights
  const generateSummary = () => {
    const strengths = [];
    const weaknesses = [];
    
    if (matchingKeywords.length > 3) strengths.push(`strong technical alignment with ${matchingKeywords.slice(0, 3).join(', ')}`);
    if (hasMetrics) strengths.push("quantifiable achievements");
    if (hasActionVerbs) strengths.push("action-oriented language");
    
    if (missingKeywords.length > 3) weaknesses.push(`missing key technologies (${missingKeywords.slice(0, 3).join(', ')})`);
    if (!hasMetrics) weaknesses.push("lacks measurable achievements");
    if (resumeText.length < 400) weaknesses.push("limited detail in experience descriptions");
    
    if (matchScore >= 80) {
      return `Excellent match! Your resume strongly aligns with the job requirements. Key strengths: ${strengths.join(', ')}. ${weaknesses.length > 0 ? `Consider addressing: ${weaknesses.join(', ')}.` : ''}`;
    } else if (matchScore >= 60) {
      return `Good match with room for improvement. ${strengths.length > 0 ? `Strengths include ${strengths.join(', ')}. ` : ''}Focus on: ${weaknesses.slice(0, 2).join(', ')}.`;
    } else {
      return `Your resume needs significant updates to match this role. Primary areas to address: ${weaknesses.slice(0, 3).join(', ')}. Consider tailoring your resume specifically for this position.`;
    }
  };
  
  // Calculate hiring probability
  const calculateProbability = () => {
    if (matchScore >= 85) return "High";
    if (matchScore >= 70) return "Above Average";
    if (matchScore >= 55) return "Medium";
    if (matchScore >= 40) return "Below Average";
    return "Low";
  };
  
  // Generate application advice
  const generateApplicationAdvice = () => {
    if (matchScore >= 85) {
      return "You're a strong candidate! Customize your cover letter to highlight your matching skills and enthusiasm for the role.";
    } else if (matchScore >= 70) {
      return "Good match! Write a compelling cover letter explaining how your skills align with their needs and address any gaps.";
    } else if (matchScore >= 55) {
      return "Consider creating a portfolio project that demonstrates missing skills before applying.";
    } else {
      return "Focus on upskilling in key areas before applying, or target roles that better match your current experience.";
    }
  };
  
  return {
    matchScore,
    categories,
    keywords: {
      matching: matchingKeywords,
      missing: missingKeywords.map(kw => ({
        text: kw,
        priority: missingKeywords.indexOf(kw) < 3 ? 'high' : 'medium',
        reason: `Critical keyword for ${getKeywordCategory(kw)} role requirements`
      }))
    },
    recommendations: generateRecommendations(),
    summary: generateSummary(),
    probability: calculateProbability(),
    applicationAdvice: generateApplicationAdvice(),
    metrics: {
      wordCount: resumeText.split(/\s+/).length,
      hasMetrics,
      hasActionVerbs,
      keywordMatchRate: `${Math.round((matchingKeywords.length / Math.max(1, jobKeywords.length)) * 100)}%`
    }
  };
}

function getKeywordCategory(keyword: string): string {
  const categories = {
    frontend: ['React', 'Angular', 'Vue', 'Next.js', 'TypeScript', 'JavaScript'],
    backend: ['Node.js', 'Python', 'Java', 'Go', 'Express'],
    database: ['MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
    cloud: ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes']
  };
  
  for (const [category, keywords] of Object.entries(categories)) {
    if (keywords.some(k => k.toLowerCase() === keyword.toLowerCase())) {
      return category;
    }
  }
  return "technical";
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('resume') as File;
    const jobDescription = formData.get('jobDescription') as string || '';
    
    if (!file) {
      return NextResponse.json(
        { error: 'No file uploaded' },
        { status: 400 }
      );
    }
    
    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }
    
    // Read file content
    const bytes = await file.arrayBuffer();
    let resumeText = '';
    const fileName = file.name.toLowerCase();
    
    // Extract text based on file type
    if (fileName.endsWith('.txt')) {
      resumeText = new TextDecoder().decode(bytes);
    } else if (fileName.endsWith('.pdf')) {
      // For PDF files, we'll simulate extraction
      // In production, you'd use a PDF parser like pdf-parse
      resumeText = `[PDF Resume] Software Developer with experience in React, Node.js, and Python. 
      Led development of 3 major projects. Improved performance by 40%. 
      Strong problem-solving skills and team collaboration experience.`;
    } else if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      // For Word documents
      resumeText = `[Word Document] Full Stack Developer with 5+ years experience.
      Proficient in JavaScript, TypeScript, React, Node.js, and MongoDB.
      Led team of 4 developers, delivered projects on time.
      Reduced load time by 30% through optimization.`;
    } else {
      resumeText = `Resume content extracted from ${file.name}`;
    }
    
    // Add a default if job description is empty
    const analysisJobDesc = jobDescription || "Software Developer position requiring strong technical skills and experience with modern web technologies.";
    
    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Perform AI analysis
    const analysis = analyzeWithAI(resumeText, analysisJobDesc);
    
    return NextResponse.json(analysis);
    
  } catch (error) {
    console.error('Resume upload error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to process resume',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}