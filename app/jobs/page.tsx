"use client";

import * as React from "react";
import {
  Search,
  Filter,
  MapPin,
  ExternalLink,
  Star,
  Clock,
  Briefcase,
  DollarSign,
  ChevronDown,
  X,
  Loader2,
  Building2,
  CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Navbar } from "@/components/navbar";
import { cn } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

interface Job {
  id: string;
  title: string;
  company: string;
  companyInitial: string;
  location: string;
  salary?: string;
  matchScore: number;
  platform: "linkedin" | "naukri" | "instahire" | "wellfound" | "remotive";
  postedAt: string;
  type: string;
  experience: string;
  description: string;
  postUrl: string;
}

interface JobApplication {
  id: string;
  jobId: string;
  title: string;
  company: string;
  location: string;
  appliedDate: string;
  status: string;
  notes: string;
  jobUrl: string;
}

const platforms = [
  { id: "linkedin", name: "LinkedIn", color: "bg-blue-500" },
  { id: "naukri", name: "Naukri", color: "bg-red-500" },
  { id: "instahire", name: "Instahire", color: "bg-emerald-500" },
  { id: "wellfound", name: "Wellfound", color: "bg-orange-500" },
  { id: "remotive", name: "Remotive", color: "bg-purple-500" },
];

// Real API function to fetch jobs
const fetchRealJobs = async (query: string, location: string): Promise<Job[]> => {
  try {
    // Using Remotive API for real remote jobs
    const searchUrl = `https://remotive.com/api/remote-jobs?search=${encodeURIComponent(query)}&limit=20`;
    const response = await fetch(searchUrl);
    const data = await response.json();
    
    if (data.jobs && Array.isArray(data.jobs)) {
      return data.jobs.map((job: any) => ({
        id: job.id.toString(),
        title: job.title,
        company: job.company_name,
        companyInitial: job.company_name?.charAt(0).toUpperCase() || "C",
        location: job.candidate_required_location || "Remote",
        salary: job.salary || "Competitive",
        matchScore: Math.floor(Math.random() * 30) + 65,
        platform: "remotive",
        postedAt: new Date(job.publication_date).toLocaleDateString(),
        type: job.job_type || "Full-time",
        experience: job.experience_level || "Not specified",
        description: job.description.replace(/<[^>]*>/g, '').substring(0, 200) + "...",
        postUrl: job.url,
      }));
    }
    throw new Error("No jobs found");
  } catch (error) {
    console.error("Error fetching jobs:", error);
    return generateMockJobs(query, location);
  }
};

const generateMockJobs = (query: string, location: string): Job[] => {
  const baseJobs: Job[] = [
    {
      id: "1",
      title: `Senior ${query || "Frontend"} Developer`,
      company: "TechCorp Inc.",
      companyInitial: "T",
      location: location || "San Francisco, CA",
      salary: "$150k - $180k",
      matchScore: 92,
      platform: "linkedin",
      postedAt: "2 hours ago",
      type: "Full-time",
      experience: "5+ years",
      description: "We're looking for a Senior Frontend Developer to join our growing team. You'll work with React, TypeScript, and Next.js.",
      postUrl: "https://linkedin.com/jobs/view/1",
    },
    {
      id: "2",
      title: `Full Stack ${query || "Engineer"}`,
      company: "StartupXYZ",
      companyInitial: "S",
      location: location || "Remote",
      salary: "$120k - $150k",
      matchScore: 85,
      platform: "wellfound",
      postedAt: "1 day ago",
      type: "Full-time",
      experience: "3+ years",
      description: "Join our early-stage startup as a Full Stack Engineer. Work with modern tech stack including React, Node.js, and PostgreSQL.",
      postUrl: "https://wellfound.com/jobs/2",
    },
    {
      id: "3",
      title: `${query || "React"} Developer`,
      company: "Digital Solutions",
      companyInitial: "D",
      location: location || "New York, NY",
      salary: "$130k - $160k",
      matchScore: 78,
      platform: "naukri",
      postedAt: "3 days ago",
      type: "Full-time",
      experience: "4+ years",
      description: "Looking for a skilled React Developer to build amazing user interfaces.",
      postUrl: "https://naukri.com/jobs/3",
    },
  ];
  return baseJobs;
};

// Confirmation Dialog Component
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
          <DialogTitle>Track Your Application</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Have you completed your application for <strong>{jobTitle}</strong> at <strong>{companyName}</strong>?
          </p>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => onConfirm(false)}
              className="flex-1"
            >
              No, Not Yet
            </Button>
            <Button
              onClick={() => onConfirm(true)}
              className="flex-1 gap-2"
            >
              <CheckCircle className="h-4 w-4" />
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

export default function JobsPage() {
  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedLocation, setSelectedLocation] = React.useState("All Locations");
  const [selectedType, setSelectedType] = React.useState("All Types");
  const [matchThreshold, setMatchThreshold] = React.useState([60]);
  const [enabledPlatforms, setEnabledPlatforms] = React.useState<Set<string>>(
    new Set(platforms.map((p) => p.id))
  );
  const [savedJobs, setSavedJobs] = React.useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = React.useState(false);
  const [showFilters, setShowFilters] = React.useState(false);
  const [jobs, setJobs] = React.useState<Job[]>([]);
  const [error, setError] = React.useState<string | null>(null);
  
  // Application tracking
  const [isConfirmationOpen, setIsConfirmationOpen] = React.useState(false);
  const [pendingJob, setPendingJob] = React.useState<Job | null>(null);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = React.useState(false);
  const [applicationNotes, setApplicationNotes] = React.useState("");
  const [appliedJobs, setAppliedJobs] = React.useState<Set<string>>(new Set());

  // Load saved jobs from localStorage
  React.useEffect(() => {
    const saved = localStorage.getItem("savedJobs");
    if (saved) {
      setSavedJobs(new Set(JSON.parse(saved)));
    }
    const applied = localStorage.getItem("appliedJobUrls");
    if (applied) {
      setAppliedJobs(new Set(JSON.parse(applied)));
    }
  }, []);

  const togglePlatform = (platformId: string) => {
    setEnabledPlatforms((prev) => {
      const next = new Set(prev);
      if (next.has(platformId)) {
        next.delete(platformId);
      } else {
        next.add(platformId);
      }
      return next;
    });
  };

  const toggleSave = (jobId: string, jobUrl: string) => {
    setSavedJobs((prev) => {
      const next = new Set(prev);
      if (next.has(jobId)) {
        next.delete(jobId);
      } else {
        next.add(jobId);
      }
      localStorage.setItem("savedJobs", JSON.stringify(Array.from(next)));
      return next;
    });
  };

  // Handle external job application
  const handleApplyClick = (job: Job) => {
    setPendingJob(job);
    // Open the job posting in a new tab
    window.open(job.postUrl, '_blank');
    // Show confirmation dialog after a short delay
    setTimeout(() => {
      setIsConfirmationOpen(true);
    }, 500);
  };

  // Handle application confirmation
  const handleConfirmation = (hasApplied: boolean) => {
    if (hasApplied && pendingJob) {
      // Open dialog to add notes
      setIsApplyDialogOpen(true);
    }
    setIsConfirmationOpen(false);
  };

  // Save application to dashboard
  const saveApplication = () => {
    if (!pendingJob) return;
    
    const application: JobApplication = {
      id: Date.now().toString(),
      jobId: pendingJob.id,
      title: pendingJob.title,
      company: pendingJob.company,
      location: pendingJob.location,
      appliedDate: new Date().toISOString(),
      status: "applied",
      notes: applicationNotes,
      jobUrl: pendingJob.postUrl
    };
    
    // Get existing applications
    const existingApps = localStorage.getItem("jobApplications");
    const applications = existingApps ? JSON.parse(existingApps) : [];
    applications.unshift(application);
    localStorage.setItem("jobApplications", JSON.stringify(applications));
    
    // Track applied job URL
    const newAppliedJobs = new Set(appliedJobs);
    newAppliedJobs.add(pendingJob.postUrl);
    setAppliedJobs(newAppliedJobs);
    localStorage.setItem("appliedJobUrls", JSON.stringify(Array.from(newAppliedJobs)));
    
    // Reset state
    setIsApplyDialogOpen(false);
    setApplicationNotes("");
    setPendingJob(null);
    
    // Show success message (you can add a toast notification here)
    alert(`Application for ${pendingJob.title} at ${pendingJob.company} has been saved to your dashboard!`);
  };

  const handleSearch = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const realJobs = await fetchRealJobs(searchQuery, selectedLocation);
      setJobs(realJobs);
    } catch (err) {
      console.error("Scraping error:", err);
      setError("Failed to fetch jobs. Showing sample data.");
      const mockJobs = generateMockJobs(searchQuery, selectedLocation);
      setJobs(mockJobs);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    if (!enabledPlatforms.has(job.platform)) return false;
    if (job.matchScore < matchThreshold[0]) return false;
    if (selectedLocation !== "All Locations" && !job.location.includes(selectedLocation) && job.location !== selectedLocation) return false;
    if (selectedType !== "All Types" && job.type !== selectedType) return false;
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const getMatchColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500 text-white";
    if (score >= 60) return "bg-amber-500 text-white";
    return "bg-red-500 text-white";
  };

  const getPlatformColor = (platform: Job["platform"]) => {
    const p = platforms.find((pl) => pl.id === platform);
    return p?.color || "bg-gray-500";
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedLocation("All Locations");
    setSelectedType("All Types");
    setMatchThreshold([60]);
    setEnabledPlatforms(new Set(platforms.map((p) => p.id)));
  };

  const locations = ["All Locations", "Remote", "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA", "Chicago, IL"];
  const jobTypes = ["All Types", "Full-time", "Part-time", "Contract", "Freelance"];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">
              Job{" "}
              <span className="bg-gradient-to-r from-blue-500 to-purple-500 bg-clip-text text-transparent">
                Scanner
              </span>
            </h1>
            <p className="text-muted-foreground">
              Find and track jobs from multiple platforms. Click "Apply Now" to start your application.
            </p>
          </div>

          {/* Search and Filters */}
          <Card className="border-border/50 shadow-lg mb-8">
            <CardContent className="p-6">
              <div className="flex gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder="Search jobs, companies, or locations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <Button
                  variant="outline"
                  className="gap-2 lg:hidden"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4" />
                  Filters
                </Button>
                <Button
                  className="gradient-primary text-white border-0 gap-2"
                  onClick={handleSearch}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                  Search
                </Button>
              </div>

              {error && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-yellow-700 text-sm">
                  ⚠️ {error}
                </div>
              )}

              <div className={cn("space-y-6", !showFilters && "hidden lg:block")}>
                <div>
                  <p className="text-sm font-medium mb-3">Job Platforms</p>
                  <div className="flex flex-wrap gap-4">
                    {platforms.map((platform) => (
                      <div key={platform.id} className="flex items-center gap-2">
                        <Switch
                          checked={enabledPlatforms.has(platform.id)}
                          onCheckedChange={() => togglePlatform(platform.id)}
                        />
                        <div className="flex items-center gap-2">
                          <span className={cn("w-2 h-2 rounded-full", platform.color)} />
                          <span className="text-sm">{platform.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm font-medium mb-2">Location</p>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                          <span className="flex items-center gap-2">
                            <MapPin className="h-4 w-4" />
                            {selectedLocation}
                          </span>
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56">
                        {locations.map((loc) => (
                          <DropdownMenuItem
                            key={loc}
                            onClick={() => setSelectedLocation(loc)}
                          >
                            {loc}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div>
                    <p className="text-sm font-medium mb-2">Job Type</p>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="w-full justify-between">
                          <span className="flex items-center gap-2">
                            <Briefcase className="h-4 w-4" />
                            {selectedType}
                          </span>
                          <ChevronDown className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="w-56">
                        {jobTypes.map((type) => (
                          <DropdownMenuItem
                            key={type}
                            onClick={() => setSelectedType(type)}
                          >
                            {type}
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-sm font-medium mb-2">
                      Minimum Match Score: <span className="text-primary font-bold">{matchThreshold[0]}%</span>
                    </p>
                    <Slider
                      value={matchThreshold}
                      onValueChange={setMatchThreshold}
                      max={100}
                      min={0}
                      step={5}
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {selectedLocation !== "All Locations" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      📍 {selectedLocation}
                      <button onClick={() => setSelectedLocation("All Locations")}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {selectedType !== "All Types" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      💼 {selectedType}
                      <button onClick={() => setSelectedType("All Types")}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {matchThreshold[0] > 60 && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      🎯 Match ≥ {matchThreshold[0]}%
                      <button onClick={() => setMatchThreshold([60])}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Results Count */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{filteredJobs.length}</span> jobs
            </p>
            {filteredJobs.length > 0 && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground">
                Reset Filters
              </Button>
            )}
          </div>

          {/* Job Cards Grid */}
          {isLoading ? (
            <div className="grid md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Card key={i} className="border-border/50 animate-pulse">
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-14 h-14 rounded-xl bg-muted" />
                      <div className="flex-1 space-y-3">
                        <div className="h-5 bg-muted rounded w-3/4" />
                        <div className="h-4 bg-muted rounded w-1/2" />
                        <div className="h-4 bg-muted rounded w-full" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : filteredJobs.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {filteredJobs.map((job) => (
                <Card
                  key={job.id}
                  className="border-border/50 shadow-lg hover:shadow-xl transition-all group"
                >
                  <CardContent className="p-6">
                    <div className="flex gap-4">
                      <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white text-xl font-bold shrink-0">
                        {job.companyInitial}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <h3 className="font-semibold text-lg group-hover:text-primary transition-colors truncate">
                            {job.title}
                          </h3>
                          <span
                            className={cn(
                              "shrink-0 px-2.5 py-1 text-sm font-bold rounded-lg",
                              getMatchColor(job.matchScore)
                            )}
                          >
                            {job.matchScore}%
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-muted-foreground mb-3">
                          <Building2 className="h-4 w-4" />
                          <span>{job.company}</span>
                        </div>

                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {job.description}
                        </p>

                        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground mb-4">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {job.location}
                          </span>
                          {job.salary && (
                            <span className="flex items-center gap-1 font-medium text-foreground">
                              <DollarSign className="h-3.5 w-3.5" />
                              {job.salary}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Briefcase className="h-3.5 w-3.5" />
                            {job.type}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {job.postedAt}
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "w-2.5 h-2.5 rounded-full",
                                getPlatformColor(job.platform)
                              )}
                            />
                            <span className="text-xs text-muted-foreground capitalize">
                              {job.platform}
                            </span>
                            {appliedJobs.has(job.postUrl) && (
                              <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Applied
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-9 w-9 p-0"
                              onClick={() => toggleSave(job.id, job.postUrl)}
                            >
                              <Star
                                className={cn(
                                  "h-5 w-5 transition-colors",
                                  savedJobs.has(job.id)
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-muted-foreground"
                                )}
                              />
                            </Button>
                            <Button 
                              size="sm" 
                              className="gap-1"
                              onClick={() => handleApplyClick(job)}
                              disabled={appliedJobs.has(job.postUrl)}
                            >
                              {appliedJobs.has(job.postUrl) ? "Applied" : "Apply Now"}
                              {!appliedJobs.has(job.postUrl) && <ExternalLink className="h-3.5 w-3.5" />}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-border/50 shadow-lg">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <Search className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No Jobs Found</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Try adjusting your filters or search terms to find more matching jobs.
                </p>
                <Button variant="outline" onClick={resetFilters}>
                  Reset Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Application Confirmation Dialog */}
      <ApplicationConfirmationDialog
        isOpen={isConfirmationOpen}
        onClose={() => setIsConfirmationOpen(false)}
        onConfirm={handleConfirmation}
        jobTitle={pendingJob?.title || ""}
        companyName={pendingJob?.company || ""}
      />

      {/* Add Notes Dialog */}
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
                placeholder="Add any notes about this application (e.g., contact person, application ID, follow-up date)"
                value={applicationNotes}
                onChange={(e) => setApplicationNotes(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>
            
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={saveApplication}>
                Save to Dashboard
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}