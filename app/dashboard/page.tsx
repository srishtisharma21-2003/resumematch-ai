"use client";

import * as React from "react";
import { MatchScoreCard } from "@/components/match-score-card";
import { KeywordSuggestions } from "@/components/keyword-suggestions";
import { RecentJobsCard } from "@/components/recent-jobs-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Target, 
  Briefcase, 
  TrendingUp, 
  Plus, 
  Search, 
  Filter,
  Calendar,
  Building,
  MapPin,
  DollarSign,
  Trash2,
  Edit,
  CheckCircle,
  Clock,
  AlertCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface JobApplication {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  jobDescription: string;
  appliedDate: string;
  status: "applied" | "interviewing" | "rejected" | "offered" | "accepted";
  matchScore?: number;
  notes?: string;
  resumeUsed?: string;
}

interface ResumeAnalysis {
  id: string;
  fileName: string;
  uploadedAt: string;
  matchScore: number;
  keywords: {
    present: string[];
    missing: Array<{ text: string; priority: string; reason: string }>;
  };
  categories: Array<{ name: string; score: number; maxScore: number }>;
  summary: string;
}

interface JobSearch {
  id: string;
  query: string;
  location: string;
  timestamp: string;
  results: any[];
}

// Mock job search API (simulating real job search)
const mockJobSearch = async (query: string, location: string) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 800));
  
  const mockJobs = [
    {
      id: Math.random().toString(),
      title: `Senior ${query} Developer`,
      company: "TechCorp Inc.",
      location: location || "Remote",
      salary: "$140k - $170k",
      matchScore: Math.floor(Math.random() * 30) + 65,
      platform: "linkedin" as const,
      postedAt: "2 hours ago",
      description: `We are looking for a Senior ${query} Developer to join our team...`
    },
    {
      id: Math.random().toString(),
      title: `${query} Engineer`,
      company: "StartupXYZ",
      location: location || "San Francisco, CA",
      salary: "$120k - $150k",
      matchScore: Math.floor(Math.random() * 30) + 60,
      platform: "wellfound" as const,
      postedAt: "1 day ago",
      description: `Join our growing team as a ${query} Engineer...`
    },
    {
      id: Math.random().toString(),
      title: `Full Stack ${query} Developer`,
      company: "Digital Solutions",
      location: location || "New York, NY",
      salary: "$130k - $160k",
      matchScore: Math.floor(Math.random() * 30) + 55,
      platform: "naukri" as const,
      postedAt: "3 days ago",
      description: `Looking for a Full Stack Developer with ${query} experience...`
    }
  ];
  
  return mockJobs;
};

export default function DashboardPage() {
  const [userName, setUserName] = React.useState("User");
  const [stats, setStats] = React.useState({
    resumesAnalyzed: 0,
    avgMatchScore: 0,
    jobsApplied: 0,
    interviews: 0
  });
  
  const [resumes, setResumes] = React.useState<ResumeAnalysis[]>([]);
  const [applications, setApplications] = React.useState<JobApplication[]>([]);
  const [latestAnalysis, setLatestAnalysis] = React.useState<ResumeAnalysis | null>(null);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchLocation, setSearchLocation] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<any[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [selectedJob, setSelectedJob] = React.useState<any>(null);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = React.useState(false);
  const [applicationNotes, setApplicationNotes] = React.useState("");
  const [activeTab, setActiveTab] = React.useState("overview");
  const [searchHistory, setSearchHistory] = React.useState<JobSearch[]>([]);

  // Load data from localStorage on mount
  React.useEffect(() => {
    const savedResumes = localStorage.getItem("userResumes");
    const savedApplications = localStorage.getItem("jobApplications");
    const savedSearchHistory = localStorage.getItem("jobSearchHistory");
    const savedUserName = localStorage.getItem("userName");
    
    if (savedResumes) {
      const parsedResumes = JSON.parse(savedResumes);
      setResumes(parsedResumes);
      if (parsedResumes.length > 0) {
        setLatestAnalysis(parsedResumes[parsedResumes.length - 1]);
      }
    }
    
    if (savedApplications) {
      const parsedApps = JSON.parse(savedApplications);
      setApplications(parsedApps);
      updateStats(parsedResumes ? JSON.parse(savedResumes) : [], parsedApps);
    }
    
    if (savedSearchHistory) {
      setSearchHistory(JSON.parse(savedSearchHistory));
    }
    
    if (savedUserName) {
      setUserName(savedUserName);
    }
  }, []);

  // Update stats whenever data changes
  const updateStats = (resumesList: ResumeAnalysis[], appsList: JobApplication[]) => {
    const totalResumes = resumesList.length;
    const avgScore = resumesList.length > 0 
      ? Math.round(resumesList.reduce((acc, r) => acc + r.matchScore, 0) / resumesList.length)
      : 0;
    const totalApplied = appsList.length;
    const interviews = appsList.filter(app => app.status === "interviewing" || app.status === "offered").length;
    
    setStats({
      resumesAnalyzed: totalResumes,
      avgMatchScore: avgScore,
      jobsApplied: totalApplied,
      interviews: interviews
    });
  };

  // Save data to localStorage
  const saveData = (newResumes: ResumeAnalysis[], newApplications: JobApplication[]) => {
    localStorage.setItem("userResumes", JSON.stringify(newResumes));
    localStorage.setItem("jobApplications", JSON.stringify(newApplications));
    setResumes(newResumes);
    setApplications(newApplications);
    updateStats(newResumes, newApplications);
  };

  // Handle resume upload and analysis
  const handleResumeUpload = async (file: File) => {
    // Simulate resume analysis
    const mockAnalysis: ResumeAnalysis = {
      id: Date.now().toString(),
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      matchScore: Math.floor(Math.random() * 30) + 65,
      keywords: {
        present: ["React", "JavaScript", "TypeScript", "Node.js"],
        missing: [
          { text: "GraphQL", priority: "high", reason: "Frequently mentioned in job descriptions" },
          { text: "Docker", priority: "medium", reason: "Required for deployment" }
        ]
      },
      categories: [
        { name: "Technical Skills", score: 85, maxScore: 100 },
        { name: "Experience Level", score: 75, maxScore: 100 },
        { name: "Education", score: 90, maxScore: 100 },
        { name: "Soft Skills", score: 70, maxScore: 100 }
      ],
      summary: "Your resume shows strong technical skills. Consider adding more specific metrics to your achievements."
    };
    
    const newResumes = [...resumes, mockAnalysis];
    saveData(newResumes, applications);
    setLatestAnalysis(mockAnalysis);
    return mockAnalysis;
  };

  // Handle job search
  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const results = await mockJobSearch(searchQuery, searchLocation);
      setSearchResults(results);
      
      // Save search history
      const newSearch: JobSearch = {
        id: Date.now().toString(),
        query: searchQuery,
        location: searchLocation,
        timestamp: new Date().toISOString(),
        results: results
      };
      const updatedHistory = [newSearch, ...searchHistory].slice(0, 10);
      setSearchHistory(updatedHistory);
      localStorage.setItem("jobSearchHistory", JSON.stringify(updatedHistory));
      
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  // Handle job application
  const handleApplyJob = () => {
    if (!selectedJob) return;
    
    const newApplication: JobApplication = {
      id: Date.now().toString(),
      title: selectedJob.title,
      company: selectedJob.company,
      location: selectedJob.location,
      salary: selectedJob.salary,
      jobDescription: selectedJob.description,
      appliedDate: new Date().toISOString(),
      status: "applied",
      matchScore: selectedJob.matchScore,
      notes: applicationNotes,
      resumeUsed: latestAnalysis?.fileName
    };
    
    const newApplications = [newApplication, ...applications];
    saveData(resumes, newApplications);
    setIsApplyDialogOpen(false);
    setApplicationNotes("");
    setSelectedJob(null);
  };

  // Update application status
  const updateApplicationStatus = (id: string, newStatus: JobApplication["status"]) => {
    const updatedApplications = applications.map(app => 
      app.id === id ? { ...app, status: newStatus } : app
    );
    saveData(resumes, updatedApplications);
  };

  // Delete application
  const deleteApplication = (id: string) => {
    const updatedApplications = applications.filter(app => app.id !== id);
    saveData(resumes, updatedApplications);
  };

  // Get status color and icon
  const getStatusDetails = (status: string) => {
    switch(status) {
      case "applied":
        return { color: "bg-blue-100 text-blue-700", icon: Clock, label: "Applied" };
      case "interviewing":
        return { color: "bg-purple-100 text-purple-700", icon: Calendar, label: "Interviewing" };
      case "offered":
        return { color: "bg-green-100 text-green-700", icon: CheckCircle, label: "Offered" };
      case "accepted":
        return { color: "bg-emerald-100 text-emerald-700", icon: CheckCircle, label: "Accepted" };
      case "rejected":
        return { color: "bg-red-100 text-red-700", icon: AlertCircle, label: "Rejected" };
      default:
        return { color: "bg-gray-100 text-gray-700", icon: Clock, label: status };
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString();
  };

  const statsCards = [
    {
      title: "Resumes Analyzed",
      value: stats.resumesAnalyzed.toString(),
      icon: FileText,
      change: `+${stats.resumesAnalyzed} total`,
      color: "from-blue-500 to-cyan-500",
    },
    {
      title: "Avg Match Score",
      value: `${stats.avgMatchScore}%`,
      icon: Target,
      change: `Based on ${stats.resumesAnalyzed} analyses`,
      color: "from-emerald-500 to-teal-500",
    },
    {
      title: "Jobs Applied",
      value: stats.jobsApplied.toString(),
      icon: Briefcase,
      change: `${stats.jobsApplied} total applications`,
      color: "from-purple-500 to-pink-500",
    },
    {
      title: "Interviews",
      value: stats.interviews.toString(),
      icon: TrendingUp,
      change: `${stats.interviews} active interviews`,
      color: "from-amber-500 to-orange-500",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header with Resume Upload */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {userName}!</h1>
          <p className="text-muted-foreground">
            Here's an overview of your resume performance and job matches.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Upload Resume
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload New Resume</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    await handleResumeUpload(file);
                  }
                }}
                className="w-full p-2 border rounded-lg"
              />
              <p className="text-sm text-muted-foreground">
                Supported formats: PDF, DOC, DOCX, TXT (Max 5MB)
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="border-border/50 overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-lg`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs for different views */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="search">Job Search</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Match Score */}
            <div className="lg:col-span-1">
              {latestAnalysis ? (
                <MatchScoreCard
                  score={latestAnalysis.matchScore}
                  previousScore={latestAnalysis.matchScore - 5}
                  categories={latestAnalysis.categories}
                  aiSummary={latestAnalysis.summary}
                />
              ) : (
                <Card>
                  <CardContent className="p-6 text-center">
                    <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No resume analyzed yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Upload your first resume to get insights
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Keyword Suggestions */}
            <div className="lg:col-span-2">
              {latestAnalysis ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Keyword Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold text-green-600 mb-3">Present Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                          {latestAnalysis.keywords.present.map((kw) => (
                            <Badge key={kw} variant="secondary" className="bg-green-100 text-green-700">
                              {kw}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-red-600 mb-3">Missing Keywords</h4>
                        <div className="space-y-3">
                          {latestAnalysis.keywords.missing.map((kw) => (
                            <div key={kw.text} className="p-3 border rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium">{kw.text}</span>
                                <Badge variant="outline" className={kw.priority === "high" ? "border-red-500 text-red-500" : "border-amber-500 text-amber-500"}>
                                  {kw.priority} priority
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground">{kw.reason}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-6 text-center">
                    <p className="text-muted-foreground">Upload a resume to see keyword analysis</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-6">
          {/* Applications List */}
          <Card>
            <CardHeader>
              <CardTitle>Job Applications History</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-8">
                  <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No applications yet</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Start searching and applying for jobs to track them here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const statusDetails = getStatusDetails(app.status);
                    return (
                      <div key={app.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{app.title}</h3>
                              {app.matchScore && (
                                <Badge variant="outline" className="bg-blue-50">
                                  Match: {app.matchScore}%
                                </Badge>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                              <span className="flex items-center gap-1">
                                <Building className="h-4 w-4" />
                                {app.company}
                              </span>
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {app.location}
                              </span>
                              {app.salary && (
                                <span className="flex items-center gap-1">
                                  <DollarSign className="h-4 w-4" />
                                  {app.salary}
                                </span>
                              )}
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                Applied {formatDate(app.appliedDate)}
                              </span>
                            </div>
                            {app.notes && (
                              <p className="text-sm text-muted-foreground mb-3">{app.notes}</p>
                            )}
                            <div className="flex items-center gap-2">
                              <Badge className={statusDetails.color}>
                                <statusDetails.icon className="h-3 w-3 mr-1" />
                                {statusDetails.label}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <select
                              value={app.status}
                              onChange={(e) => updateApplicationStatus(app.id, e.target.value as any)}
                              className="text-sm border rounded-md px-2 py-1"
                            >
                              <option value="applied">Applied</option>
                              <option value="interviewing">Interviewing</option>
                              <option value="offered">Offered</option>
                              <option value="accepted">Accepted</option>
                              <option value="rejected">Rejected</option>
                            </select>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteApplication(app.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="search" className="space-y-6">
          {/* Job Search */}
          <Card>
            <CardHeader>
              <CardTitle>Search for Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-4 mb-6">
                <div className="flex-1">
                  <Input
                    placeholder="Job title, keywords, or company"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <div className="w-48">
                  <Input
                    placeholder="Location"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button onClick={handleSearch} disabled={isSearching}>
                  {isSearching ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                  ) : (
                    <>
                      <Search className="h-4 w-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold">Search Results</h3>
                  {searchResults.map((job) => (
                    <div key={job.id} className="p-4 border rounded-lg hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg mb-2">{job.title}</h4>
                          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-3">
                            <span className="flex items-center gap-1">
                              <Building className="h-4 w-4" />
                              {job.company}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {job.location}
                            </span>
                            {job.salary && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {job.salary}
                              </span>
                            )}
                            <Badge variant="outline" className="bg-blue-50">
                              Match: {job.matchScore}%
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground line-clamp-2">{job.description}</p>
                        </div>
                        <Button
                          onClick={() => {
                            setSelectedJob(job);
                            setIsApplyDialogOpen(true);
                          }}
                        >
                          Apply Now
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Search History */}
              {searchHistory.length > 0 && (
                <div className="mt-8">
                  <h3 className="font-semibold mb-4">Recent Searches</h3>
                  <div className="space-y-2">
                    {searchHistory.slice(0, 5).map((search) => (
                      <div
                        key={search.id}
                        className="p-3 border rounded-lg cursor-pointer hover:bg-muted transition-colors"
                        onClick={() => {
                          setSearchQuery(search.query);
                          setSearchLocation(search.location);
                          handleSearch();
                        }}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium">{search.query}</p>
                            <p className="text-sm text-muted-foreground">{search.location || "Any location"}</p>
                          </div>
                          <p className="text-xs text-muted-foreground">{formatDate(search.timestamp)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Apply Job Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium">{selectedJob?.company}</p>
              <p className="text-sm text-muted-foreground">{selectedJob?.location}</p>
              {selectedJob?.salary && (
                <p className="text-sm font-medium mt-2">{selectedJob.salary}</p>
              )}
            </div>
            
            <div>
              <Label>Application Notes</Label>
              <Textarea
                placeholder="Add any notes about this application..."
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
            
            {latestAnalysis && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900">Using Resume: {latestAnalysis.fileName}</p>
                <p className="text-xs text-blue-700 mt-1">Match Score: {latestAnalysis.matchScore}%</p>
              </div>
            )}
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleApplyJob}>
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}