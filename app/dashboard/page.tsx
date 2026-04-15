"use client";

import * as React from "react";
import { MatchScoreCard } from "@/components/match-score-card";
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
  Calendar, 
  Building,
  MapPin,
  DollarSign,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  ExternalLink,
  X,
  Loader2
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
  jobUrl: string;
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

// Application Confirmation Dialog
const ApplicationConfirmationDialog = ({ 
  isOpen, 
  onClose, 
  onConfirm,
  jobTitle,
  companyName 
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: (hasApplied: boolean) => void;
  jobTitle: string;
  companyName: string;
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Have you applied for this job?</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            For <strong>{jobTitle}</strong> at <strong>{companyName}</strong>
          </p>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => onConfirm(false)}
              className="flex-1"
            >
              <X className="h-4 w-4 mr-2" />
              No, Skip
            </Button>
            <Button
              onClick={() => onConfirm(true)}
              className="flex-1"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Yes, I Applied
            </Button>
          </div>
          <p className="text-xs text-muted-foreground text-center">
            Marking "Yes" will add this job to your dashboard for tracking.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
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
  const [isUploading, setIsUploading] = React.useState(false);
  const [activeTab, setActiveTab] = React.useState("overview");
  
  // Confirmation dialog state
  const [isConfirmationOpen, setIsConfirmationOpen] = React.useState(false);
  const [pendingJob, setPendingJob] = React.useState<{
    title: string;
    company: string;
    location: string;
    url: string;
    matchScore?: number;
  } | null>(null);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = React.useState(false);
  const [applicationNotes, setApplicationNotes] = React.useState("");

  // Load data from localStorage on mount
  React.useEffect(() => {
    const savedResumes = localStorage.getItem("userResumes");
    const savedApplications = localStorage.getItem("jobApplications");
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
    setIsUploading(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const mockAnalysis: ResumeAnalysis = {
      id: Date.now().toString(),
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      matchScore: Math.floor(Math.random() * 30) + 65,
      keywords: {
        present: ["React", "JavaScript", "TypeScript", "Node.js", "Next.js"],
        missing: [
          { text: "GraphQL", priority: "high", reason: "Appears in 70% of job descriptions" },
          { text: "Docker", priority: "medium", reason: "Required for deployment roles" },
          { text: "AWS", priority: "high", reason: "Top requested cloud platform" }
        ]
      },
      categories: [
        { name: "Technical Skills", score: 85, maxScore: 100 },
        { name: "Experience Level", score: 75, maxScore: 100 },
        { name: "Education", score: 90, maxScore: 100 },
        { name: "Soft Skills", score: 70, maxScore: 100 }
      ],
      summary: "Your resume shows strong frontend development skills. Consider adding cloud computing experience and GraphQL to increase match scores by 15-20%."
    };
    
    const newResumes = [...resumes, mockAnalysis];
    saveData(newResumes, applications);
    setLatestAnalysis(mockAnalysis);
    setIsUploading(false);
    return mockAnalysis;
  };

  // Handle external job application
  const handleExternalApply = (job: {
    title: string;
    company: string;
    location: string;
    url: string;
    matchScore?: number;
  }) => {
    setPendingJob(job);
    // Open external job link in new tab
    window.open(job.url, '_blank');
    // Show confirmation dialog after returning
    setTimeout(() => {
      setIsConfirmationOpen(true);
    }, 100);
  };

  // Handle application confirmation
  const handleConfirmation = (hasApplied: boolean) => {
    if (hasApplied && pendingJob) {
      // Open the apply dialog to collect notes
      setIsApplyDialogOpen(true);
    }
    setIsConfirmationOpen(false);
  };

  // Handle job application submission
  const handleSubmitApplication = () => {
    if (!pendingJob) return;
    
    const newApplication: JobApplication = {
      id: Date.now().toString(),
      title: pendingJob.title,
      company: pendingJob.company,
      location: pendingJob.location,
      jobDescription: "Applied via external job portal",
      appliedDate: new Date().toISOString(),
      status: "applied",
      matchScore: pendingJob.matchScore,
      notes: applicationNotes,
      resumeUsed: latestAnalysis?.fileName,
      jobUrl: pendingJob.url
    };
    
    const newApplications = [newApplication, ...applications];
    saveData(resumes, newApplications);
    
    setIsApplyDialogOpen(false);
    setApplicationNotes("");
    setPendingJob(null);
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

  // Get status details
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

  // Mock job recommendations (you can replace with real API)
  const recommendedJobs = [
    {
      title: "Senior Frontend Developer",
      company: "TechCorp Inc.",
      location: "Remote",
      salary: "$140k - $170k",
      matchScore: 92,
      url: "https://linkedin.com/jobs/view/1",
    },
    {
      title: "Full Stack Engineer",
      company: "StartupXYZ",
      location: "San Francisco, CA",
      salary: "$120k - $150k",
      matchScore: 85,
      url: "https://wellfound.com/jobs/2",
    },
    {
      title: "React Native Developer",
      company: "Mobile First Inc",
      location: "New York, NY",
      salary: "$130k - $160k",
      matchScore: 78,
      url: "https://naukri.com/jobs/3",
    }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {userName}! 👋</h1>
          <p className="text-muted-foreground">
            Track your job applications and optimize your resume for better matches.
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2" disabled={isUploading}>
              {isUploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {isUploading ? "Analyzing..." : "Upload Resume"}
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
              <p className="text-xs text-muted-foreground">
                Your resume will be analyzed for keywords and matched against job descriptions.
              </p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat) => (
          <Card key={stat.title} className="border-border/50 overflow-hidden hover:shadow-lg transition-shadow">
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

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full max-w-md grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="applications">Applications</TabsTrigger>
          <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Match Score Card */}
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

            {/* Keyword Analysis */}
            <div className="lg:col-span-2">
              {latestAnalysis ? (
                <Card>
                  <CardHeader>
                    <CardTitle>Keyword Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold text-green-600 mb-3">✅ Present Keywords</h4>
                        <div className="flex flex-wrap gap-2">
                          {latestAnalysis.keywords.present.map((kw) => (
                            <Badge key={kw} variant="secondary" className="bg-green-100 text-green-700 hover:bg-green-200">
                              {kw}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold text-red-600 mb-3">⚠️ Missing Keywords</h4>
                        <div className="space-y-3">
                          {latestAnalysis.keywords.missing.map((kw) => (
                            <div key={kw.text} className="p-3 border rounded-lg hover:shadow-md transition-shadow">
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

          {/* Recent Activity */}
          {applications.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {applications.slice(0, 3).map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{app.title}</p>
                        <p className="text-sm text-muted-foreground">{app.company}</p>
                      </div>
                      <Badge className={getStatusDetails(app.status).color}>
                        {getStatusDetails(app.status).label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Applications Tab */}
        <TabsContent value="applications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Job Applications History</CardTitle>
            </CardHeader>
            <CardContent>
              {applications.length === 0 ? (
                <div className="text-center py-12">
                  <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">No applications yet</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Check out job recommendations and start applying!
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {applications.map((app) => {
                    const statusDetails = getStatusDetails(app.status);
                    const StatusIcon = statusDetails.icon;
                    return (
                      <div key={app.id} className="p-4 border rounded-lg hover:shadow-md transition-all">
                        <div className="flex items-start justify-between flex-wrap gap-4">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-2 flex-wrap">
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
                            <div className="flex items-center gap-2 flex-wrap">
                              <Badge className={statusDetails.color}>
                                <StatusIcon className="h-3 w-3 mr-1" />
                                {statusDetails.label}
                              </Badge>
                              <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="gap-1"
                              >
                                <a href={app.jobUrl} target="_blank" rel="noopener noreferrer">
                                  View Job <ExternalLink className="h-3 w-3" />
                                </a>
                              </Button>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <select
                              value={app.status}
                              onChange={(e) => updateApplicationStatus(app.id, e.target.value as any)}
                              className="text-sm border rounded-md px-2 py-1 bg-background"
                            >
                              <option value="applied">📝 Applied</option>
                              <option value="interviewing">🎯 Interviewing</option>
                              <option value="offered">💼 Offered</option>
                              <option value="accepted">✅ Accepted</option>
                              <option value="rejected">❌ Rejected</option>
                            </select>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteApplication(app.id)}
                              className="text-red-500 hover:text-red-700 hover:bg-red-50"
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

        {/* Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recommended Jobs For You</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Based on your resume and skills
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recommendedJobs.map((job, index) => (
                  <div key={index} className="p-4 border rounded-lg hover:shadow-lg transition-all">
                    <div className="flex items-start justify-between flex-wrap gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <h3 className="font-semibold text-lg">{job.title}</h3>
                          <Badge className="bg-emerald-100 text-emerald-700">
                            {job.matchScore}% Match
                          </Badge>
                        </div>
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
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={() => handleExternalApply({
                              title: job.title,
                              company: job.company,
                              location: job.location,
                              url: job.url,
                              matchScore: job.matchScore
                            })}
                          >
                            Apply Now
                          </Button>
                          <Button variant="outline" asChild>
                            <a href={job.url} target="_blank" rel="noopener noreferrer">
                              View Details <ExternalLink className="h-4 w-4 ml-2" />
                            </a>
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Application Confirmation Dialog */}
      <ApplicationConfirmationDialog
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        onConfirm={handleConfirmation}
        jobTitle={pendingJob?.title || ""}
        companyName={pendingJob?.company || ""}
      />

      {/* Apply Job Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Track Your Application</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium">{pendingJob?.title}</p>
              <p className="text-sm text-muted-foreground">{pendingJob?.company}</p>
              <p className="text-sm text-muted-foreground">{pendingJob?.location}</p>
            </div>
            
            <div>
              <Label>Application Notes (Optional)</Label>
              <Textarea
                placeholder="Add notes about this application (contact person, application ID, follow-up date, etc.)"
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
            
            {latestAnalysis && (
              <div className="p-3 bg-blue-50 rounded-lg">
                <p className="text-sm font-medium text-blue-900">📄 Using Resume: {latestAnalysis.fileName}</p>
                <p className="text-xs text-blue-700 mt-1">Match Score: {latestAnalysis.matchScore}%</p>
              </div>
            )}
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmitApplication}>
                Save Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}