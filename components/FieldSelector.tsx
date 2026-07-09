/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Cpu, 
  Brain, 
  Palette, 
  Zap, 
  Coins, 
  BarChart, 
  HeartPulse, 
  Users, 
  Settings, 
  Building2,
  ChevronRight,
  Sparkles,
  Layers,
  Clock,
  Upload,
  FileText,
  Trash2,
  FileUp,
  ClipboardList,
  CheckCircle2
} from 'lucide-react';
import { InterviewField, Difficulty } from '../types';

interface FieldSelectorProps {
  selectedField: InterviewField;
  setSelectedField: (field: InterviewField) => void;
  difficulty: Difficulty;
  setDifficulty: (diff: Difficulty) => void;
  questionCount: number;
  setQuestionCount: (count: number) => void;
  onStart: () => void;
  resumeText: string;
  setResumeText: (text: string) => void;
  resumeFileName: string;
  setResumeFileName: (name: string) => void;
}

const FIELDS: { field: InterviewField; desc: string; icon: React.ReactNode; color: string }[] = [
  {
    field: 'Computer Engineering',
    desc: 'Systems, software architecture, data structures & algorithms.',
    icon: <Cpu className="w-5 h-5" />,
    color: 'from-blue-500/20 to-blue-600/5 hover:border-blue-500/50'
  },
  {
    field: 'AI/ML Specialization',
    desc: 'Neural networks, NLP, LLMs, computer vision, data pipelines.',
    icon: <Brain className="w-5 h-5" />,
    color: 'from-purple-500/20 to-purple-600/5 hover:border-purple-500/50'
  },
  {
    field: 'UI/UX Design',
    desc: 'Interaction design, user research, wireframing, layout aesthetics.',
    icon: <Palette className="w-5 h-5" />,
    color: 'from-pink-500/20 to-pink-600/5 hover:border-pink-500/50'
  },
  {
    field: 'Electronics Engineering',
    desc: 'Embedded circuits, microcontrollers, VLSI, analog signal processing.',
    icon: <Zap className="w-5 h-5" />,
    color: 'from-amber-500/20 to-amber-600/5 hover:border-amber-500/50'
  },
  {
    field: 'Finance & Banking',
    desc: 'Quantitative analysis, portfolio valuation, commercial banking core.',
    icon: <Coins className="w-5 h-5" />,
    color: 'from-emerald-500/20 to-emerald-600/5 hover:border-emerald-500/50'
  },
  {
    field: 'Marketing & Strategy',
    desc: 'Brand metrics, user acquisition funnel, conversion rate optimization.',
    icon: <BarChart className="w-5 h-5" />,
    color: 'from-rose-500/20 to-rose-600/5 hover:border-rose-500/50'
  },
  {
    field: 'Healthcare & Medicine',
    desc: 'Clinical standards, diagnostics, biostatistics, digital health tools.',
    icon: <HeartPulse className="w-5 h-5" />,
    color: 'from-red-500/20 to-red-600/5 hover:border-red-500/50'
  },
  {
    field: 'Human Resources',
    desc: 'Talent sourcing, behavioral assessment, conflict resolution policies.',
    icon: <Users className="w-5 h-5" />,
    color: 'from-teal-500/20 to-teal-600/5 hover:border-teal-500/50'
  },
  {
    field: 'Mechanical Engineering',
    desc: 'Thermodynamics, fluid mechanics, CAD design, material stresses.',
    icon: <Settings className="w-5 h-5" />,
    color: 'from-orange-500/20 to-orange-600/5 hover:border-orange-500/50'
  },
  {
    field: 'Civil Engineering',
    desc: 'Structural calculations, concrete mixes, logistics, environmental code.',
    icon: <Building2 className="w-5 h-5" />,
    color: 'from-indigo-500/20 to-indigo-600/5 hover:border-indigo-500/50'
  }
];

export default function FieldSelector({
  selectedField,
  setSelectedField,
  difficulty,
  setDifficulty,
  questionCount,
  setQuestionCount,
  onStart,
  resumeText,
  setResumeText,
  resumeFileName,
  setResumeFileName
}: FieldSelectorProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showPasteArea, setShowPasteArea] = useState(false);
  const [resumeUploadMethod, setResumeUploadMethod] = useState<'paste' | 'upload'>('paste');
  const [pasteText, setPasteText] = useState(resumeText || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileRead = (file: File) => {
    setResumeFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      setResumeText(text || '');
    };
    reader.readAsText(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileRead(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileRead(file);
    }
  };

  const handleClearResume = () => {
    setResumeText('');
    setResumeFileName('');
    setPasteText('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handlePasteSubmit = () => {
    if (pasteText.trim()) {
      setResumeText(pasteText);
      setResumeFileName('Pasted_Resume_Text.txt');
      setShowPasteArea(false);
    }
  };

  return (
    <div id="field-selector-root" className="space-y-8 max-w-4xl mx-auto py-4">
      {/* Welcome Banner */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 md:p-8 relative overflow-hidden backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Sparkles className="w-3 h-3" /> Professional Interview Coach
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-white">
              Launch Your Mock Interview Simulation
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Configure your specific domain focus, preferred difficulty thresholds, and test parameters.
              Our Gemini-powered AI engine will generate tailor-made scenario-based questions in real time.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Field Grid */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-5 h-5 text-sky-400" />
            <h2 className="text-lg font-semibold text-slate-200">Select Core Field Focus</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FIELDS.map((item) => {
              const isSelected = selectedField === item.field;
              return (
                <button
                  key={item.field}
                  id={`field-card-${item.field.replace(/\s+/g, '-').toLowerCase()}`}
                  onClick={() => setSelectedField(item.field)}
                  className={`p-4 rounded-xl text-left border transition-all duration-200 flex items-start gap-4 bg-gradient-to-br ${item.color} ${
                    isSelected
                      ? 'border-sky-500 bg-sky-950/20 shadow-lg shadow-sky-500/5 ring-1 ring-sky-500/30'
                      : 'border-slate-800 bg-slate-900/40 hover:bg-slate-900/80 hover:border-slate-700'
                  }`}
                >
                  <div className={`p-2.5 rounded-lg border transition-colors ${
                    isSelected
                      ? 'bg-sky-500/20 border-sky-400/30 text-sky-400'
                      : 'bg-slate-800/80 border-slate-700/60 text-slate-400'
                  }`}>
                    {item.icon}
                  </div>
                  <div className="space-y-1">
                    <h3 className={`text-sm font-semibold transition-colors ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                      {item.field}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                      {item.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Configuration Panel */}
        <div className="space-y-6">
          {/* Difficulty Selection */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-300">Set Difficulty Level</h2>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['Easy', 'Medium', 'Hard'] as Difficulty[]).map((level) => {
                const isSelected = difficulty === level;
                return (
                  <button
                    key={level}
                    id={`diff-btn-${level.toLowerCase()}`}
                    onClick={() => setDifficulty(level)}
                    className={`py-3 rounded-lg border text-xs font-semibold tracking-wider uppercase transition-all ${
                      isSelected
                        ? 'border-sky-500 bg-sky-500/10 text-sky-400 shadow-md shadow-sky-500/5'
                        : 'border-slate-800 bg-slate-900/40 text-slate-400 hover:bg-slate-800/40 hover:border-slate-700'
                    }`}
                  >
                    {level}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Count */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-400" />
              <h2 className="text-sm font-semibold text-slate-300">Question Volume</h2>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span>Select Target Count</span>
                <span className="font-mono text-white bg-slate-800 px-2 py-0.5 rounded font-bold">
                  {questionCount} Questions
                </span>
              </div>
              <input
                type="range"
                id="question-count-slider"
                min="1"
                max="10"
                step="1"
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-500"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                <span>1 Q</span>
                <span>5 Q</span>
                <span>10 Q</span>
              </div>
            </div>
          </div>

          {/* Resume Upload Box */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileUp className="w-4 h-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-slate-300">Add Your Resume for AI Tailoring</h2>
              </div>
              <span className="text-[10px] text-sky-400 font-bold bg-sky-950/40 px-2 py-0.5 rounded border border-sky-500/10 uppercase">
                Best Feature
              </span>
            </div>

            <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 space-y-4">
              {resumeFileName ? (
                <div className="bg-slate-950/60 rounded-lg p-3 border border-sky-500/20 flex items-center justify-between animate-fade-in">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <FileText className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-200 truncate pr-1">
                        {resumeFileName}
                      </p>
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3" /> Ready for AI tailoring
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleClearResume}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0"
                    title="Remove Resume"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {/* Option Tabs */}
                  <div className="grid grid-cols-2 gap-2 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setResumeUploadMethod('paste');
                        setShowPasteArea(true);
                      }}
                      className={`py-1.5 px-3 text-xs font-medium rounded-md transition-all cursor-pointer ${
                        resumeUploadMethod === 'paste'
                          ? 'bg-sky-500 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Paste Text (Any Format)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResumeUploadMethod('upload');
                        setShowPasteArea(false);
                      }}
                      className={`py-1.5 px-3 text-xs font-medium rounded-md transition-all cursor-pointer ${
                        resumeUploadMethod === 'upload'
                          ? 'bg-sky-500 text-white shadow'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Upload .txt / .md File
                    </button>
                  </div>

                  {resumeUploadMethod === 'paste' ? (
                    <div className="space-y-3 animate-fade-in">
                      <p className="text-[10px] text-slate-400 leading-normal">
                        Copy and paste your resume text, LinkedIn profile, or professional bio below. Recommended for <strong>PDF and Word</strong> files.
                      </p>
                      <textarea
                        value={pasteText}
                        onChange={(e) => setPasteText(e.target.value)}
                        placeholder="Paste your resume content here..."
                        className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
                        rows={5}
                      />
                      <div className="flex justify-end gap-2 text-[10px]">
                        <button
                          type="button"
                          onClick={handlePasteSubmit}
                          disabled={!pasteText.trim()}
                          className="px-3.5 py-1.5 rounded bg-sky-500 hover:bg-sky-400 disabled:opacity-40 disabled:hover:bg-sky-500 text-white font-bold cursor-pointer transition-all"
                        >
                          Save & Apply Resume
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      className={`border border-dashed rounded-xl p-5 text-center transition-all animate-fade-in ${
                        isDragging
                          ? 'border-sky-500 bg-sky-950/20'
                          : 'border-slate-800 bg-slate-950/10 hover:border-slate-700 hover:bg-slate-900/20'
                      }`}
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".txt,.md"
                        className="hidden"
                      />
                      <div className="space-y-2.5">
                        <div className="flex justify-center">
                          <Upload className="w-7 h-7 text-slate-500" />
                        </div>
                        <div className="space-y-1">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs font-bold text-sky-400 hover:text-sky-300 underline cursor-pointer"
                          >
                            Upload .txt or .md file
                          </button>
                          <p className="text-[10px] text-slate-500">
                            or drag & drop here
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Start CTA Button */}
          <button
            id="start-interview-cta"
            onClick={onStart}
            className="w-full mt-4 bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white font-medium py-4 px-6 rounded-xl transition-all shadow-lg shadow-sky-500/15 flex items-center justify-center gap-2 group cursor-pointer border-t border-sky-400/20 active:translate-y-[1px]"
          >
            Start Mock Interview
            <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </button>

          {/* Compliance Card */}
          <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-4 text-xs text-slate-500 leading-relaxed space-y-2">
            <div className="flex items-center gap-1.5 text-slate-400 font-medium">
              <span>🔒 AI Integrity Enabled</span>
            </div>
            <p>
              This interview uses intelligent real-time face tracking. Ensure you are in a quiet, well-lit environment, and looking at the webcam directly.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
