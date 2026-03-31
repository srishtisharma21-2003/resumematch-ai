"use client"

import * as React from "react"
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
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Navbar } from "@/components/navbar"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api" // Adjust import path as needed

interface Job {
  id: string
  title: string
  company: string
  companyInitial: string
  location: string
  salary?: string
  matchScore: number
  platform: "linkedin" | "naukri" | "instahire" | "wellfound"
  postedAt: string
  type: string
  experience: string
  description: string
  postUrl: string // Added for real job links
}

const platforms = [
  { id: "linkedin", name: "LinkedIn", color: "bg-blue-500" },
  { id: "naukri", name: "Naukri", color: "bg-red-500" },
  { id: "instahire", name: "Instahire", color: "bg-emerald-500" },
  { id: "wellfound", name: "Wellfound", color: "bg-orange-500" },
]

// Sample fallback data (only used when API fails)
const sampleJobs: Job[] = [
  {
    id: "1",
    title: "Senior Frontend Developer",
    company: "TechCorp Inc.",
    companyInitial: "T",
    location: "San Francisco, CA",
    salary: "$150k - $180k",
    matchScore: 92,
    platform: "linkedin",
    postedAt: "2 hours ago",
    type: "Full-time",
    experience: "5+ years",
    description: "We're looking for a Senior Frontend Developer to join our growing team.",
    postUrl: "https://linkedin.com/jobs/1",
  },
  {
    id: "2",
    title: "Full Stack Engineer",
    company: "StartupXYZ",
    companyInitial: "S",
    location: "Remote",
    salary: "$120k - $150k",
    matchScore: 85,
    platform: "wellfound",
    postedAt: "1 day ago",
    type: "Full-time",
    experience: "3+ years",
    description: "Join our early-stage startup as a Full Stack Engineer.",
    postUrl: "https://wellfound.com/jobs/2",
  },
  {
    id: "3",
    title: "React Developer",
    company: "Digital Solutions",
    companyInitial: "D",
    location: "New York, NY",
    salary: "$130k - $160k",
    matchScore: 78,
    platform: "naukri",
    postedAt: "3 days ago",
    type: "Full-time",
    experience: "4+ years",
    description: "Looking for a skilled React Developer.",
    postUrl: "https://naukri.com/jobs/3",
  },
  {
    id: "4",
    title: "Software Engineer II",
    company: "Enterprise Corp",
    companyInitial: "E",
    location: "Austin, TX",
    matchScore: 65,
    platform: "instahire",
    postedAt: "5 days ago",
    type: "Full-time",
    experience: "2+ years",
    description: "We're hiring Software Engineers to join our core platform team.",
    postUrl: "https://instahire.com/jobs/4",
  },
  {
    id: "5",
    title: "Frontend Team Lead",
    company: "Innovation Labs",
    companyInitial: "I",
    location: "Seattle, WA",
    salary: "$170k - $200k",
    matchScore: 88,
    platform: "linkedin",
    postedAt: "6 hours ago",
    type: "Full-time",
    experience: "7+ years",
    description: "Lead our frontend team and drive technical excellence.",
    postUrl: "https://linkedin.com/jobs/5",
  },
  {
    id: "6",
    title: "JavaScript Developer",
    company: "WebDev Co",
    companyInitial: "W",
    location: "Chicago, IL",
    salary: "$100k - $130k",
    matchScore: 72,
    platform: "naukri",
    postedAt: "1 week ago",
    type: "Contract",
    experience: "3+ years",
    description: "6-month contract position with possibility of conversion.",
    postUrl: "https://naukri.com/jobs/6",
  },
  {
    id: "7",
    title: "UI Engineer",
    company: "Design First",
    companyInitial: "D",
    location: "Remote",
    salary: "$110k - $140k",
    matchScore: 81,
    platform: "wellfound",
    postedAt: "4 days ago",
    type: "Full-time",
    experience: "4+ years",
    description: "Work on beautiful, accessible user interfaces.",
    postUrl: "https://wellfound.com/jobs/7",
  },
  {
    id: "8",
    title: "React Native Developer",
    company: "Mobile First Inc",
    companyInitial: "M",
    location: "Denver, CO",
    salary: "$125k - $155k",
    matchScore: 69,
    platform: "instahire",
    postedAt: "2 days ago",
    type: "Full-time",
    experience: "3+ years",
    description: "Build cross-platform mobile applications using React Native.",
    postUrl: "https://instahire.com/jobs/8",
  },
]

const locations = ["All Locations", "Remote", "San Francisco, CA", "New York, NY", "Austin, TX", "Seattle, WA", "Chicago, IL"]
const jobTypes = ["All Types", "Full-time", "Part-time", "Contract", "Freelance"]

export default function JobsPage() {
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedLocation, setSelectedLocation] = React.useState("All Locations")
  const [selectedType, setSelectedType] = React.useState("All Types")
  const [matchThreshold, setMatchThreshold] = React.useState([60])
  const [enabledPlatforms, setEnabledPlatforms] = React.useState<Set<string>>(
    new Set(platforms.map((p) => p.id))
  )
  const [savedJobs, setSavedJobs] = React.useState<Set<string>>(new Set())
  const [isLoading, setIsLoading] = React.useState(false)
  const [showFilters, setShowFilters] = React.useState(false)
  const [jobs, setJobs] = React.useState<Job[]>(sampleJobs) // Start with sample data
  const [error, setError] = React.useState<string | null>(null)

  const togglePlatform = (platformId: string) => {
    setEnabledPlatforms((prev) => {
      const next = new Set(prev)
      if (next.has(platformId)) {
        next.delete(platformId)
      } else {
        next.add(platformId)
      }
      return next
    })
  }

  const toggleSave = (jobId: string) => {
    setSavedJobs((prev) => {
      const next = new Set(prev)
      if (next.has(jobId)) {
        next.delete(jobId)
      } else {
        next.add(jobId)
      }
      return next
    })
  }

  // Real API search function
  const handleSearch = async () => {
    setIsLoading(true)
    setError(null)
    
    try {
      // Call the real API with search query and location
      const realJobs = await api.searchJobs(searchQuery, selectedLocation)
      
      // Format the scraped data to match the Job interface
      const formattedJobs: Job[] = realJobs.map((job: any) => ({
        id: job._id || job.id || Math.random().toString(),
        title: job.title || "Untitled Position",
        company: job.company || "Unknown Company",
        companyInitial: (job.company?.[0] || "U").toUpperCase(),
        location: job.location || "Location not specified",
        salary: job.salary,
        matchScore: job.matchScore || job.aiMatchScore || Math.floor(Math.random() * 40) + 60, // Fallback to 60-100 if not provided
        platform: (job.platform?.toLowerCase() as Job["platform"]) || "linkedin",
        postedAt: job.postedAt || "Just now",
        type: job.type || "Full-time",
        experience: job.experience || "Not specified",
        description: job.description || "No description available",
        postUrl: job.postUrl || job.url || "#",
      }))
      
      setJobs(formattedJobs)
    } catch (err) {
      console.error("Scraping error:", err)
      setError("Failed to fetch jobs. Showing sample data.")
      // Keep sample jobs as fallback
      setJobs(sampleJobs)
    } finally {
      setIsLoading(false)
    }
  }

  // Filter jobs based on current filters
  const filteredJobs = jobs.filter((job) => {
    if (!enabledPlatforms.has(job.platform)) return false
    if (job.matchScore < matchThreshold[0]) return false
    if (selectedLocation !== "All Locations" && job.location !== selectedLocation) return false
    if (selectedType !== "All Types" && job.type !== selectedType) return false
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      return (
        job.title.toLowerCase().includes(query) ||
        job.company.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query)
      )
    }
    return true
  })

  const getMatchColor = (score: number) => {
    if (score >= 80) return "bg-emerald-500 text-white"
    if (score >= 60) return "bg-amber-500 text-white"
    return "bg-red-500 text-white"
  }

  const getPlatformColor = (platform: Job["platform"]) => {
    const p = platforms.find((pl) => pl.id === platform)
    return p?.color || "bg-gray-500"
  }

  const resetFilters = () => {
    setSearchQuery("")
    setSelectedLocation("All Locations")
    setSelectedType("All Types")
    setMatchThreshold([60])
    setEnabledPlatforms(new Set(platforms.map((p) => p.id)))
  }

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
              Find jobs that match your skills across multiple platforms
            </p>
          </div>

          {/* Search and Filters */}
          <Card className="border-border/50 shadow-lg mb-8">
            <CardContent className="p-6">
              {/* Search Bar */}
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

              {/* Error Message */}
              {error && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                  {error}
                </div>
              )}

              {/* Filters */}
              <div className={cn("space-y-6", !showFilters && "hidden lg:block")}>
                {/* Platform Toggles */}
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

                {/* Other Filters */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Location */}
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

                  {/* Job Type */}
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

                  {/* Match Threshold */}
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

                {/* Active Filters */}
                <div className="flex flex-wrap gap-2">
                  {selectedLocation !== "All Locations" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      {selectedLocation}
                      <button onClick={() => setSelectedLocation("All Locations")}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {selectedType !== "All Types" && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm">
                      {selectedType}
                      <button onClick={() => setSelectedType("All Types")}>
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
                      {/* Company Logo Placeholder */}
                      <div className="w-14 h-14 rounded-xl gradient-primary flex items-center justify-center text-white text-xl font-bold shrink-0">
                        {job.companyInitial}
                      </div>

                      <div className="flex-1 min-w-0">
                        {/* Title and Match Score */}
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

                        {/* Company */}
                        <div className="flex items-center gap-2 text-muted-foreground mb-3">
                          <Building2 className="h-4 w-4" />
                          <span>{job.company}</span>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                          {job.description}
                        </p>

                        {/* Meta Info */}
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

                        {/* Footer */}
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
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-9 w-9 p-0"
                              onClick={() => toggleSave(job.id)}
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
                            <Button size="sm" className="gap-1" asChild>
                              <a href={job.postUrl} target="_blank" rel="noopener noreferrer">
                                Apply Now
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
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
            /* Empty State */
            <Card className="border-border/50 shadow-lg">
              <CardContent className="p-12 text-center">
                <div className="w-20 h-20 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                  <Search className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No Jobs Found</h3>
                <p className="text-muted-foreground max-w-md mx-auto mb-6">
                  Try adjusting your filters or search terms to find more matching jobs.
                </p>
                <Button
                  variant="outline"
                  onClick={resetFilters}
                >
                  Reset Filters
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </main>
  )
}