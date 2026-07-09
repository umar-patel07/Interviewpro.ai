/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { 
  Cpu, 
  BarChart4, 
  Video, 
  Sparkles,
  ShieldAlert,
  User,
  ExternalLink,
  BookOpen
} from 'lucide-react';
import { InterviewField, Difficulty, QuestionResponse, IntegrityReport, InterviewSession } from './types';
import FieldSelector from './components/FieldSelector';
import Dashboard from './components/Dashboard';
import InterviewPanel from './components/InterviewPanel';
import ReportPanel from './components/ReportPanel';

export default function App() {
  const [activeView, setActiveView] = useState<'dashboard' | 'field-selector' | 'interview' | 'report'>('dashboard');

  // Interview config parameters
  const [selectedField, setSelectedField] = useState<InterviewField>('Computer Engineering');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [questionCount, setQuestionCount] = useState<number>(3);
  
  // Resume state parameters
  const [resumeText, setResumeText] = useState<string>('');
  const [resumeFileName, setResumeFileName] = useState<string>('');

  // Active session parameters
  const [currentResponses, setCurrentResponses] = useState<QuestionResponse[]>([]);
  const [currentIntegrity, setCurrentIntegrity] = useState<IntegrityReport>({
    lookAwayCount: 0,
    secondPersonCount: 0,
    totalWarnings: 0,
    details: []
  });

  // Report visualization fallback values
  const [reportedField, setReportedField] = useState<InterviewField>('Computer Engineering');
  const [reportedDifficulty, setReportedDifficulty] = useState<Difficulty>('Medium');

  const handleStartInterview = () => {
    setActiveView('interview');
  };

  const handleInterviewComplete = (responses: QuestionResponse[], integrity: IntegrityReport) => {
    setCurrentResponses(responses);
    setCurrentIntegrity(integrity);
    setReportedField(selectedField);
    setReportedDifficulty(difficulty);
    setActiveView('report');
  };

  const handleViewHistoricalSession = (session: InterviewSession) => {
    // Transform history log structure to match report panel parameters
    const responses: QuestionResponse[] = session.questions.map(q => ({
      question: q.question,
      userTranscript: q.userTranscript,
      confidenceScore: q.confidenceScore,
      accuracyScore: q.accuracyScore,
      feedback: q.feedback
    }));

    setCurrentResponses(responses);
    setCurrentIntegrity(session.integrity);
    setReportedField(session.field);
    setReportedDifficulty(session.difficulty);
    setActiveView('report');
  };

  return (
    <div id="app-root" className="min-h-screen flex flex-col bg-[#0b0f19] text-slate-100">
      
      {/* PROFESSIONAL SLATE APPBAR */}
      <header className="border-b border-slate-800/80 bg-slate-900/30 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand Logo and Slogan */}
          <div className="flex items-center gap-2.5">
            <div className="bg-gradient-to-tr from-sky-500 to-sky-600 p-2 rounded-xl shadow-lg shadow-sky-500/15 border-t border-sky-400/20">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-tight text-white block">
                InterviewPro<span className="text-sky-500">.ai</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block -mt-0.5">
                AI COGNITIVE COACHING
              </span>
            </div>
          </div>

          {/* Interactive view switchers */}
          <div className="hidden md:flex items-center gap-1 bg-slate-950/40 p-1 rounded-xl border border-slate-850">
            <button
              id="nav-dashboard-tab"
              onClick={() => {
                if (activeView !== 'interview') setActiveView('dashboard');
              }}
              disabled={activeView === 'interview'}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeView === 'dashboard'
                  ? 'bg-slate-900 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 disabled:opacity-30'
              }`}
            >
              Analytics Dashboard
            </button>
            <button
              id="nav-simulator-tab"
              onClick={() => {
                if (activeView !== 'interview') setActiveView('field-selector');
              }}
              disabled={activeView === 'interview'}
              className={`px-4 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
                activeView === 'field-selector'
                  ? 'bg-slate-900 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 disabled:opacity-30'
              }`}
            >
              Simulator Launcher
            </button>
          </div>

          {/* User profile identifier and credentials status */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <span className="text-xs font-bold text-slate-300 block">umarpatelog</span>
              <span className="text-[10px] text-slate-500 font-medium block">Enterprise Tier</span>
            </div>
            <div className="w-9 h-9 rounded-xl bg-slate-850 border border-slate-800 flex items-center justify-center text-slate-300">
              <User className="w-4 h-4" />
            </div>
          </div>

        </div>
      </header>

      {/* VIEW CONDITIONAL CANVAS */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {activeView === 'dashboard' && (
          <Dashboard
            onStartNew={() => setActiveView('field-selector')}
            onViewSession={handleViewHistoricalSession}
          />
        )}

        {activeView === 'field-selector' && (
          <FieldSelector
            selectedField={selectedField}
            setSelectedField={setSelectedField}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            questionCount={questionCount}
            setQuestionCount={setQuestionCount}
            onStart={handleStartInterview}
            resumeText={resumeText}
            setResumeText={setResumeText}
            resumeFileName={resumeFileName}
            setResumeFileName={setResumeFileName}
          />
        )}

        {activeView === 'interview' && (
          <InterviewPanel
            field={selectedField}
            difficulty={difficulty}
            questionCount={questionCount}
            onComplete={handleInterviewComplete}
            onCancel={() => setActiveView('dashboard')}
            resumeText={resumeText}
          />
        )}

        {activeView === 'report' && (
          <ReportPanel
            field={reportedField}
            difficulty={reportedDifficulty}
            responses={currentResponses}
            integrity={currentIntegrity}
            onRestart={() => setActiveView('dashboard')}
          />
        )}

      </main>

      {/* SUBTLE FOOTER SYSTEM SUMMARY */}
      <footer className="border-t border-slate-900 bg-slate-950/20 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
            <span>InterviewPro.ai Certification Hub</span>
            <span>•</span>
            <span>Ref: {new Date().getFullYear()} SECURE_COMPLIANCE</span>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
            <span className="flex items-center gap-1 text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
              Secure Database Online
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
