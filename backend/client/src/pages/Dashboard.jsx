import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { FileUp, FileCheck, Brain, Target, Briefcase, MapPin, Award } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLatestAnalysis();
  }, []);

  const fetchLatestAnalysis = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:5000/api/resume/analysis', {
        headers: { 'x-auth-token': token }
      });
      setAnalysis(res.data);
    } catch (e) {
      console.log("No previous analysis found");
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const token = localStorage.getItem('token');
      const res = await axios.post('http://localhost:5000/api/resume/upload', formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'x-auth-token': token
        }
      });
      setAnalysis(res.data.analysis);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">AI Career Intelligence</h1>
          <p className="text-slate-500">Upload your resume for a 360° profile audit</p>
        </div>
        
        {!loading && (
          <form onSubmit={handleUpload} className="flex items-center gap-2">
            <input 
              type="file" 
              name="resume"
              accept=".pdf,.docx"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
            />
            <button 
              disabled={!file || loading}
              className="bg-brand-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-brand-700 disabled:opacity-50 transition-colors flex items-center gap-2"
            >
              <FileUp size={18} /> Profile Update
            </button>
          </form>
        )}
      </header>

      {loading && (
        <div className="bg-white p-12 rounded-2xl shadow-sm border border-slate-200 text-center space-y-4">
          <div className="animate-spin w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-lg font-medium text-slate-700">AI is analyzing your expertise...</p>
          <p className="text-slate-500 max-w-sm mx-auto">We're mapping your skills to Indian job market standards using GPT-4o.</p>
        </div>
      )}

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-lg border border-red-100">{error}</div>}

      {analysis && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info */}
          <div className="lg:col-span-2 space-y-6">
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <Brain className="text-brand-600" />
                <h2 className="text-xl font-bold">Skills & Expertise</h2>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Technical Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.resumeData.technicalSkills.map((s, i) => (
                      <span key={i} className="bg-brand-50 text-brand-700 px-3 py-1 rounded-md text-sm">{s}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Projects Matrix</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {analysis.resumeData.projects.map((p, i) => (
                      <div key={i} className="border border-slate-100 p-3 rounded-lg bg-slate-50">
                        <p className="font-bold text-slate-800 text-sm">{p.name}</p>
                        <p className="text-xs text-slate-600 line-clamp-2">{p.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <div className="flex items-center gap-3 mb-6">
                <Target className="text-brand-600" />
                <h2 className="text-xl font-bold">Career Development</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-sm font-bold text-green-600 flex items-center gap-2 mb-3">
                    <FileCheck size={16}/> Strength Areas
                  </h3>
                  <ul className="space-y-2">
                    {analysis.resumeData.strengthAreas.map((s, i) => (
                      <li key={i} className="text-sm text-slate-600 list-disc list-inside">{s}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-amber-600 flex items-center gap-2 mb-3">
                    <Brain size={16}/> Improvement Areas
                  </h3>
                  <ul className="space-y-2">
                    {analysis.resumeData.improvementAreas.map((s, i) => (
                      <li key={i} className="text-sm text-slate-600 list-disc list-inside">{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar Insights */}
          <div className="space-y-6">
            <div className="bg-brand-600 text-white p-6 rounded-2xl shadow-lg">
              <h2 className="text-xl font-bold mb-4">Quick Stats</h2>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Briefcase size={20} className="opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Target Role</p>
                    <p className="font-medium">{analysis.resumeData.preferredRoles[0]}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin size={20} className="opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Locations</p>
                    <p className="font-medium">{analysis.resumeData.preferredLocations.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Award size={20} className="opacity-70" />
                  <div>
                    <p className="text-xs opacity-70">Exp. CTC (India)</p>
                    <p className="font-medium">{analysis.resumeData.expectedCTC}</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => window.location.href = '/jobs'}
                className="w-full mt-6 bg-white text-brand-600 py-2 rounded-lg font-bold hover:bg-brand-50 transition-colors"
              >
                Find Best Matches
              </button>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
              <h3 className="font-bold text-slate-800 mb-4">Career Path</h3>
              <p className="text-sm text-slate-600 leading-relaxed italic">
                "{analysis.resumeData.careerPath}"
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
