import React, { useState } from 'react';
import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Briefcase, Target, Award, Zap, ChevronRight, Loader2, Brain, Upload } from 'lucide-react';
import { analyzeExpertProfile, analyzeResume } from '../services/gemini';

interface ExpertHubProps {
  onAnalysisComplete?: (analysis: any) => void;
  initialAnalysis?: any;
}

export default function ExpertHub({ onAnalysisComplete, initialAnalysis }: ExpertHubProps) {
  const [formData, setFormData] = useState({
    currentRole: '',
    experience: '',
    targetRole: '',
    skills: ''
  });
  const [analysis, setAnalysis] = useState<any>(initialAnalysis || null);
  const [loading, setLoading] = useState(false);
  const [resumeLoading, setResumeLoading] = useState(false);

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setResumeLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const result = await analyzeResume(base64, file.type);
        setFormData(prev => ({
          ...prev,
          currentRole: result.currentRole || prev.currentRole,
          experience: String(result.experience) || prev.experience,
          skills: result.skills || prev.skills
        }));
      } catch (error) {
        console.error(error);
      } finally {
        setResumeLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExecute = async () => {
    setLoading(true);
    try {
      const result = await analyzeExpertProfile(formData);
      setAnalysis(result);
      onAnalysisComplete?.(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const metricsData = analysis ? [
    { name: 'Stability', value: analysis.metrics.stability, color: '#3B82F6' },
    { name: 'Growth', value: analysis.metrics.growth, color: '#F43F5E' },
    { name: 'Innovation', value: analysis.metrics.innovation, color: '#10B981' }
  ] : [];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
        >
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Career Telemetry</h2>
            <label className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-all">
              {resumeLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span className="text-sm font-medium text-white">Resume</span>
              <input type="file" className="hidden" onChange={handleResumeUpload} accept=".pdf,.doc,.docx,image/*" />
            </label>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Role</label>
                <input 
                  type="text"
                  placeholder="e.g. Software Engineer"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  value={formData.currentRole}
                  onChange={(e) => setFormData({ ...formData, currentRole: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Experience (Years)</label>
                <input 
                  type="number"
                  placeholder="e.g. 5"
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Target Role</label>
              <input 
                type="text"
                placeholder="e.g. CTO or Engineering Manager"
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Current Skill Stack</label>
              <textarea 
                placeholder="e.g. React, Node.js, AWS, Python, Team Leadership"
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all resize-none"
                value={formData.skills}
                onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              />
            </div>
          </div>

          <button 
            onClick={handleExecute}
            disabled={loading || !formData.currentRole || !formData.targetRole}
            className="w-full mt-8 bg-gradient-to-r from-blue-500 to-rose-500 text-white font-bold py-4 rounded-xl hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
            Execute Analysis
          </button>
        </motion.div>

        {/* Visualization Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col min-h-[400px]"
        >
          <h2 className="text-2xl font-bold text-white mb-8">Professional Metrics</h2>
          {analysis ? (
            <div className="w-full h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metricsData} layout="vertical" margin={{ left: 40 }}>
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    tick={{ fill: '#94a3b8', fontSize: 12 }} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff' }}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                    {metricsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-500 space-y-4">
              <Zap className="w-12 h-12 opacity-20" />
              <p className="text-sm">Complete telemetry to generate metrics</p>
            </div>
          )}
        </motion.div>
      </div>

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Analysis Section */}
          <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">Strategic Profile Analysis</h3>
            <p className="text-slate-400 leading-relaxed mb-6">{analysis.analysis}</p>
            
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Optimal Trajectories</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {analysis.trajectories.map((t: any, idx: number) => (
                  <div key={idx} className="bg-white/5 p-4 rounded-xl border border-white/5 space-y-2">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                      {t.title}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{t.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Leadership Section */}
          <div className="lg:col-span-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">Leadership Quotient</h3>
            <div className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
                <Award className="w-8 h-8 text-blue-400" />
                <div>
                  <div className="text-xs text-slate-400 uppercase font-bold">Readiness Score</div>
                  <div className="text-2xl font-bold text-white">{analysis.metrics.stability}%</div>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-rose-500/10 rounded-2xl border border-rose-500/20">
                <Target className="w-8 h-8 text-rose-400" />
                <div>
                  <div className="text-xs text-slate-400 uppercase font-bold">Strategic Pivot</div>
                  <div className="text-2xl font-bold text-white">{analysis.metrics.innovation}%</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
