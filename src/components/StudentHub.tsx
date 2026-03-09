import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Upload, Brain, TrendingUp, Lightbulb, ShieldCheck, ChevronRight, Loader2 } from 'lucide-react';
import { analyzeStudentProfile, performOCR } from '../services/gemini';

const SUBJECTS = ['Math', 'Physics', 'Chemistry', 'Biology', 'CS'];

interface StudentHubProps {
  onAnalysisComplete?: (analysis: any) => void;
  initialAnalysis?: any;
}

export default function StudentHub({ onAnalysisComplete, initialAnalysis }: StudentHubProps) {
  const [marks, setMarks] = useState<Record<string, string>>({
    Math: '', Physics: '', Chemistry: '', Biology: '', CS: ''
  });
  const [analysis, setAnalysis] = useState<any>(initialAnalysis || null);
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);

  const handleManualChange = (subject: string, value: string) => {
    if (value === '') {
      setMarks(prev => ({ ...prev, [subject]: '' }));
      return;
    }
    const num = parseInt(value);
    if (!isNaN(num) && num >= 0 && num <= 100) {
      setMarks(prev => ({ ...prev, [subject]: value }));
    }
  };

  const handleExecute = async () => {
    setLoading(true);
    try {
      const numericMarks = Object.fromEntries(
        Object.entries(marks).map(([k, v]) => [k, parseInt(v) || 0])
      );
      const result = await analyzeStudentProfile(numericMarks);
      setAnalysis(result);
      onAnalysisComplete?.(result);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const extractedMarks = await performOCR(base64);
        const newMarks = { ...marks };
        Object.entries(extractedMarks).forEach(([k, v]) => {
          if (SUBJECTS.includes(k)) newMarks[k] = String(v);
        });
        setMarks(newMarks);
      } catch (error) {
        console.error(error);
      } finally {
        setOcrLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const radarData = SUBJECTS.map(s => ({
    subject: s,
    value: parseInt(marks[s]) || 0,
    fullMark: 100
  }));

  const metricsData = analysis ? [
    { name: 'Stability', value: analysis.metrics.stability, color: '#3B82F6', icon: ShieldCheck },
    { name: 'Growth', value: analysis.metrics.growth, color: '#F43F5E', icon: TrendingUp },
    { name: 'Innovation', value: analysis.metrics.innovation, color: '#10B981', icon: Lightbulb }
  ] : [];

  const isAllFilled = SUBJECTS.every(s => marks[s] !== '');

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
            <h2 className="text-2xl font-bold text-white">The Gateway</h2>
            <label className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-xl cursor-pointer hover:bg-white/10 transition-all">
              {ocrLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span className="text-sm font-medium text-white">Mark List</span>
              <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
            </label>
          </div>

          <div className="space-y-4">
            {SUBJECTS.map(subject => (
              <div key={subject} className="flex items-center gap-4">
                <span className="w-24 text-sm font-medium text-slate-400">{subject}</span>
                <input 
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                  value={marks[subject]}
                  onChange={(e) => handleManualChange(subject, e.target.value)}
                />
              </div>
            ))}
          </div>

          <button 
            onClick={handleExecute}
            disabled={loading || !isAllFilled}
            className="w-full mt-8 bg-gradient-to-r from-blue-500 to-rose-500 text-white font-bold py-4 rounded-xl hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Brain className="w-5 h-5" />}
            Execute Analysis
          </button>
        </motion.div>

        {/* Visualization Section */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center min-h-[400px]"
        >
          <h2 className="text-2xl font-bold text-white mb-8 self-start">Academic Profile</h2>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#ffffff10" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="Student"
                  dataKey="value"
                  stroke="#3B82F6"
                  fill="#3B82F6"
                  fillOpacity={0.3}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {analysis && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Metrics Section */}
          <div className="lg:col-span-1 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-6">Core Metrics</h3>
            <div className="space-y-6">
              {metricsData.map((metric) => (
                <div key={metric.name} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <metric.icon className="w-4 h-4" style={{ color: metric.color }} />
                      <span className="text-sm font-medium text-slate-300">{metric.name}</span>
                    </div>
                    <span className="text-sm font-bold text-white">{metric.value}%</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${metric.value}%` }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: metric.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Analysis Section */}
          <div className="lg:col-span-2 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">Strategic Profile Analysis</h3>
            <p className="text-slate-400 leading-relaxed mb-6">{analysis.analysis}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-blue-400 uppercase tracking-wider">Career Trajectories</h4>
                <div className="space-y-2">
                  {analysis.suggestions.map((s: string) => (
                    <div key={s} className="flex items-center gap-2 text-white bg-white/5 p-3 rounded-xl border border-white/5">
                      <ChevronRight className="w-4 h-4 text-blue-500" />
                      <span className="text-sm">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-semibold text-rose-400 uppercase tracking-wider">Target Institutions</h4>
                <div className="space-y-2">
                  {analysis.institutions.map((i: string) => (
                    <div key={i} className="flex items-center gap-2 text-white bg-white/5 p-3 rounded-xl border border-white/5">
                      <ChevronRight className="w-4 h-4 text-rose-500" />
                      <span className="text-sm">{i}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
