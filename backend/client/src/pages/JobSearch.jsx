import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, MapPin, Zap, ExternalLink, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

export default function JobSearch() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('Bangalore');

  useEffect(() => {
    handleSearch();
  }, []);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:5000/api/jobs/search?query=${query}&location=${location}`, {
        headers: { 'x-auth-token': token }
      });
      setJobs(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Role: e.g. Frontend Developer"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="w-full md:w-64 relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Location"
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>
          <button className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition-all flex items-center justify-center gap-2">
            {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent animate-spin rounded-full" /> : <Search size={18}/>}
            Scrape Jobs
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="space-y-4">
            {[1,2,3].map(i => (
              <div key={i} className="bg-slate-200 animate-pulse h-32 rounded-2xl" />
            ))}
          </div>
        ) : (
          jobs.map((job, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={idx} 
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 hover:border-brand-500 transition-colors group"
            >
              <div className="flex flex-col md:flex-row justify-between gap-4">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-brand-50 rounded-xl flex items-center justify-center text-brand-600 font-bold text-xl uppercase">
                    {job.company?.[0]}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 line-clamp-1">{job.title}</h3>
                    <p className="text-slate-600 font-medium flex items-center gap-2">
                      {job.company} • <span className="text-slate-400 font-normal">{job.location}</span>
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {job.match.missingSkills.slice(0, 3).map((s, i) => (
                        <span key={i} className="text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-md font-semibold uppercase tracking-wider">Gap: {s}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end justify-between min-w-[200px]">
                  <div className="flex items-center gap-2 bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-bold border border-green-100">
                    <Zap size={14} fill="currentColor" /> {job.match.fitScore}% Match
                  </div>
                  <a 
                    href={job.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-brand-600 font-bold hover:text-brand-700 mt-4"
                  >
                    Apply on {job.source} <ExternalLink size={16} />
                  </a>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-slate-50">
                <p className="text-sm text-slate-500 leading-relaxed">
                  <span className="font-bold text-slate-700 italic">AI Feedback:</span> {job.match.explanation}
                </p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
