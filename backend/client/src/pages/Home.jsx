import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Search, Rocket, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="space-y-24 py-12">
      <section className="text-center space-y-8 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-brand-50 text-brand-700 px-4 py-2 rounded-full font-semibold text-sm"
        >
          <Sparkles size={16} /> Next-Gen AI Recruiting System
        </motion.div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight">
          Your Job Search <span className="text-brand-600">On Autopilot.</span>
        </h1>
        
        <p className="text-xl text-slate-500 max-w-2xl mx-auto leading-relaxed">
          Upload once. Let our AI analyze your profile and crawl LinkedIn, Naukri, and 10+ Indian job portals to find your perfect match.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link to="/login" className="w-full sm:w-auto bg-brand-600 text-white px-10 py-4 rounded-xl font-bold text-lg hover:bg-brand-700 transition-all shadow-lg hover:shadow-brand-200">
            Get Started Free
          </Link>
          <a href="#features" className="w-full sm:w-auto bg-white text-slate-700 px-10 py-4 rounded-xl font-bold text-lg border border-slate-200 hover:bg-slate-50 transition-all">
            How it works
          </a>
        </div>
      </section>

      <section id="features" className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          { icon: <ShieldCheck size={32}/>, title: "Deep Audit", desc: "AI maps your IIT/NIT/MBA credentials and B.Tech projects directly into the JSON profile." },
          { icon: <Search size={32}/>, title: "Live Scraper", desc: "Real-time LinkedIn and Naukri scraping with Playwright stealth technology." },
          { icon: <Rocket size={32}/>, title: "Fit Score", desc: "0-100% match score with detailed AI feedback on how to improve your resume." }
        ].map((feat, idx) => (
          <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 hover:shadow-xl transition-all group">
            <div className="text-brand-600 mb-6 group-hover:scale-110 transition-transform">{feat.icon}</div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">{feat.title}</h3>
            <p className="text-slate-500 line-height-relaxed">{feat.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
