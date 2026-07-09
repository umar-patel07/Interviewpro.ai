/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Trophy, 
  Activity, 
  Flame, 
  ShieldAlert, 
  CheckCircle2, 
  FileText, 
  ArrowLeft, 
  RefreshCw, 
  Share2,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  AlertTriangle
} from 'lucide-react';
import { QuestionResponse, IntegrityReport, InterviewField, Difficulty } from '../types';

interface ReportPanelProps {
  field: InterviewField;
  difficulty: Difficulty;
  responses: QuestionResponse[];
  integrity: IntegrityReport;
  onRestart: () => void;
}

export default function ReportPanel({
  field,
  difficulty,
  responses,
  integrity,
  onRestart
}: ReportPanelProps) {
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(0);

  // Compute metrics
  const avgAccuracy = responses.length > 0 ? Math.round(responses.reduce((acc, q) => acc + q.accuracyScore, 0) / responses.length) : 0;
  const avgConfidence = responses.length > 0 ? Math.round(responses.reduce((acc, q) => acc + q.confidenceScore, 0) / responses.length) : 0;
  
  // Integrity coefficient: deduction based on warnings
  const integrityScore = Math.max(0, 100 - (integrity.totalWarnings * 15));
  const finalScore = Math.round((avgAccuracy * 0.5) + (avgConfidence * 0.3) + (integrityScore * 0.2));

  // Save session directly to server-side JSON store (cloud mock/persistent file system)
  const saveSessionToCloud = async () => {
    setSaving(true);
    try {
      const payload = {
        id: 'sess_' + Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toISOString(),
        field,
        difficulty,
        questionCount: responses.length,
        questions: responses,
        overallScore: finalScore,
        confidenceAverage: avgConfidence,
        accuracyAverage: avgAccuracy,
        integrity,
        overallFeedback: `Excellent overall alignment for ${field} roles. Your technical clarity was notable. Consider reducing orientation shifts or looking away to maintain maximum professional engagement scores.`
      };

      const res = await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setSaved(true);
      }
    } catch (err) {
      console.error('Error saving session payload:', err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="report-panel-root" className="space-y-8 max-w-5xl mx-auto py-4">
      {/* Header Summary Card */}
      <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800/80 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-sky-500/5 rounded-full blur-3xl -mr-24 -mt-24"></div>
        
        <div className="space-y-3 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            📊 Interactive Performance Scorecard
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-white">
            Interview Analysis Completed
          </h1>
          <p className="text-sm text-slate-400 font-medium">
            Field focus: <span className="text-slate-200">{field}</span> • Difficulty: <span className="text-slate-200">{difficulty}</span>
          </p>
        </div>

        <div className="flex gap-3 z-10 w-full md:w-auto">
          {!saved ? (
            <button
              id="save-session-btn"
              onClick={saveSessionToCloud}
              disabled={saving}
              className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-white font-semibold py-3 px-5 rounded-xl transition-all cursor-pointer border-t border-sky-400/20 shadow-md disabled:opacity-50"
            >
              {saving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Saving...
                </>
              ) : (
                <>
                  <BookmarkCheck className="w-4 h-4" /> Save & Export Session
                </>
              )}
            </button>
          ) : (
            <div className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold py-3 px-5 rounded-xl">
              <CheckCircle2 className="w-4 h-4" /> Session Saved
            </div>
          )}

          <button
            onClick={onRestart}
            className="flex-1 md:flex-none inline-flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 font-semibold py-3 px-5 rounded-xl transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </button>
        </div>
      </div>

      {/* METRIC GAUGES PANEL */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Overall Composite Score */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 flex flex-col items-center justify-center text-center space-y-4">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Overall Score</span>
          <div className="relative flex items-center justify-center">
            {/* SVG Progress Circle */}
            <svg className="w-28 h-28 transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="#1e293b" strokeWidth="8" fill="transparent" />
              <circle 
                cx="56" 
                cy="56" 
                r="48" 
                stroke="#0ea5e9" 
                strokeWidth="8" 
                fill="transparent" 
                strokeDasharray="301.6" 
                strokeDashoffset={301.6 - (301.6 * finalScore) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <span className="absolute text-2xl font-black font-mono text-white">{finalScore}%</span>
          </div>
          <p className="text-[11px] text-slate-400 max-w-[160px]">
            Weighted formula incorporating technical accuracy, speech confidence, and gaze integrity.
          </p>
        </div>

        {/* Technical Accuracy */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Technical Accuracy</span>
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-white font-mono">{avgAccuracy}</span>
              <span className="text-xs text-slate-500 font-bold">/ 100</span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${avgAccuracy}%` }}></div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Evaluated by scanning response transcripts for crucial concepts, keyword density, and ideal answers.
          </p>
        </div>

        {/* Speech Confidence */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Speech Confidence</span>
            <Flame className="w-4 h-4 text-amber-400" />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-extrabold text-white font-mono">{avgConfidence}</span>
              <span className="text-xs text-slate-500 font-bold">/ 100</span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full" style={{ width: `${avgConfidence}%` }}></div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Measures structural pacing, certainty phrasing, vocabulary assertiveness, and continuous presentation.
          </p>
        </div>

        {/* AI Integrity Warning Gauge */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Integrity Status</span>
            <ShieldAlert className={`w-4 h-4 ${integrity.totalWarnings > 0 ? 'text-red-400' : 'text-slate-500'}`} />
          </div>
          <div className="space-y-1">
            <div className="flex items-baseline gap-1">
              <span className={`text-3xl font-extrabold font-mono ${integrity.totalWarnings > 0 ? 'text-red-400' : 'text-white'}`}>
                {integrity.totalWarnings}
              </span>
              <span className="text-xs text-slate-500 font-bold">Alerts</span>
            </div>
            <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full ${integrity.totalWarnings > 0 ? 'bg-red-500' : 'bg-slate-700'}`} 
                style={{ width: `${Math.min(100, integrity.totalWarnings * 20)}%` }}
              ></div>
            </div>
          </div>
          <p className="text-[11px] text-slate-500 leading-relaxed">
            Tracks user gaze deviations (looking away) and unauthorized secondary faces within the webcam boundary.
          </p>
        </div>

      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* QUESTION-BY-QUESTION TRANSCRIPT COLLAPSIBLE (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <FileText className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-slate-200">Question Evaluation Breakdown</h2>
          </div>

          <div className="space-y-3">
            {responses.map((res, index) => {
              const isExpanded = expandedIndex === index;
              return (
                <div
                  key={index}
                  className="bg-slate-900/30 border border-slate-800/80 rounded-xl overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setExpandedIndex(isExpanded ? null : index)}
                    className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="space-y-1 pr-4">
                      <span className="text-[10px] text-slate-500 font-bold font-mono uppercase tracking-wider block">Question {index + 1}</span>
                      <h3 className="text-sm font-bold text-white line-clamp-1">{res.question}</h3>
                    </div>
                    <div className="flex items-center gap-4 shrink-0">
                      <div className="flex gap-2">
                        <span className="text-xs font-semibold bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono border border-emerald-500/10">
                          Acc: {res.accuracyScore}%
                        </span>
                        <span className="text-xs font-semibold bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded font-mono border border-amber-500/10">
                          Conf: {res.confidenceScore}%
                        </span>
                      </div>
                      {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="p-5 border-t border-slate-800/50 bg-slate-950/20 space-y-4 text-xs leading-relaxed animate-fade-in">
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Full Question</span>
                        <p className="text-slate-300 font-medium text-xs leading-relaxed">{res.question}</p>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block font-mono">Your Spoken Answer Transcript</span>
                        <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-900 text-slate-300 font-mono text-[11px] leading-normal whitespace-pre-line">
                          "{res.userTranscript}"
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block font-mono">AI Evaluation & Recommendations</span>
                        <p className="text-slate-300 bg-sky-500/5 border border-sky-500/10 p-3 rounded-lg font-medium">
                          {res.feedback}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* SECURITY & INTEGRITY SYSTEM AUDIT LOGS (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <ShieldAlert className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-bold text-slate-200">Security Integrity Log</h2>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">Compliance Audit</span>
              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                integrity.totalWarnings > 0 ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              }`}>
                {integrity.totalWarnings > 0 ? 'NEEDS RE-EVALUATION' : 'PASSED'}
              </span>
            </div>

            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
              {integrity.details.map((detail, index) => (
                <div key={index} className="flex gap-2.5 items-start text-xs leading-normal">
                  <div className="mt-0.5 shrink-0 text-amber-500">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-slate-300 font-medium">{detail}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-900 text-[10px] text-slate-500 leading-relaxed">
              * Integrity tracking runs automatically during webcam activation to emulate physical testing conditions required by certified credential authorities.
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
