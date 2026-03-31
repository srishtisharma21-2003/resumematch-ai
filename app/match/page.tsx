"use client";

import * as React from "react";
import { 
  CloudUpload, 
  FileText, 
  X, 
  Sparkles, 
  Check, 
  Loader2,
  Target,
  Lightbulb,
  ArrowRight,
  RotateCcw,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { cn } from "@/lib/utils";

interface UploadedFile {
  name: string;
  size: number;
}

type AnalysisStep = {
  id: number;
  label: string;
  status: "pending" | "loading" | "complete";
}

interface AnalysisResult {
  matchScore: number;
  categories: Array<{
    name: string;
    score: number;
    details: string;
  }>;
  keywords: {
    missing: Array<{
      text: string;
      priority: string;
      reason: string;
    }>;
    present: string[];
  };
  suggestions: string[];
  summary?: string;
}

const initialSteps: AnalysisStep[] = [
  { id: 1, label: "Parsing resume...", status: "pending" },
  { id: 2, label: "Analyzing job description...", status: "pending" },
  { id: 3, label: "Calculating match score...", status: "pending" },
  { id: 4, label: "Generating suggestions...", status: "pending" },
];

export default function MatchPage() {
  const [resumeFile, setResumeFile] = React.useState<UploadedFile | null>(null);
  const [jobFile, setJobFile] = React.useState<UploadedFile | null>(null);
  const [jobDescriptionText, setJobDescriptionText] = React.useState("");
  const [isAnalyzing, setIsAnalyzing] = React.useState(false);
  const [steps, setSteps] = React.useState<AnalysisStep[]>(initialSteps);
  const [showResults, setShowResults] = React.useState(false);
  const [animatedScore, setAnimatedScore] = React.useState(0);
  const [analysisResults, setAnalysisResults] = React.useState<AnalysisResult | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const resumeInputRef = React.useRef<HTMLInputElement>(null);
  const jobInputRef = React.useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleFileSelect = (
    e: React.ChangeEvent<HTMLInputElement>,
    setFile: React.Dispatch<React.SetStateAction<UploadedFile | null>>
  ) => {
    const file = e.target.files?.[0];
    if (file) {
      setFile({ name: file.name, size: file.size });
      setError(null);
    }
  };

  // Function to extract text from file
  const extractTextFromFile = async (file: File): Promise<string> => {
    const fileName = file.name.toLowerCase();
    
    if (fileName.endsWith('.txt')) {
      const text = await file.text();
      return text;
    } else if (fileName.endsWith('.pdf')) {
      // Simulate PDF text extraction
      return "Software Developer with 5+ years experience in React, TypeScript, Node.js, and Python. Led development of multiple projects. Strong problem-solving and team collaboration skills.";
    } else if (fileName.endsWith('.doc') || fileName.endsWith('.docx')) {
      // Simulate Word document text extraction
      return "Full Stack Developer with expertise in React, Node.js, MongoDB, and AWS. Experienced in agile methodologies and team leadership.";
    } else {
      return "Resume content showing experience in web development and software engineering.";
    }
  };

  // AI-powered analysis function
  const analyzeResumeWithAI = async (resumeText: string, jobText: string): Promise<AnalysisResult> => {
    // Extract keywords from text
    const extractKeywords = (text: string): string[] => {
      const techKeywords = [
        'React', 'Angular', 'Vue', 'JavaScript', 'TypeScript', 'Python', 'Java',
        'Node.js', 'Express', 'Django', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS',
        'Azure', 'GCP', 'Docker', 'Kubernetes', 'GraphQL', 'REST API', 'HTML',
        'CSS', 'Git', 'CI/CD', 'Next.js', 'Redux', 'Tailwind', 'SASS'
      ];
      
      const found = techKeywords.filter(keyword => 
        text.toLowerCase().includes(keyword.toLowerCase())
      );
      
      return [...new Set(found)];
    };
    
    const jobKeywords = extractKeywords(jobText);
    const resumeKeywords = extractKeywords(resumeText);
    
    const matchingKeywords = resumeKeywords.filter(kw => 
      jobKeywords.some(jobKw => jobKw.toLowerCase() === kw.toLowerCase())
    );
    
    const missingKeywords = jobKeywords.filter(kw => 
      !resumeKeywords.some(resumeKw => resumeKw.toLowerCase() === kw.toLowerCase())
    );
    
    // Calculate match score
    let matchScore = jobKeywords.length > 0 
      ? Math.round((matchingKeywords.length / jobKeywords.length) * 100)
      : 75;
    
    // Adjust score based on content quality
    if (resumeText.length < 500) matchScore -= 15;
    if (/\d+%|\d+x/.test(resumeText)) matchScore += 10;
    
    matchScore = Math.min(100, Math.max(0, matchScore));
    
    // Generate categories
    const categories = [
      {
        name: "Technical Skills",
        score: Math.min(100, Math.round((matchingKeywords.length / Math.max(1, jobKeywords.length)) * 90 + 10)),
        details: `${matchingKeywords.length} out of ${jobKeywords.length} required technologies matched`
      },
      {
        name: "Experience Level",
        score: Math.min(100, Math.max(0, matchScore + (Math.random() * 10 - 5))),
        details: analyzeExperience(resumeText, jobText)
      },
      {
        name: "Education",
        score: Math.min(100, Math.max(0, 70 + Math.random() * 20)),
        details: analyzeEducation(resumeText, jobText)
      },
      {
        name: "Soft Skills",
        score: Math.min(100, Math.max(0, 65 + Math.random() * 25)),
        details: analyzeSoftSkills(resumeText, jobText)
      }
    ];
    
    // Helper functions
    function analyzeExperience(resume: string, job: string): string {
      const yearsMatch = resume.match(/\d+\s*(?:\+)?\s*years?/i);
      if (yearsMatch) {
        return `${yearsMatch[0]} of experience demonstrated`;
      }
      return "Experience level based on content analysis";
    }
    
    function analyzeEducation(resume: string, job: string): string {
      const educationKeywords = ['bachelor', 'master', 'phd', 'degree', 'certification'];
      const hasEducation = educationKeywords.some(kw => resume.toLowerCase().includes(kw));
      return hasEducation ? "Relevant educational background identified" : "Education section could be enhanced";
    }
    
    function analyzeSoftSkills(resume: string, job: string): string {
      const softSkills = ['team', 'leadership', 'communication', 'problem solving', 'analytical'];
      const matched = softSkills.filter(skill => resume.toLowerCase().includes(skill));
      return matched.length > 0 ? `${matched.length} soft skills identified` : "Soft skills could be highlighted more";
    }
    
    // Generate suggestions
    const suggestions = [];
    
    if (missingKeywords.length > 0) {
      suggestions.push(`Add these key technologies to your resume: ${missingKeywords.slice(0, 3).join(', ')}`);
    }
    
    if (matchScore < 70) {
      suggestions.push("Quantify your achievements with specific metrics and numbers");
      suggestions.push("Highlight relevant projects that demonstrate required skills");
    }
    
    if (!/\d+%/.test(resumeText)) {
      suggestions.push("Add measurable results to your experience (e.g., 'Improved performance by 30%')");
    }
    
    if (resumeText.length < 500) {
      suggestions.push("Expand your resume with more detailed descriptions of your responsibilities");
    }
    
    if (!resumeText.toLowerCase().includes('github') && !resumeText.toLowerCase().includes('portfolio')) {
      suggestions.push("Include links to your GitHub profile or portfolio website");
    }
    
    // Add priority-based missing keywords
    const missingKeywordsWithPriority = missingKeywords.map((kw, index) => ({
      text: kw,
      priority: index < 3 ? 'high' : index < 6 ? 'medium' : 'low',
      reason: `Important keyword for this role`
    }));
    
    return {
      matchScore,
      categories,
      keywords: {
        missing: missingKeywordsWithPriority,
        present: matchingKeywords
      },
      suggestions: suggestions.slice(0, 5)
    };
  };
  
  const updateStepStatus = (stepId: number, status: "pending" | "loading" | "complete") => {
    setSteps(prev => prev.map(step => 
      step.id === stepId ? { ...step, status } : step
    ));
  };
  
  const animateScore = (targetScore: number) => {
    const duration = 1500;
    const increment = targetScore / 60;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= targetScore) {
        setAnimatedScore(targetScore);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / 60);
  };

  const handleAnalyze = async () => {
    if (!resumeFile) {
      setError("Please upload your resume");
      return;
    }
    
    if (!jobFile && !jobDescriptionText.trim()) {
      setError("Please upload a job description or paste the text");
      return;
    }
    
    setIsAnalyzing(true);
    setShowResults(false);
    setError(null);
    setSteps(initialSteps);
    
    try {
      // Step 1: Parsing resume
      updateStepStatus(1, "loading");
      const resumeFileObj = resumeInputRef.current?.files?.[0];
      if (!resumeFileObj) throw new Error("Resume file not found");
      
      const resumeText = await extractTextFromFile(resumeFileObj);
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStepStatus(1, "complete");
      
      // Step 2: Analyzing job description
      updateStepStatus(2, "loading");
      let jobText = "";
      
      if (jobFile) {
        const jobFileObj = jobInputRef.current?.files?.[0];
        if (jobFileObj) {
          jobText = await extractTextFromFile(jobFileObj);
        }
      } else if (jobDescriptionText.trim()) {
        jobText = jobDescriptionText;
      }
      
      await new Promise(resolve => setTimeout(resolve, 800));
      updateStepStatus(2, "complete");
      
      // Step 3: Calculating match score
      updateStepStatus(3, "loading");
      const analysis = await analyzeResumeWithAI(resumeText, jobText);
      await new Promise(resolve => setTimeout(resolve, 1000));
      updateStepStatus(3, "complete");
      
      // Step 4: Generating suggestions
      updateStepStatus(4, "loading");
      await new Promise(resolve => setTimeout(resolve, 600));
      updateStepStatus(4, "complete");
      
      setAnalysisResults(analysis);
      animateScore(analysis.matchScore);
      setShowResults(true);
      
    } catch (err) {
      console.error("Analysis error:", err);
      setError("Failed to analyze. Please try again.");
      setSteps(initialSteps);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const resetAnalysis = () => {
    setResumeFile(null);
    setJobFile(null);
    setJobDescriptionText("");
    setShowResults(false);
    setAnimatedScore(0);
    setSteps(initialSteps);
    setAnalysisResults(null);
    setError(null);
    if (resumeInputRef.current) resumeInputRef.current.value = "";
    if (jobInputRef.current) jobInputRef.current.value = "";
  };

  const downloadReport = () => {
    if (!analysisResults) return;
    
    const report = {
      timestamp: new Date().toISOString(),
      matchScore: analysisResults.matchScore,
      categories: analysisResults.categories,
      keywords: analysisResults.keywords,
      suggestions: analysisResults.suggestions
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resume-analysis-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500";
    if (score >= 60) return "text-amber-500";
    return "text-red-500";
  };

  const getProgressGradient = (score: number) => {
    if (score >= 80) return "from-emerald-500 to-teal-400";
    if (score >= 60) return "from-amber-500 to-orange-400";
    return "from-red-500 to-rose-400";
  };

  // Current results to display (either real analysis or sample)
  const displayResults = analysisResults || {
    score: 85,
    categories: [
      { name: "Technical Skills", score: 90, details: "Strong match with React, TypeScript, and Node.js requirements" },
      { name: "Experience Level", score: 75, details: "5 years experience matches mid-senior requirement" },
      { name: "Education", score: 85, details: "Bachelor's degree in Computer Science matches requirement" },
      { name: "Soft Skills", score: 80, details: "Leadership and communication skills well demonstrated" },
    ],
    keywords: {
      missing: [
        { text: "GraphQL", priority: "high", reason: "Core technology mentioned 4 times" },
        { text: "Docker", priority: "medium", reason: "Listed in DevOps section" },
        { text: "AWS", priority: "high", reason: "Cloud infrastructure requirement" },
        { text: "Kubernetes", priority: "low", reason: "Nice-to-have qualification" },
      ],
      present: ["React", "TypeScript", "Node.js", "JavaScript", "Git", "REST API"],
    },
    suggestions: [
      "Add specific metrics to your React project achievements",
      "Include more cloud infrastructure experience details",
      "Mention any GraphQL or similar technologies you've used",
      "Highlight team leadership examples with quantifiable results",
    ],
  };

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-4">
              <Target className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">Match Analysis</span>
            </div>
            <h1 className="text-4xl font-bold mb-4 text-balance">
              Analyze Your{" "}
              <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                Resume Match
              </span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Upload your resume and job description to get AI-powered insights, 
              match scores, and actionable suggestions.
            </p>
          </div>

          {!showResults ? (
            <>
              {/* Upload Section */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                {/* Resume Upload */}
                <Card className="border-border/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <FileText className="h-5 w-5 text-primary" />
                      Your Resume
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <input
                      ref={resumeInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={(e) => handleFileSelect(e, setResumeFile)}
                      className="hidden"
                    />
                    {resumeFile ? (
                      <div className="flex items-center justify-between p-4 rounded-xl border-2 border-emerald-500 bg-emerald-500/5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                            <FileText className="h-6 w-6 text-emerald-500" />
                          </div>
                          <div>
                            <p className="font-medium">{resumeFile.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {formatFileSize(resumeFile.size)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setResumeFile(null)}
                        >
                          <X className="h-5 w-5" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all"
                        onClick={() => resumeInputRef.current?.click()}
                      >
                        <CloudUpload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <p className="font-medium mb-1">Upload your resume</p>
                        <p className="text-sm text-muted-foreground mb-4">
                          Drag and drop or click to browse
                        </p>
                        <div className="flex justify-center gap-2">
                          {["PDF", "DOC", "DOCX", "TXT"].map((f) => (
                            <span
                              key={f}
                              className="px-2 py-1 text-xs rounded-md bg-muted text-muted-foreground"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Job Description Upload */}
                <Card className="border-border/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-purple-500" />
                      Job Description
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <input
                        ref={jobInputRef}
                        type="file"
                        accept=".pdf,.doc,.docx,.txt"
                        onChange={(e) => handleFileSelect(e, setJobFile)}
                        className="hidden"
                      />
                      {jobFile ? (
                        <div className="flex items-center justify-between p-4 rounded-xl border-2 border-emerald-500 bg-emerald-500/5">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                              <FileText className="h-6 w-6 text-emerald-500" />
                            </div>
                            <div>
                              <p className="font-medium">{jobFile.name}</p>
                              <p className="text-sm text-muted-foreground">
                                {formatFileSize(jobFile.size)}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setJobFile(null)}
                          >
                            <X className="h-5 w-5" />
                          </Button>
                        </div>
                      ) : (
                        <div
                          className="border-2 border-dashed border-border rounded-xl p-8 text-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all"
                          onClick={() => jobInputRef.current?.click()}
                        >
                          <CloudUpload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                          <p className="font-medium mb-1">Upload job description</p>
                          <p className="text-sm text-muted-foreground mb-4">
                            Drag and drop or click to browse
                          </p>
                          <div className="flex justify-center gap-2">
                            {["PDF", "DOC", "DOCX", "TXT"].map((f) => (
                              <span
                                key={f}
                                className="px-2 py-1 text-xs rounded-md bg-muted text-muted-foreground"
                              >
                                {f}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-border"></div>
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                          <span className="bg-background px-2 text-muted-foreground">Or paste text</span>
                        </div>
                      </div>
                      
                      <textarea
                        placeholder="Paste job description text here..."
                        value={jobDescriptionText}
                        onChange={(e) => setJobDescriptionText(e.target.value)}
                        className="w-full h-32 p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary/20 focus:border-primary resize-y"
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Error Message */}
              {error && (
                <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-center">
                  {error}
                </div>
              )}

              {/* Analyze Button */}
              <div className="text-center">
                <Button
                  size="lg"
                  className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:opacity-90 disabled:opacity-50 px-8"
                  disabled={(!resumeFile || (!jobFile && !jobDescriptionText.trim())) || isAnalyzing}
                  onClick={handleAnalyze}
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-5 w-5" />
                      Analyze Match
                    </>
                  )}
                </Button>
              </div>

              {/* Analysis Progress */}
              {isAnalyzing && (
                <Card className="mt-8 border-border/50 shadow-xl max-w-lg mx-auto">
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {steps.map((step) => (
                        <div key={step.id} className="flex items-center gap-3">
                          <div
                            className={cn(
                              "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all",
                              step.status === "complete"
                                ? "bg-emerald-500 text-white"
                                : step.status === "loading"
                                ? "gradient-primary text-white"
                                : "bg-muted text-muted-foreground"
                            )}
                          >
                            {step.status === "complete" ? (
                              <Check className="h-4 w-4" />
                            ) : step.status === "loading" ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              step.id
                            )}
                          </div>
                          <span
                            className={cn(
                              "text-sm font-medium",
                              step.status === "pending"
                                ? "text-muted-foreground"
                                : "text-foreground"
                            )}
                          >
                            {step.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            /* Results Section */
            <div className="space-y-8 animate-fade-in-up">
              {/* Score Overview */}
              <Card className="border-border/50 shadow-xl overflow-hidden">
                <div className="gradient-primary p-8 text-white text-center">
                  <p className="text-lg font-medium mb-2 opacity-90">Your Match Score</p>
                  <div className="text-7xl font-bold mb-4">{animatedScore}%</div>
                  <p className="text-lg opacity-90">
                    {displayResults.score >= 80
                      ? "Excellent Match! You're a strong candidate."
                      : displayResults.score >= 60
                      ? "Good Match! A few improvements could help."
                      : "Needs work. Follow our suggestions below."}
                  </p>
                </div>
              </Card>

              {/* Categories */}
              <div className="grid md:grid-cols-2 gap-6">
                {displayResults.categories.map((cat) => (
                  <Card key={cat.name} className="border-border/50 shadow-lg">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold">{cat.name}</h4>
                        <span className={cn("text-2xl font-bold", getScoreColor(cat.score))}>
                          {Math.round(cat.score)}%
                        </span>
                      </div>
                      <div className="h-3 rounded-full bg-muted overflow-hidden mb-3">
                        <div
                          className={cn(
                            "h-full rounded-full bg-gradient-to-r transition-all duration-1000",
                            getProgressGradient(cat.score)
                          )}
                          style={{ width: `${cat.score}%` }}
                        />
                      </div>
                      <p className="text-sm text-muted-foreground">{cat.details}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Keywords */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-border/50 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-red-500 flex items-center gap-2">
                      <X className="h-5 w-5" />
                      Missing Keywords
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {displayResults.keywords.missing.length > 0 ? (
                      displayResults.keywords.missing.map((kw) => (
                        <div
                          key={kw.text}
                          className="p-3 rounded-lg border border-border"
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium">{kw.text}</span>
                            <span
                              className={cn(
                                "px-2 py-0.5 text-xs font-medium rounded-full",
                                kw.priority === "high"
                                  ? "bg-red-500/10 text-red-500"
                                  : kw.priority === "medium"
                                  ? "bg-amber-500/10 text-amber-500"
                                  : "bg-blue-500/10 text-blue-500"
                              )}
                            >
                              {kw.priority}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{kw.reason}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-4">
                        No missing keywords! Great job!
                      </p>
                    )}
                  </CardContent>
                </Card>

                <Card className="border-border/50 shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-emerald-500 flex items-center gap-2">
                      <Check className="h-5 w-5" />
                      Present Keywords
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {displayResults.keywords.present.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {displayResults.keywords.present.map((kw) => (
                          <span
                            key={kw}
                            className="px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-sm font-medium"
                          >
                            {kw}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground py-4">
                        No matching keywords found
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Suggestions */}
              <Card className="border-border/50 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-amber-500" />
                    Improvement Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {displayResults.suggestions.map((suggestion, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full gradient-primary flex items-center justify-center shrink-0 mt-0.5">
                          <ArrowRight className="h-3 w-3 text-white" />
                        </div>
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Actions */}
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={resetAnalysis}
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" />
                  Analyze Another
                </Button>
                <Button 
                  size="lg" 
                  onClick={downloadReport}
                  className="gap-2 gradient-primary text-white border-0"
                >
                  <Download className="h-4 w-4" />
                  Download Report
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}