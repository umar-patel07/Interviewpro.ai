/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Trophy, 
  Flame, 
  Activity, 
  Video, 
  ShieldAlert, 
  TrendingUp, 
  Award,
  BookOpen,
  ArrowRight,
  RefreshCw,
  FolderOpen
} from 'lucide-react';
import { AnalyticsSummary, InterviewSession } from '../types';

interface DashboardProps {
  onStartNew: () => void;
  onViewSession: (session: InterviewSession) => void;
}

export default function Dashboard({ onStartNew, onViewSession }: DashboardProps) {
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, sessionsRes] = await Promise.all([
        fetch('/api/analytics'),
        fetch('/api/sessions')
      ]);

      if (analyticsRes.ok && sessionsRes.ok) {
        const analyticsData = await analyticsRes.json();
        const sessionsData = await sessionsRes.json();
        setAnalytics(analyticsData);
        setSessions(sessionsData.sessions || []);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div id="dashboard-loading" className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-sky-400 animate-spin" />
        <p className="text-sm text-slate-400">Loading comprehensive analytics data...</p>
      </div>
    );
  }

  const hasSessions = sessions.length > 0;

  return (
    <div id="dashboard-root" className="space-y-8 max-w-6xl mx-auto py-4">
      {/* Overview stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Sessions Completed</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-bold text-white font-mono">{analytics?.totalInterviews || 0}</span>
            <div className="p-1 rounded bg-sky-500/10 text-sky-400">
              <Video className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Average Score</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-bold text-white font-mono">{analytics?.averageScore || 0}%</span>
            <div className="p-1 rounded bg-emerald-500/10 text-emerald-400">
              <Trophy className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Avg Accuracy</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-bold text-white font-mono">{analytics?.averageAccuracy || 0}%</span>
            <div className="p-1 rounded bg-indigo-500/10 text-indigo-400">
              <Activity className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Avg Confidence</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className="text-2xl font-bold text-white font-mono">{analytics?.averageConfidence || 0}%</span>
            <div className="p-1 rounded bg-amber-500/10 text-amber-400">
              <Flame className="w-4 h-4" />
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 border border-slate-800/80 rounded-xl p-4 col-span-2 md:col-span-1 flex flex-col justify-between">
          <span className="text-xs text-slate-400 font-medium tracking-wider uppercase">Integrity Alerts</span>
          <div className="flex items-baseline justify-between mt-3">
            <span className={`text-2xl font-bold font-mono ${(analytics?.totalIntegrityWarnings || 0) > 0 ? 'text-red-400' : 'text-slate-400'}`}>
              {analytics?.totalIntegrityWarnings || 0}
            </span>
            <div className={`p-1 rounded ${(analytics?.totalIntegrityWarnings || 0) > 0 ? 'bg-red-500/10 text-red-400' : 'bg-slate-850 text-slate-500'}`}>
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left main: Session list */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-sky-400" />
              <h2 className="text-lg font-semibold text-slate-200">Historical Interview Logs</h2>
            </div>
            <button 
              onClick={fetchDashboardData}
              className="text-xs text-sky-400 hover:text-sky-300 font-medium flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>

          {!hasSessions ? (
            <div className="bg-slate-900/20 border border-slate-850 rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-slate-800/50 flex items-center justify-center mx-auto text-slate-500">
                <Video className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-slate-300">No mock interviews recorded</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Take your first custom interview to see real-time facial analytics, spoken transcript insights, and overall scoring.
                </p>
              </div>
              <button
                onClick={onStartNew}
                className="mt-2 inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold py-2.5 px-5 rounded-lg text-sm transition-all"
              >
                Launch Interview
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {sessions.map((session) => (
                <div
                  key={session.id}
                  id={`session-row-${session.id}`}
                  className="bg-slate-900/40 border border-slate-800/80 hover:border-slate-700 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-200">{session.field}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-medium ${
                        session.difficulty === 'Easy' 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : session.difficulty === 'Medium'
                          ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        {session.difficulty}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium">
                      {new Date(session.timestamp).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })} • {session.questions.length} questions
                    </p>
                  </div>

                  <div className="flex items-center gap-6 justify-between w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-slate-800/60">
                    <div className="flex gap-4">
                      <div className="text-center">
                        <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Score</span>
                        <span className="text-sm font-bold font-mono text-white">{Math.round(session.overallScore)}%</span>
                      </div>
                      <div className="text-center">
                        <span className="text-[10px] text-slate-500 block uppercase tracking-wider font-semibold">Integrity</span>
                        <span className={`text-sm font-bold font-mono ${session.integrity.totalWarnings > 0 ? 'text-red-400' : 'text-slate-400'}`}>
                          {session.integrity.totalWarnings > 0 ? `${session.integrity.totalWarnings} Warning(s)` : 'Clear'}
                        </span>
                      </div>
                    </div>

                    <button
                      id={`view-session-btn-${session.id}`}
                      onClick={() => onViewSession(session)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                    >
                      View Report <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right side: Charts and Summary */}
        <div className="space-y-6">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-semibold text-slate-200">Performance Trends</h2>
          </div>

          {/* Line Chart */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Score Trend (Last 5 Sessions)</h3>
            
            {(!analytics || analytics.recentScores.length === 0) ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No recent score history.
              </div>
            ) : (
              <div className="space-y-3">
                {analytics.recentScores.slice(-5).map((point, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-xs text-slate-300">
                      <span className="truncate max-w-[140px] font-medium">{point.field}</span>
                      <span className="font-mono text-sky-400 font-semibold">{point.score}%</span>
                    </div>
                    <div className="h-2 bg-slate-850 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-sky-500 to-sky-400 rounded-full transition-all duration-500"
                        style={{ width: `${point.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Distribution card */}
          <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Practice Domain Distribution</h3>
            
            {(!analytics || Object.keys(analytics.fieldDistribution).length === 0) ? (
              <div className="py-8 text-center text-xs text-slate-500">
                Configure sessions to analyze focus domains.
              </div>
            ) : (
              <div className="space-y-3">
                {Object.entries(analytics.fieldDistribution).map(([field, count]) => {
                  const percentage = Math.round(((count as number) / (analytics?.totalInterviews || 1)) * 100);
                  return (
                    <div key={field} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-sky-500"></div>
                        <span className="text-slate-300 font-medium">{field}</span>
                      </div>
                      <span className="font-mono font-bold text-slate-400">{count} ({percentage}%)</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
