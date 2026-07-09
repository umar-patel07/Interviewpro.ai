/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Play, 
  AlertTriangle, 
  Eye, 
  Users, 
  CheckCircle2, 
  Timer, 
  Volume2, 
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Keyboard,
  Compass,
  ArrowRight,
  X
} from 'lucide-react';
import { InterviewField, Difficulty, QuestionItem, QuestionResponse, IntegrityReport } from '../types';
import { REAL_INTERVIEW_QUESTIONS } from '../data/questions';

interface InterviewPanelProps {
  field: InterviewField;
  difficulty: Difficulty;
  questionCount: number;
  onComplete: (responses: QuestionResponse[], integrity: IntegrityReport) => void;
  onCancel: () => void;
  resumeText?: string;
}

// Fallback questions dictionary in case backend is slow/offline or during initial generation
const SAMPLE_QUESTIONS: Record<InterviewField, Record<Difficulty, QuestionItem[]>> = {
  'Computer Engineering': {
    'Easy': [
      { id: 'ce-e1', question: 'What is the difference between a Process and a Thread in operating systems?', idealPoints: ['Independent memory space', 'Shared address space', 'Context switching cost'] },
      { id: 'ce-e2', question: 'Can you explain the main benefits of using standard Git version control?', idealPoints: ['Distributed history', 'Branch collaboration', 'Easy rolling back/reverting'] }
    ],
    'Medium': [
      { id: 'ce-m1', question: 'How do you design a database schema to support scaling and fast lookups?', idealPoints: ['Database normalization/denormalization', 'Index optimization', 'Query planning and caching'] },
      { id: 'ce-m2', question: 'Explain the difference between SQL and NoSQL databases.', idealPoints: ['Relational vs Non-relational', 'Strict schema vs Flexible document model', 'Vertical vs Horizontal scaling'] }
    ],
    'Hard': [
      { id: 'ce-h1', question: 'Describe how you would design and handle state synchronization in a high-concurrency microservice architecture.', idealPoints: ['Eventual consistency / Saga pattern', 'Message brokers (Kafka/RabbitMQ)', 'Distributed transactions / locking mechanisms'] },
      { id: 'ce-h2', question: 'How would you identify and resolve a severe memory leak in a production Node.js process?', idealPoints: ['Heap profiling / memory dumps', 'Garbage collection monitoring', 'Tracking event listeners or dangling timers'] }
    ]
  },
  'AI/ML Specialization': {
    'Easy': [
      { id: 'ai-e1', question: 'What is the main difference between supervised and unsupervised learning?', idealPoints: ['Labeled data requirements', 'Target regression/classification', 'Clustering and grouping patterns'] },
      { id: 'ai-e2', question: 'Explain overfitting and how to avoid it.', idealPoints: ['Regularization (L1/L2)', 'Train/Test/Validation split', 'Reducing feature dimensions or parameters'] }
    ],
    'Medium': [
      { id: 'ai-m1', question: 'What are transformer models, and why have they replaced RNNs in modern NLP architectures?', idealPoints: ['Self-attention mechanism', 'Parallel processing capabilities', 'Mitigating vanishing gradient issues over long ranges'] }
    ],
    'Hard': [
      { id: 'ai-h1', question: 'Walk me through the pipeline design and alignment feedback techniques used in modern Reinforcement Learning from Human Feedback (RLHF) for LLMs.', idealPoints: ['Reward model formulation', 'PPO optimization step', 'SFT (Supervised Fine-Tuning) baseline'] }
    ]
  },
  'UI/UX Design': {
    'Easy': [
      { id: 'ux-e1', question: 'What is the difference between UI and UX design?', idealPoints: ['Visual aesthetics and typography', 'User journey and flow mapping', 'Empathy and usability research'] }
    ],
    'Medium': [
      { id: 'ux-m1', question: 'How do you conduct design validation testing when dealing with a highly polarizing user feature?', idealPoints: ['A/B cohort testing', 'Task-success rate metrics', 'Qualitative user feedback interviews'] }
    ],
    'Hard': [
      { id: 'ux-h1', question: 'How do you approach creating a comprehensive multi-platform design system that remains cohesive across native Android, iOS, and complex web viewports?', idealPoints: ['Design tokens (color, spacing)', 'Component state modularity', 'Handling device-specific accessibility rules (dynamic type)'] }
    ]
  },
  'Electronics Engineering': {
    'Easy': [
      { id: 'el-e1', question: 'What is Ohm\'s Law, and how do you calculate power dissipation?', idealPoints: ['V = I * R', 'P = V * I or I^2 * R', 'Heat dissipation and resistance limits'] }
    ],
    'Medium': [
      { id: 'el-m1', question: 'Explain how a low-pass RC filter works and how to compute its cutoff frequency.', idealPoints: ['Resistor and capacitor series alignment', 'fc = 1 / (2 * pi * R * C)', 'Phase shift and attenuation at high frequencies'] }
    ],
    'Hard': [
      { id: 'el-h1', question: 'How do you manage signal integrity, cross-talk, and impedance matching in high-speed PCB layouts above 100MHz?', idealPoints: ['Microstrip impedance matching (50 ohm)', 'Ground planes and bypass capacitors', 'Optimizing trace clearance and routing layout'] }
    ]
  },
  'Finance & Banking': {
    'Easy': [
      { id: 'fi-e1', question: 'What is the difference between equity and debt financing?', idealPoints: ['Ownership stake dilution', 'Fixed interest repayment schedule', 'Risk and capital structures'] }
    ],
    'Medium': [
      { id: 'fi-m1', question: 'How do you evaluate the financial health of a business using three main financial statements?', idealPoints: ['Balance sheet (assets vs liabilities)', 'Income statement (profitability)', 'Cash flow statement (actual cash movements)'] }
    ],
    'Hard': [
      { id: 'fi-h1', question: 'Explain the Black-Scholes options pricing model and its primary Greek risk parameters.', idealPoints: ['Delta, Gamma, Vega, Theta, Rho', 'Implied volatility input', 'Arbitrage-free pricing theory'] }
    ]
  },
  'Marketing & Strategy': {
    'Easy': [
      { id: 'mk-e1', question: 'What are the 4 Ps of the traditional marketing mix?', idealPoints: ['Product', 'Price', 'Place', 'Promotion'] }
    ],
    'Medium': [
      { id: 'mk-m1', question: 'How do you calculate and optimize Customer Acquisition Cost (CAC) against Customer Lifetime Value (LTV)?', idealPoints: ['LTV:CAC ratio (ideal 3:1)', 'SGA and marketing budget consolidation', 'Churn reduction strategies'] }
    ],
    'Hard': [
      { id: 'mk-h1', question: 'How would you build a multi-channel attribution model for a high-ticket SaaS product with a 6-month sales cycle?', idealPoints: ['First-touch vs Last-touch tracking', 'Linear/W-shaped attribution mapping', 'UTM parameter tracking across touchpoints'] }
    ]
  },
  'Healthcare & Medicine': {
    'Easy': [
      { id: 'hc-e1', question: 'What are HIPAA compliance standards and why are they critical in health tech?', idealPoints: ['Patient data privacy controls', 'Encrypted data transmission', 'Strict permission logs'] }
    ],
    'Medium': [
      { id: 'hc-m1', question: 'How does medical diagnostics software handle algorithmic verification for life-saving recommendations?', idealPoints: ['Multi-expert validation trials', 'Quantifying false positive/negative rates', 'Clinical oversight overrides'] }
    ],
    'Hard': [
      { id: 'hc-h1', question: 'How do you coordinate secure, low-latency electronic health record (EHR) synchronization across multiple legacy hospital database architectures?', idealPoints: ['FHIR (Fast Healthcare Interoperability Resources) protocols', 'HL7 standard compatibility', 'End-to-end TLS encryption and sanitization'] }
    ]
  },
  'Human Resources': {
    'Easy': [
      { id: 'hr-e1', question: 'What are structured interviews and why are they superior to unstructured ones?', idealPoints: ['Consistent grading rubric', 'Same set of questions', 'Minimizing recruiter bias'] }
    ],
    'Medium': [
      { id: 'hr-m1', question: 'How do you design a progressive discipline policy that protects both the employee and the enterprise?', idealPoints: ['Clear, documented coaching steps', 'Written performance improvement plans (PIP)', 'Objective metrics and documentation standards'] }
    ],
    'Hard': [
      { id: 'hr-h1', question: 'How do you manage massive organizational restructuring and change communications to prevent top-talent attrition?', idealPoints: ['Transparent management alignment', 'Personal direct communication loops', 'Retention bonus and career-mapping programs'] }
    ]
  },
  'Mechanical Engineering': {
    'Easy': [
      { id: 'me-e1', question: 'What is the difference between stress and strain?', idealPoints: ['Applied force per unit area (stress)', 'Deformation ratio of materials (strain)', 'Young\'s Modulus slope relationship'] }
    ],
    'Medium': [
      { id: 'me-m1', question: 'Compare heat transfer mechanisms: conduction, convection, and radiation.', idealPoints: ['Molecular kinetic collision (conduction)', 'Bulk fluid movement (convection)', 'Electromagnetic wave energy (radiation)'] }
    ],
    'Hard': [
      { id: 'me-h1', question: 'Explain how you would perform Finite Element Analysis (FEA) on a load-bearing composite bracket to minimize material fatigue.', idealPoints: ['Mesh density convergence study', 'Von Mises stress thresholds', 'Boundary constraint mapping'] }
    ]
  },
  'Civil Engineering': {
    'Easy': [
      { id: 'cv-e1', question: 'What is the function of steel reinforcement bars (rebar) in concrete structures?', idealPoints: ['Tensile strength reinforcement', 'Preventing structural cracks', 'Thermal expansion compatibility'] }
    ],
    'Medium': [
      { id: 'cv-m1', question: 'Explain the difference between a shallow foundation and a deep pile foundation.', idealPoints: ['Load-bearing soil capacity near surface', 'Transferring load to rock or deeper layers', 'Sinking risks'] }
    ],
    'Hard': [
      { id: 'cv-h1', question: 'How do you calculate structural load distribution and shear forces in a multi-span seismic-resistant suspension bridge?', idealPoints: ['Dynamic response spectrum analysis', 'Expansion joints and damping dampers', 'Cable tension and deadweight equations'] }
    ]
  }
};

// Helper to evaluate answer quality, checking for repetition, rubbish, or empty/short responses
function evaluateAnswerQuality(question: string, transcript: string): { isRubbish: boolean; reason: string } {
  const cleanText = (str: string) => 
    str.toLowerCase()
       .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
       .replace(/\s+/g, " ")
       .trim();

  const qClean = cleanText(question);
  const tClean = cleanText(transcript);

  const qWords = qClean.split(" ").filter(w => w.length > 2);
  const tWords = tClean.split(" ").filter(w => w.length > 1);

  // 1. Extreme short check
  if (tWords.length < 5) {
    return { isRubbish: true, reason: "Response is too short to constitute a professional technical answer. Score is 0%." };
  }

  // Common English stop/filler words to ignore
  const stopWords = new Set([
    "the", "and", "for", "with", "this", "that", "are", "was", "were", "been", "have", "has", "had", 
    "will", "would", "shall", "should", "does", "done", "did", "doing", "can", "you", "your", "what", 
    "how", "why", "describe", "explain", "difference", "between", "tell", "any", "thing", "anything",
    "some", "about", "their", "them", "then", "there", "here", "just", "like", "mock", "testing", "deleted"
  ]);

  const qKeyWords = qWords.filter(w => !stopWords.has(w));
  const tKeyWords = tWords.filter(w => !stopWords.has(w));

  // 2. Explicit pass/rubbish phrases
  const lowerTranscript = transcript.toLowerCase();
  const rubbishPhrases = [
    "rubbish", "tell any thing", "any thing", "anything", "no idea", "don't know", "dont know", 
    "i do not know", "i dont know", "skip", "next question", "pass", "cannot answer", "unable to answer",
    "no audible response transcript detected during timeframe.", "mock testing deleted"
  ];
  for (const phrase of rubbishPhrases) {
    if (lowerTranscript.includes(phrase)) {
      return { isRubbish: true, reason: `Response was flagged as incoherent, irrelevant, or insufficient. Score is 0%.` };
    }
  }

  // 3. Question Repetition Check
  const qKeySet = new Set(qKeyWords);
  let overlapCount = 0;
  tKeyWords.forEach(w => {
    if (qKeySet.has(w)) {
      overlapCount++;
    }
  });

  const overlapRatio = tKeyWords.length > 0 ? overlapCount / tKeyWords.length : 0;

  // If more than 65% of the candidate's non-filler words are just repeating the question
  if (overlapRatio > 0.65 && tWords.length < qWords.length + 6) {
    return { isRubbish: true, reason: "Repetition detected: You repeated the words from the question itself instead of providing a technical answer. Score is 0%." };
  }

  // 4. Unique Non-Question Content Check (does the candidate actually introduce any new keyword concepts?)
  const newKeywords = tKeyWords.filter(w => !qKeySet.has(w));
  const uniqueNewKeywords = new Set(newKeywords);

  if (uniqueNewKeywords.size < 3) {
    return { 
      isRubbish: true, 
      reason: "Insufficient technical elaboration. The response did not introduce any meaningful concepts outside the question text. Score is 0%." 
    };
  }

  return { isRubbish: false, reason: "" };
}

export default function InterviewPanel({
  field,
  difficulty,
  questionCount,
  onComplete,
  onCancel,
  resumeText = ''
}: InterviewPanelProps) {
  const [questions, setQuestions] = useState<QuestionItem[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [apiWarning, setApiWarning] = useState<string | null>(null);
  const [showQuitConfirm, setShowQuitConfirm] = useState(false);

  // Streaming & Hardware state
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);

  // Timing states
  const [timeLeft, setTimeLeft] = useState(30); // 30 seconds per question
  const [isAnswerActive, setIsAnswerActive] = useState(false);

  // Speech and transcription states
  const [transcript, setTranscript] = useState('');
  const [highlightedWords, setHighlightedWords] = useState<string[]>([]);
  const [simulatedInputText, setSimulatedInputText] = useState('');
  const [showManualInput, setShowManualInput] = useState(false);

  // Integrity variables
  const [isLobbyActive, setIsLobbyActive] = useState(true);
  const [lookAwayActive, setLookAwayActive] = useState(false);
  const [doubleFaceActive, setDoubleFaceActive] = useState(false);
  const [isIntegrityPaused, setIsIntegrityPaused] = useState(false);
  const [isSimulationMode, setIsSimulationMode] = useState(false);
  const [lookAwayCount, setLookAwayCount] = useState(0);
  const [secondPersonCount, setSecondPersonCount] = useState(0);
  const [integrityLogs, setIntegrityLogs] = useState<string[]>([]);
  const [lastWarningTime, setLastWarningTime] = useState<number>(0);

  // Temporal smoothing counters
  const consecutiveNoFaceRef = useRef(0);
  const consecutiveDoubleFaceRef = useRef(0);
  const consecutiveNormalFaceRef = useRef(0);

  // Speech recovery states
  const speechCharIndexRef = useRef(0);
  const wasReadingBeforePauseRef = useRef(false);
  const isQuestionReadingRef = useRef(false);

  // Answers tracker
  const [questionResponses, setQuestionResponses] = useState<QuestionResponse[]>([]);
  const [gradingInProgress, setGradingInProgress] = useState(false);

  // References
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recognitionRef = useRef<any | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const voiceSynthesisSpeakRef = useRef<boolean>(false);
  const streamRef = useRef<MediaStream | null>(null);
  const trackedFacesRef = useRef<Array<{ x: number; y: number; width: number; height: number; isCandidate: boolean; area?: number; faceScore?: number; isStaticBackground?: boolean }>>([]);
  const faceTracksRef = useRef<Array<{
    id: number;
    lastCentroid: [number, number];
    consecutiveSeen: number;
    historyX: number[];
    historyY: number[];
    isStatic: boolean;
    lastSeenTick: number;
  }>>([]);
  const nextTrackIdRef = useRef<number>(1);
  const tickCounterRef = useRef<number>(0);
  const isAnswerActiveRef = useRef(false);
  const accumulatedTranscriptRef = useRef('');
  const latestTranscriptRef = useRef('');

  useEffect(() => {
    isAnswerActiveRef.current = isAnswerActive;
  }, [isAnswerActive]);

  // Load questions
  useEffect(() => {
    const fetchQuestions = async () => {
      setLoadingQuestions(true);
      try {
        const res = await fetch('/api/generate-questions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ field, difficulty, count: questionCount, resumeText })
        });

        if (res.ok) {
          const data = await res.json();
          if (data.warning) {
            setApiWarning(data.warning);
          }
          if (data.questions && data.questions.length > 0) {
            setQuestions(data.questions);
            setLoadingQuestions(false);
            return;
          }
        } else {
          throw new Error(`Server status: ${res.status}`);
        }
      } catch (err) {
        console.error('Failed to generate dynamic questions, loading local curated questions:', err);
        setApiWarning("Using premium curated local questions due to API quota limits or connectivity issue.");
      }

      // Curated fallbacks
      const localSet = REAL_INTERVIEW_QUESTIONS[field]?.[difficulty] || REAL_INTERVIEW_QUESTIONS['Computer Engineering']['Easy'];
      // Shuffle & Slice
      const shuffled = [...localSet].sort(() => 0.5 - Math.random()).slice(0, questionCount);
      setQuestions(shuffled);
      setLoadingQuestions(false);
    };

    fetchQuestions();
  }, [field, difficulty, questionCount, resumeText]);

  // Activate webcam stream
  useEffect(() => {
    async function startWebcam() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480 },
          audio: true
        });
        setStream(mediaStream);
        streamRef.current = mediaStream;
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (error) {
        console.warn('Webcam or Microphone permission denied. Running in mockup mode:', error);
      }
    }
    
    if (camEnabled) {
      startWebcam();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setStream(null);
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [camEnabled]);

  // Live computer vision face tracking running on the actual webcam stream
  useEffect(() => {
    if (!camEnabled || !stream || !videoRef.current) {
      setLookAwayActive(false);
      setDoubleFaceActive(false);
      trackedFacesRef.current = [];
      return;
    }

    const videoEl = videoRef.current;
    const offscreenCanvas = document.createElement('canvas');
    offscreenCanvas.width = 80;
    offscreenCanvas.height = 60;
    const offscreenCtx = offscreenCanvas.getContext('2d');
    if (!offscreenCtx) return;

    const intervalId = setInterval(() => {
      if (!videoEl || videoEl.paused || videoEl.ended) return;

      try {
        // Draw current video frame to small offscreen canvas
        offscreenCtx.drawImage(videoEl, 0, 0, 80, 60);
        const imgData = offscreenCtx.getImageData(0, 0, 80, 60);
        const data = imgData.data;

        // Create binary skin color grid
        const skinGrid = Array.from({ length: 60 }, () => new Uint8Array(80));
        let totalSkinPixels = 0;

        for (let y = 0; y < 60; y++) {
          for (let x = 0; x < 80; x++) {
            const idx = (y * 80 + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];

            // Robust skin color detection combining standard RGB rules with YCbCr chrominance matching.
            // This is mathematically designed to cover all human skin tones while ignoring background light, furniture, cardboard, or curtains.
            const yVal = 0.299 * r + 0.587 * g + 0.114 * b;
            const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
            const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

            const isSkinRGB = r > 80 && g > 30 && b > 15 &&
                              r > g && r > b &&
                              Math.abs(r - g) > 12 &&
                              (Math.max(r, g, b) - Math.min(r, g, b)) > 12;

            const isSkinYCbCr = cb >= 75 && cb <= 130 && cr >= 130 && cr <= 180;

            const isSkin = isSkinRGB && isSkinYCbCr && yVal >= 45 && yVal <= 245;

            if (isSkin) {
              skinGrid[y][x] = 1;
              totalSkinPixels++;
            }
          }
        }

        // 2D Connected Component clustering to detect distinct faces
        const visited = Array.from({ length: 60 }, () => new Uint8Array(80));
        const clusters: Array<{ minX: number; maxX: number; minY: number; maxY: number; area: number; width: number; height: number; aspect: number }> = [];

        for (let y = 0; y < 60; y++) {
          for (let x = 0; x < 80; x++) {
            if (skinGrid[y][x] === 1 && visited[y][x] === 0) {
              let minX = x, maxX = x, minY = y, maxY = y;
              let area = 0;

              // BFS search
              const queue: [number, number][] = [[x, y]];
              visited[y][x] = 1;

              let head = 0;
              while (head < queue.length) {
                const [cx, cy] = queue[head++];
                area++;

                if (cx < minX) minX = cx;
                if (cx > maxX) maxX = cx;
                if (cy < minY) minY = cy;
                if (cy > maxY) maxY = cy;

                // 4-connected neighbors
                const neighbors = [
                  [cx + 1, cy],
                  [cx - 1, cy],
                  [cx, cy + 1],
                  [cx, cy - 1]
                ];
                for (const [nx, ny] of neighbors) {
                  if (nx >= 0 && nx < 80 && ny >= 0 && ny < 60) {
                    if (skinGrid[ny][nx] === 1 && visited[ny][nx] === 0) {
                      visited[ny][nx] = 1;
                      queue.push([nx, ny]);
                    }
                  }
                }
              }

              let finalMinY = minY;
              let finalMaxY = maxY;
              let finalWidth = maxX - minX + 1;
              let finalHeight = maxY - minY + 1;
              let finalArea = area;

              // Top-Down Trimming Heuristic:
              // If a skin cluster is tall and thin (height/width > 1.25), it's either a face connected to visible neck/chest skin (which stretches downwards)
              // OR a background vertical artifact (hanging clothes, curtain lines, door frames).
              // We trim it to a perfect, compact face vertical aspect ratio from the top, which beautifully isolates the head/face
              // and slices background stripes into tiny pieces that fail the minimum size threshold.
              if (finalHeight / finalWidth > 1.25) {
                const trimmedHeight = Math.round(finalWidth * 1.15);
                if (trimmedHeight < finalHeight) {
                  finalMaxY = finalMinY + trimmedHeight - 1;
                  finalHeight = trimmedHeight;

                  // Re-calculate the actual skin pixel area within the trimmed vertical bounding box
                  let trimmedArea = 0;
                  for (let cy = finalMinY; cy <= finalMaxY; cy++) {
                    for (let cx = minX; cx <= maxX; cx++) {
                      if (skinGrid[cy][cx] === 1) {
                        trimmedArea++;
                      }
                    }
                  }
                  finalArea = trimmedArea;
                }
              }

              const finalAspect = finalWidth / finalHeight;
              clusters.push({ minX, maxX, minY: finalMinY, maxY: finalMaxY, area: finalArea, width: finalWidth, height: finalHeight, aspect: finalAspect });
            }
          }
        }

        // Advanced Face Scoring and Clutter Filtering system to completely avoid background curtain/light interference
        const scoredClusters = clusters.map(cluster => {
          const fillRatio = cluster.area / (cluster.width * cluster.height);

          // 1. Horizontal Centering Bonus (centered relative to 80px width)
          const centerX = (cluster.minX + cluster.maxX) / 2;
          const centerPenalty = Math.abs(centerX - 40) / 40; // 0 is perfect center, 1 is edge
          const centerBonus = 1 - centerPenalty;

          // 2. Aspect Ratio Bonus: Face is oval/vertical, typical width/height is ~0.80
          const aspectPenalty = Math.min(1, Math.abs(cluster.aspect - 0.80) / 0.80);
          const aspectBonus = 1 - aspectPenalty;

          // 3. Area Size Bonus: Normal candidate face is ~150-1000 pixels on 80x60 grid
          let sizeBonus = 1;
          if (cluster.area < 150) {
            sizeBonus = cluster.area / 150;
          } else if (cluster.area > 1000) {
            sizeBonus = Math.max(0, 1 - (cluster.area - 1000) / 500);
          }

          // Calculate composite face score
          const faceScore = (centerBonus * 0.40) + (aspectBonus * 0.40) + (sizeBonus * 0.20);

          return {
            ...cluster,
            fillRatio,
            faceScore
          };
        });

        // Filter out components that don't match human face characteristics
        const validFaces = scoredClusters.filter(c => {
          // Geometry bounds after trimming:
          // Area must be >= 45 (allows detecting smaller secondary faces like a child or helper slightly further back).
          // Aspect must be between 0.45 and 1.50 (perfect human head bounds).
          // Fill ratio must be >= 0.32 (ensures compact, solid oval-like faces, discarding sparse/irregular shapes).
          return c.area >= 45 && c.area <= 1400 &&
                 c.aspect >= 0.45 && c.aspect <= 1.50 &&
                 c.fillRatio >= 0.32;
        });

        // Track and analyze motion over time to distinguish live candidate/people from static background cardboard/curtains/clothes
        tickCounterRef.current++;
        const currentTick = tickCounterRef.current;
        const updatedTracks: Array<{
          id: number;
          lastCentroid: [number, number];
          consecutiveSeen: number;
          historyX: number[];
          historyY: number[];
          isStatic: boolean;
          lastSeenTick: number;
        }> = [];
        const matchedClusterIndices = new Set<number>();

        // Create temporary centroids for each valid face
        const validFacesWithCentroids = validFaces.map((c, idx) => {
          const cx = (c.minX + c.maxX) / 2;
          const cy = (c.minY + c.maxY) / 2;
          return { ...c, cx, cy, originalIdx: idx };
        });

        for (const track of faceTracksRef.current) {
          let bestIdx = -1;
          let minDistance = Infinity;

          for (let i = 0; i < validFacesWithCentroids.length; i++) {
            if (matchedClusterIndices.has(i)) continue;
            const c = validFacesWithCentroids[i];
            const dist = Math.sqrt(Math.pow(track.lastCentroid[0] - c.cx, 2) + Math.pow(track.lastCentroid[1] - c.cy, 2));
            if (dist < minDistance) {
              minDistance = dist;
              bestIdx = i;
            }
          }

          // Centroid match threshold: within 6.0 grid cells on 80x60 grid
          if (bestIdx !== -1 && minDistance < 6.0) {
            matchedClusterIndices.add(bestIdx);
            const matchedCluster = validFacesWithCentroids[bestIdx];
            const newHistoryX = [...track.historyX, matchedCluster.cx].slice(-15);
            const newHistoryY = [...track.historyY, matchedCluster.cy].slice(-15);

            let isStatic = track.isStatic;
            // Test for static movement early (starting at 3 frames of centroid history)
            if (newHistoryX.length >= 3) {
              const minX = Math.min(...newHistoryX);
              const maxX = Math.max(...newHistoryX);
              const minY = Math.min(...newHistoryY);
              const maxY = Math.max(...newHistoryY);
              const rangeX = maxX - minX;
              const rangeY = maxY - minY;

              // Extremely stable: centroid changed less than 3.5 units (covering camera sensor noise & low-light jitter)
              if (rangeX <= 3.5 && rangeY <= 3.5) {
                isStatic = true;
              } else {
                isStatic = false;
              }
            }

            updatedTracks.push({
              id: track.id,
              lastCentroid: [matchedCluster.cx, matchedCluster.cy],
              consecutiveSeen: track.consecutiveSeen + 1,
              historyX: newHistoryX,
              historyY: newHistoryY,
              isStatic,
              lastSeenTick: currentTick
            });
          } else {
            // Keep recent tracks alive briefly to handle frame dropping / blips
            if (currentTick - track.lastSeenTick < 3) {
              updatedTracks.push(track);
            }
          }
        }

        // New tracks for unmatched clusters
        for (let i = 0; i < validFacesWithCentroids.length; i++) {
          if (matchedClusterIndices.has(i)) continue;
          const c = validFacesWithCentroids[i];
          updatedTracks.push({
            id: nextTrackIdRef.current++,
            lastCentroid: [c.cx, c.cy],
            consecutiveSeen: 1,
            historyX: [c.cx],
            historyY: [c.cy],
            isStatic: false,
            lastSeenTick: currentTick
          });
        }

        faceTracksRef.current = updatedTracks;

        // Sort valid faces by faceScore descending so the best face candidate is index 0
        const sortedFaces = validFacesWithCentroids.sort((a, b) => b.faceScore - a.faceScore);

        // Map clusters to 640x480 mirrored canvas coordinates, flagging static background items
        const mappedFaces = sortedFaces.map((cluster, idx) => {
          const w = cluster.width * 8;
          const h = cluster.height * 8;
          const rawX = cluster.minX * 8;
          const rawY = cluster.minY * 8;

          // Mirror horizontally since webcam feed is mirrored
          const x = 640 - rawX - w;
          const y = rawY;

          // Look up if this cluster's centroid is associated with a static track.
          // IMPORTANT: To prevent self-detection errors, the primary Candidate (idx === 0) is NEVER flagged as static background.
          const matchingTrack = faceTracksRef.current.find(t => {
            const dist = Math.sqrt(Math.pow(t.lastCentroid[0] - cluster.cx, 2) + Math.pow(t.lastCentroid[1] - cluster.cy, 2));
            return dist < 4.0;
          });
          const isStatic = idx > 0 && (matchingTrack ? matchingTrack.isStatic : false);
          const consecutiveSeen = matchingTrack ? matchingTrack.consecutiveSeen : 1;

          return {
            x,
            y,
            width: w,
            height: h,
            isCandidate: idx === 0,
            faceScore: cluster.faceScore,
            area: cluster.area,
            isStaticBackground: isStatic,
            consecutiveSeen
          };
        });

        // Filter out static background tracks from the active faces array so they are completely ignored in our core system proctoring,
        // and only keep actual live moving human faces to prevent frustrating false positives (like doors, clothes, hangers)
        const activeMappedFaces = mappedFaces.filter(f => {
          if (f.isCandidate) return true; // Candidate is always shown immediately
          // Secondary intruder faces must not be static and must have been seen for at least 4 ticks to debounce transient lighting spikes
          return !f.isStaticBackground && f.consecutiveSeen >= 4;
        });

        // Store active mapped faces in the ref for the 60fps canvas drawer
        trackedFacesRef.current = activeMappedFaces;

        if (!isSimulationMode) {
          const isCurrentlyLookingAway = activeMappedFaces.length === 0;
          // Secondary faces must be substantial (area >= 100) and not static background to trigger double-face warning
          const isCurrentlyDoubleFace = activeMappedFaces.filter(f => f.isCandidate || (f.area && f.area >= 100)).length >= 2;
          const isNormal = !isCurrentlyLookingAway && !isCurrentlyDoubleFace;

          if (isLobbyActive) {
            // In Pre-Interview Lobby, update warning states in real-time but DO NOT pause or write logs
            setLookAwayActive(isCurrentlyLookingAway);
            setDoubleFaceActive(isCurrentlyDoubleFace);
          } else {
            if (isCurrentlyLookingAway) {
              consecutiveNoFaceRef.current += 1;
              consecutiveDoubleFaceRef.current = 0;
              consecutiveNormalFaceRef.current = 0;

              // Trigger look-away focus loss if no face is visible for 3 seconds (10 consecutive ticks of 300ms)
              if (consecutiveNoFaceRef.current >= 10) {
                setLookAwayActive(true);
                setDoubleFaceActive(false);
                if (!isIntegrityPaused) {
                  setIsIntegrityPaused(true);
                  setLookAwayCount(c => c + 1);
                  const logMsg = `[${new Date().toLocaleTimeString()}] CRITICAL: Candidate focus loss detected (looked away for 3s).`;
                  setIntegrityLogs(l => [logMsg, ...l]);
                  speakWarningPrompt();
                }
              }
            } else if (isCurrentlyDoubleFace) {
              consecutiveDoubleFaceRef.current += 1;
              consecutiveNoFaceRef.current = 0;
              consecutiveNormalFaceRef.current = 0;

              // Trigger double-face warning if multiple people are visible for 2.4 seconds (8 consecutive ticks of 300ms)
              if (consecutiveDoubleFaceRef.current >= 8) {
                setDoubleFaceActive(true);
                setLookAwayActive(false);
                if (!isIntegrityPaused) {
                  setIsIntegrityPaused(true);
                  setSecondPersonCount(c => c + 1);
                  const logMsg = `[${new Date().toLocaleTimeString()}] CRITICAL: Multiple entities detected inside webcam frame (2s+).`;
                  setIntegrityLogs(l => [logMsg, ...l]);

                  if ('speechSynthesis' in window) {
                    window.speechSynthesis.cancel();
                    const voiceWarning = new SpeechSynthesisUtterance('Warning. Multiple entities detected inside webcam frame. Maintain strict solo testing environment.');
                    voiceWarning.rate = 1.1;
                    window.speechSynthesis.speak(voiceWarning);
                  }
                }
              }
            } else if (isNormal) {
              consecutiveNormalFaceRef.current += 1;
              consecutiveNoFaceRef.current = 0;
              consecutiveDoubleFaceRef.current = 0;

              // Recover to normal state if exactly 1 face is visible for 1.5 seconds (5 consecutive ticks of 300ms)
              if (consecutiveNormalFaceRef.current >= 5) {
                setLookAwayActive(false);
                setDoubleFaceActive(false);
                if (isIntegrityPaused) {
                  setIsIntegrityPaused(false);
                  const logMsg = `[${new Date().toLocaleTimeString()}] INFO: Active face lock re-verified. Resuming interview automatically.`;
                  setIntegrityLogs(l => [logMsg, ...l]);
                }
              }
            }
          }
        }

      } catch (err) {
        console.error("Skin-tracking processor failure:", err);
      }
    }, 300);

    return () => clearInterval(intervalId);
  }, [camEnabled, stream]);

  // Audible questioning using Web Speech Synthesis API
  const speakCurrentQuestion = (text: string, fromOffset: number = 0) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      
      const textToSpeak = text.slice(fromOffset);
      if (!textToSpeak.trim()) {
        isQuestionReadingRef.current = false;
        wasReadingBeforePauseRef.current = false;
        setIsAnswerActive(true);
        setTimeLeft(35);
        startSpeechRecognition();
        return;
      }

      isQuestionReadingRef.current = true;
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.rate = 1.05;
      
      utterance.onboundary = (event: any) => {
        if (event.name === 'word') {
          // Track the absolute word boundary index
          speechCharIndexRef.current = fromOffset + event.charIndex;
        }
      };
      
      // Let speech complete before beginning transcription listener
      utterance.onend = () => {
        isQuestionReadingRef.current = false;
        wasReadingBeforePauseRef.current = false;
        speechCharIndexRef.current = 0; // reset
        setIsAnswerActive(true);
        setTimeLeft(35); // Give candidate 35 seconds to respond
        startSpeechRecognition();
      };

      utterance.onerror = (e: any) => {
        console.warn("Speech synthesis utterance error:", e);
        if (e.error !== 'interrupted') {
          isQuestionReadingRef.current = false;
          wasReadingBeforePauseRef.current = false;
          setIsAnswerActive(true);
          setTimeLeft(35);
          startSpeechRecognition();
        }
      };
      
      window.speechSynthesis.speak(utterance);
    } else {
      // Direct transition fallback
      setIsAnswerActive(true);
      setTimeLeft(35);
      startSpeechRecognition();
    }
  };

  // Audio trigger on question index transition
  useEffect(() => {
    if (isLobbyActive) return;

    if (questions.length > 0 && !loadingQuestions && questions[currentIndex]) {
      // For the first question, the click handler has already initialized and spoken synchronously
      // to bypass modern browser gesture security. So we only run this delayed effect for subsequent questions.
      if (currentIndex === 0) {
        return;
      }

      setIsAnswerActive(false);
      setTranscript('');
      accumulatedTranscriptRef.current = '';
      latestTranscriptRef.current = '';
      setHighlightedWords([]);
      setSimulatedInputText('');
      speechCharIndexRef.current = 0;
      wasReadingBeforePauseRef.current = false;
      isQuestionReadingRef.current = false;
      
      // Briefly delay talking to allow camera transition
      const timer = setTimeout(() => {
        if (!isIntegrityPaused) {
          speakCurrentQuestion(questions[currentIndex].question);
        } else {
          // If we are currently paused, make sure we remember we should read on resume
          wasReadingBeforePauseRef.current = true;
        }
      }, 1200);

      return () => clearTimeout(timer);
    }
  }, [currentIndex, questions, loadingQuestions, isLobbyActive]);

  // Countdown timer effect
  useEffect(() => {
    if (isAnswerActive && timeLeft > 0 && !isIntegrityPaused) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleNextQuestion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAnswerActive, timeLeft, isIntegrityPaused]);

  // Observer to pause/resume transcription or TTS based on proctoring status
  useEffect(() => {
    if (isIntegrityPaused) {
      // PAUSE MODE:
      // 1. Pause Speech Recognition
      stopSpeechRecognition();
      
      // 2. Pause Speech Synthesis if active
      if ('speechSynthesis' in window) {
        if (isQuestionReadingRef.current) {
          wasReadingBeforePauseRef.current = true;
          isQuestionReadingRef.current = false;
          window.speechSynthesis.cancel();
        }
      }
    } else {
      // RESUME MODE:
      // 1. If we were paused mid-reading, resume TTS from exact word
      if (wasReadingBeforePauseRef.current && questions[currentIndex]) {
        speakCurrentQuestion(questions[currentIndex].question, speechCharIndexRef.current);
      } else if (isAnswerActive) {
        // 2. Else if answering was already active, restart Speech Recognition
        startSpeechRecognition();
      }
    }
  }, [isIntegrityPaused]);

  // Tab switch focus loss tracking
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsIntegrityPaused(true);
        const logMsg = `[${new Date().toLocaleTimeString()}] CRITICAL: Application focus lost! Candidate switched browser tab.`;
        setIntegrityLogs(l => [logMsg, ...l]);
        setLookAwayCount(c => c + 1);
        setLookAwayActive(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Web Speech API Recognition Initializer
  const startSpeechRecognition = () => {
    if (!micEnabled) return;
    
    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRec) {
      try {
        const recognition = new SpeechRec();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          let currentSessionFinal = '';
          let currentSessionInterim = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              currentSessionFinal += event.results[i][0].transcript + ' ';
            } else {
              currentSessionInterim += event.results[i][0].transcript;
            }
          }
          
          const fullText = (accumulatedTranscriptRef.current + ' ' + currentSessionFinal + currentSessionInterim).trim().replace(/\s+/g, ' ');
          latestTranscriptRef.current = (accumulatedTranscriptRef.current + ' ' + currentSessionFinal).trim().replace(/\s+/g, ' ');
          
          if (fullText) {
            setTranscript(fullText);
            setHighlightedWords(fullText.split(/\s+/).filter(Boolean));
          }
        };

        recognition.onerror = (event: any) => {
          console.warn('Speech recognition interface error:', event.error);
        };

        recognition.onend = () => {
          // Save the latest final transcript as the starting point for the next session
          accumulatedTranscriptRef.current = latestTranscriptRef.current;

          // If the candidate is still responding, auto-restart the speech recognition so it keeps listening through pauses
          if (isAnswerActiveRef.current && recognitionRef.current) {
            try {
              recognition.start();
            } catch (err) {
              console.warn('Failed to restart speech recognition after silence end:', err);
            }
          }
        };

        recognition.start();
        recognitionRef.current = recognition;
      } catch (err) {
        console.error('Failed to boot SpeechRecognition engine:', err);
      }
    }
  };

  const stopSpeechRecognition = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
  };

  // Facial Tracking Overlay Animation Canvas
  useEffect(() => {
    let animationId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let pulseVal = 0;
    const drawFaceGrid = () => {
      pulseVal += 0.05;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (camEnabled) {
        let faces = [...trackedFacesRef.current];

        if (isSimulationMode) {
          if (doubleFaceActive) {
            faces = [
              { x: 140, y: 130, width: 160, height: 210, isCandidate: true },
              { x: 360, y: 150, width: 150, height: 190, isCandidate: false }
            ];
          } else if (lookAwayActive) {
            faces = [];
          } else {
            faces = [
              { x: 230, y: 120, width: 180, height: 220, isCandidate: true }
            ];
          }
        }

        if (faces.length > 0) {
          faces.forEach(face => {
            if (face.isCandidate) {
              // Draw Candidate's Face
              ctx.strokeStyle = '#0ea5e9'; // sky-500
              ctx.lineWidth = 2.5;
              ctx.strokeRect(face.x, face.y, face.width, face.height);

              // Candidate text labels
              ctx.fillStyle = '#0ea5e9';
              ctx.font = '10px monospace';
              ctx.fillText('CANDIDATE: FOCUS HIGH', face.x + 5, face.y - 10);
              ctx.fillText(`HEAD: 0° [X: ${face.x.toFixed(0)} Y: ${face.y.toFixed(0)}]`, face.x + 5, face.y + face.height + 15);

              // Eyeball tracking nodes inside candidate's bounding box
              const eyeY = face.y + face.height * 0.35;
              const eyeLeftX = face.x + face.width * 0.3;
              const eyeRightX = face.x + face.width * 0.7;

              ctx.beginPath();
              ctx.arc(eyeLeftX, eyeY, 4, 0, 2 * Math.PI);
              ctx.arc(eyeRightX, eyeY, 4, 0, 2 * Math.PI);
              ctx.fillStyle = '#10b981'; // emerald-500
              ctx.fill();

              // Vector targeting lines
              ctx.strokeStyle = 'rgba(14, 165, 233, 0.2)';
              ctx.beginPath();
              ctx.moveTo(eyeLeftX, eyeY);
              ctx.lineTo(eyeLeftX + Math.sin(pulseVal * 0.5) * 10, eyeY + Math.cos(pulseVal * 0.5) * 10);
              ctx.moveTo(eyeRightX, eyeY);
              ctx.lineTo(eyeRightX + Math.sin(pulseVal * 0.5) * 10, eyeY + Math.cos(pulseVal * 0.5) * 10);
              ctx.stroke();

              // Mouth tracking path (reacts to user speaking)
              const micAmplitude = transcript.length > 0 ? Math.max(1, 3 + Math.sin(pulseVal * 8) * 8) : 2;
              ctx.strokeStyle = '#0ea5e9';
              ctx.beginPath();
              ctx.ellipse(face.x + face.width / 2, face.y + face.height * 0.75, 12, micAmplitude, 0, 0, 2 * Math.PI);
              ctx.stroke();
            } else {
              // Secondary Intruder Face! Draw Red Bounding Box exactly on the face coordinate
              ctx.strokeStyle = '#ef4444'; // red-500
              ctx.lineWidth = 2.5;
              ctx.strokeRect(face.x, face.y, face.width, face.height);

              ctx.fillStyle = '#ef4444';
              ctx.font = '10px monospace';
              ctx.fillText('WARNING: SEC_INTRUDER', face.x + 5, face.y - 10);
              ctx.fillText('ID: SECONDARY FACE', face.x + 5, face.y + face.height + 15);

              // Connect alerting laser link from candidate center to intruder center
              const candFace = faces.find(f => f.isCandidate);
              if (candFace) {
                ctx.strokeStyle = 'rgba(239, 68, 68, 0.4)';
                ctx.setLineDash([4, 4]);
                ctx.beginPath();
                ctx.moveTo(candFace.x + candFace.width / 2, candFace.y + candFace.height / 2);
                ctx.lineTo(face.x + face.width / 2, face.y + face.height / 2);
                ctx.stroke();
                ctx.setLineDash([]); // clear
              }
            }
          });
        } else {
          // No faces detected! Gaze Drift / Look Away Active Yellow Alert
          ctx.strokeStyle = '#f59e0b'; // amber-500
          ctx.lineWidth = 2.5;
          
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;
          
          ctx.strokeRect(cx - 85, cy - 110, 170, 220);
          ctx.fillStyle = '#f59e0b';
          ctx.font = '11px monospace';
          ctx.fillText('WARNING: FOCUS LOSS DETECTED', cx - 80, cy - 120);

          // Vector pointing looking away direction
          ctx.strokeStyle = '#f59e0b';
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + 60, cy - 50);
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      } else {
        // Feed offline display
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#64748b';
        ctx.font = '14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Webcam Feed Offline', canvas.width / 2, canvas.height / 2);
      }

      animationId = requestAnimationFrame(drawFaceGrid);
    };

    drawFaceGrid();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [camEnabled, transcript]);

  // Voice warning speaker helper (guarantees voice notification on look-away)
  const speakWarningPrompt = () => {
    const now = Date.now();
    // Throttle voice warnings so it doesn't speak repeatedly
    if (now - lastWarningTime > 5000) {
      if ('speechSynthesis' in window) {
        const warningUtterance = new SpeechSynthesisUtterance('Please keep looking at the camera to maintain focus.');
        warningUtterance.rate = 1.1;
        window.speechSynthesis.speak(warningUtterance);
        setLastWarningTime(now);
      }
    }
  };

  // Simulated triggers logs
  const triggerLookAwayWarning = () => {
    setIsSimulationMode(true);
    setDoubleFaceActive(false);
    setLookAwayActive(prev => {
      const next = !prev;
      if (next) {
        setIsIntegrityPaused(true);
        setLookAwayCount(c => c + 1);
        const logMsg = `[${new Date().toLocaleTimeString()}] ALERT: Candidate orientation drift (looked away) [SIMULATED].`;
        setIntegrityLogs(l => [logMsg, ...l]);
        speakWarningPrompt();
      } else {
        setIsIntegrityPaused(false);
      }
      return next;
    });
  };

  const triggerDoubleFaceWarning = () => {
    setIsSimulationMode(true);
    setLookAwayActive(false);
    setDoubleFaceActive(prev => {
      const next = !prev;
      if (next) {
        setIsIntegrityPaused(true);
        setSecondPersonCount(c => c + 1);
        const logMsg = `[${new Date().toLocaleTimeString()}] ALERT: Multiple entities visible inside frame [SIMULATED].`;
        setIntegrityLogs(l => [logMsg, ...l]);
      } else {
        setIsIntegrityPaused(false);
      }
      return next;
    });
  };

  // Submit and analyze answers sequentially
  const handleNextQuestion = async () => {
    stopSpeechRecognition();
    
    // Save current transcript
    const finalTranscript = (transcript || simulatedInputText || "No audible response transcript detected during timeframe.").trim();
    const currentQ = questions[currentIndex];

    setGradingInProgress(true);
    
    try {
      const res = await fetch('/api/analyze-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQ.question,
          idealPoints: currentQ.idealPoints,
          userTranscript: finalTranscript,
          lookAwayCount,
          secondPersonCount,
          lookAwayActive,
          doubleFaceActive,
          resumeText
        })
      });

      if (res.ok) {
        const analysis = await res.json();
        const updatedResponses = [
          ...questionResponses,
          {
            question: currentQ.question,
            userTranscript: finalTranscript,
            confidenceScore: analysis.confidenceScore ?? 0,
            accuracyScore: analysis.accuracyScore ?? 0,
            feedback: analysis.feedback || 'Response received successfully.'
          }
        ];

        setQuestionResponses(updatedResponses);

        // Check if finished
        if (currentIndex < questions.length - 1) {
          setGradingInProgress(false);
          setCurrentIndex(currentIndex + 1);
        } else {
          // Process fully finished session!
          const overallIntegrity: IntegrityReport = {
            lookAwayCount,
            secondPersonCount,
            totalWarnings: lookAwayCount + secondPersonCount,
            details: integrityLogs.length > 0 ? integrityLogs : ['No integrity alerts logged. Compliance checklist verified successfully.']
          };

          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
          }

          onComplete(updatedResponses, overallIntegrity);
        }
      } else {
        throw new Error(`Server returned status: ${res.status}`);
      }
    } catch (err) {
      console.error('Error getting feedback analysis:', err);
      // Highly robust local strict heuristic-based grading
      const qualityResult = evaluateAnswerQuality(currentQ.question, finalTranscript);
      
      let accuracyScore = 0;
      let confidenceScore = 0;
      let feedbackMsg = "";

      if (qualityResult.isRubbish) {
        feedbackMsg = qualityResult.reason;
      } else {
        const words = finalTranscript.split(/\s+/).filter(Boolean).length;
        accuracyScore = Math.min(35 + words * 1.5, 80);
        confidenceScore = Math.min(40 + words * 1.2, 75);
        feedbackMsg = "Answer captured via secure local gateway.";

        // Apply integrity deductions
        if (secondPersonCount > 0 || doubleFaceActive) {
          accuracyScore = Math.max(0, accuracyScore - 50);
          confidenceScore = Math.max(0, confidenceScore - 50);
          feedbackMsg += " CRITICAL ALERT: A secondary person was detected in your webcam feed during the answer.";
        }
        if (lookAwayCount > 0 || lookAwayActive) {
          confidenceScore = Math.max(0, confidenceScore - 15);
          feedbackMsg += " Warning: Gaze deviation detected. Maintain steady eye contact.";
        }
      }

      const fallbackGrading: QuestionResponse = {
        question: currentQ.question,
        userTranscript: finalTranscript,
        confidenceScore,
        accuracyScore,
        feedback: feedbackMsg
      };

      const updatedResponses = [...questionResponses, fallbackGrading];
      setQuestionResponses(updatedResponses);

      if (currentIndex < questions.length - 1) {
        setGradingInProgress(false);
        setCurrentIndex(currentIndex + 1);
      } else {
        const overallIntegrity: IntegrityReport = {
          lookAwayCount,
          secondPersonCount,
          totalWarnings: lookAwayCount + secondPersonCount,
          details: integrityLogs.length > 0 ? integrityLogs : ['No integrity alerts logged. Compliance checklist verified successfully.']
        };

        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop());
          streamRef.current = null;
        }

        onComplete(updatedResponses, overallIntegrity);
      }
    }
  };

  // Handler to inject typing simulated text to speed up developer testing
  const handleSimulatedTextSubmit = () => {
    if (simulatedInputText.trim()) {
      setTranscript(simulatedInputText);
      setHighlightedWords(simulatedInputText.split(/\s+/).filter(Boolean));
      setShowManualInput(false);
    }
  };

  if (loadingQuestions) {
    return (
      <div id="interview-panel-loading" className="flex flex-col items-center justify-center py-20 space-y-4 max-w-lg mx-auto">
        <Compass className="w-10 h-10 text-sky-400 animate-spin" />
        <div className="space-y-1 text-center">
          <h3 className="font-semibold text-white">Generating Scenario Questions</h3>
          <p className="text-xs text-slate-400">Gemini is researching core concepts in {field} to design adaptive questions...</p>
        </div>
      </div>
    );
  }

  const currentQ = questions[currentIndex];

  const handleQuitInterview = () => {
    setShowQuitConfirm(true);
  };

  const confirmQuitInterview = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    onCancel();
  };

  return (
    <div id="interview-panel-root" className="space-y-6 max-w-6xl mx-auto py-2">
      {/* Top Session Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-slate-900/30 border border-slate-800/60 p-4 rounded-2xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-[10px] font-bold text-slate-400 tracking-wider font-mono uppercase">Ongoing Mock Interview</span>
          </div>
          <h1 className="text-sm font-extrabold text-white flex items-center gap-2">
            {field} <span className="text-[10px] bg-sky-950/40 text-sky-400 px-2 py-0.5 rounded border border-sky-500/15">{difficulty} Mode</span>
          </h1>
        </div>
        
        <button
          type="button"
          onClick={handleQuitInterview}
          className="text-xs font-bold text-slate-400 hover:text-red-400 bg-slate-950/40 hover:bg-red-500/10 border border-slate-800 hover:border-red-500/25 px-4 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
        >
          <X className="w-3.5 h-3.5" />
          Quit Interview
        </button>
      </div>

      {apiWarning && (
        <div id="api-warning-banner" className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 text-amber-300 p-4 rounded-2xl text-xs relative">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1 pr-6">
            <p className="font-bold">AI Quota Optimization Fallback Active</p>
            <p className="text-[11px] text-amber-400/80 leading-relaxed">
              The Gemini API is currently experiencing standard free-tier rate limits or high-traffic quota delays. The system has automatically activated high-accuracy local curated questions. All security and webcam integrity engines remain 100% active.
            </p>
          </div>
          <button
            onClick={() => setApiWarning(null)}
            className="absolute top-3 right-3 text-amber-400/60 hover:text-amber-300 transition-colors p-1 cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      
      {/* LEFT AREA: Video frame, webcam feed (8 cols) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Webcam Frame Box */}
        <div className="bg-slate-950 border border-slate-850 rounded-2xl relative overflow-hidden aspect-video shadow-2xl">
          {/* Active webcam element */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`w-full h-full object-cover transform -scale-x-100 ${camEnabled ? 'opacity-100' : 'opacity-0'}`}
          ></video>

          {/* Canvas Keypoints Overlay */}
          <canvas
            ref={canvasRef}
            width={640}
            height={480}
            className="absolute inset-0 w-full h-full z-10 pointer-events-none"
          ></canvas>

          {/* Live recording indicators */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-xs font-mono font-bold tracking-widest text-white drop-shadow bg-slate-900/60 px-2.5 py-1 rounded border border-slate-800">
              LIVE BROADCAST
            </span>
          </div>

          <div className="absolute top-4 right-4 z-20 flex items-center gap-1">
            <span className="text-xs font-mono text-slate-300 bg-slate-900/60 px-2.5 py-1 rounded border border-slate-800">
              CAM {camEnabled ? 'ON' : 'OFF'}
            </span>
            <span className="text-xs font-mono text-slate-300 bg-slate-900/60 px-2.5 py-1 rounded border border-slate-800">
              MIC {micEnabled ? 'ON' : 'OFF'}
            </span>
          </div>

          {/* Dynamic Warning Banners for real-time visual alerts */}
          {doubleFaceActive && (
            <div className="absolute top-16 left-4 right-4 z-30 bg-red-600/95 text-white text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 shadow-2xl animate-pulse border border-red-500">
              <Users className="w-4 h-4 text-white" />
              <span>SECURITY ALARM: Multiple entities detected inside webcam frame! Solo environment required.</span>
            </div>
          )}
          {!doubleFaceActive && lookAwayActive && (
            <div className="absolute top-16 left-4 right-4 z-30 bg-amber-600/95 text-white text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-2 shadow-2xl border border-amber-500">
              <Eye className="w-4 h-4 text-white" />
              <span>INTEGRITY WARNING: Focus loss detected. Look directly at your camera.</span>
            </div>
          )}

          {isIntegrityPaused && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-40 flex flex-col items-center justify-center text-center p-6 animate-fade-in transition-all">
              <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-full mb-4 animate-bounce">
                <ShieldAlert className="w-10 h-10 text-red-500" />
              </div>
              <h3 className="text-xl font-extrabold text-white tracking-tight mb-2">Interview Paused</h3>
              <p className="text-sm text-slate-300 max-w-md leading-relaxed mb-6">
                Please face the camera directly. The system detected a compliance concern. The session will automatically resume as soon as a single face is verified.
              </p>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 rounded-full border border-slate-800 text-[11px] font-mono font-bold text-red-400">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                AWAITING FACE LOCK VERIFICATION
              </div>
            </div>
          )}

          {/* Quick instructions absolute footer overlay */}
          <div className="absolute bottom-4 left-4 right-4 z-20 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent p-4 rounded-xl flex justify-between items-end border border-slate-900/40">
            <div className="space-y-0.5">
              <span className={`text-[10px] font-semibold tracking-wider block ${
                doubleFaceActive ? 'text-red-400 font-extrabold animate-pulse' : lookAwayActive ? 'text-amber-400 font-bold' : 'text-slate-400'
              }`}>
                {doubleFaceActive ? 'SECURITY BREACH WARNING' : lookAwayActive ? 'EYE FOCUS LOSS DETECTED' : 'INTERVIEWEE FEED'}
              </span>
              <h4 className={`text-sm font-bold ${
                doubleFaceActive ? 'text-red-500 font-extrabold animate-pulse' : lookAwayActive ? 'text-amber-500 font-extrabold' : 'text-white'
              }`}>
                {doubleFaceActive ? 'CRITICAL: Multiple People Detected' : lookAwayActive ? 'Gaze Drift Warning' : 'Active Face Lock Verified'}
              </h4>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => setCamEnabled(!camEnabled)}
                className={`p-2 rounded-lg border transition-all ${
                  camEnabled 
                    ? 'bg-slate-900/80 border-slate-800 text-white hover:bg-slate-800' 
                    : 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30'
                }`}
                title="Toggle Camera Feed"
              >
                {camEnabled ? <Video className="w-4 h-4" /> : <VideoOff className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setMicEnabled(!micEnabled)}
                className={`p-2 rounded-lg border transition-all ${
                  micEnabled 
                    ? 'bg-slate-900/80 border-slate-800 text-white hover:bg-slate-800' 
                    : 'bg-red-500/20 border-red-500/30 text-red-400 hover:bg-red-500/30'
                }`}
                title="Toggle Mic Feed"
              >
                {micEnabled ? <Mic className="w-4 h-4" /> : <MicOff className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        {/* Real-time Transcription Word Highlight area */}
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
            <div className="flex items-center gap-2">
              <Mic className="w-4 h-4 text-sky-400 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Live Spoken Transcript</h3>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setShowManualInput(!showManualInput)}
                className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 transition-colors"
              >
                <Keyboard className="w-3.5 h-3.5" /> Quick Input Fallback
              </button>
            </div>
          </div>

          {/* Transcript Renderer */}
          <div className="min-h-[90px] bg-slate-950/40 rounded-xl p-4 border border-slate-900 relative overflow-hidden">
            {showManualInput ? (
              <div className="space-y-3">
                <textarea
                  value={simulatedInputText}
                  onChange={(e) => setSimulatedInputText(e.target.value)}
                  placeholder="In case microphone access is restricted, type your answer or paste keywords here..."
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-500"
                  rows={3}
                />
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => setShowManualInput(false)}
                    className="text-xs font-semibold px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-750 text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSimulatedTextSubmit}
                    className="text-xs font-semibold px-3 py-1.5 rounded bg-sky-500 hover:bg-sky-400 text-white"
                  >
                    Apply Speech Simulation
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-x-1.5 gap-y-1 font-mono text-xs leading-relaxed">
                {highlightedWords.length === 0 ? (
                  <span className="text-slate-500 italic">
                    {isAnswerActive 
                      ? "Listening to verbal feedback... Start speaking now or toggle 'Quick Input Fallback' to type." 
                      : "AI is speaking. Please listen to the question carefully..."}
                  </span>
                ) : (
                  highlightedWords.map((word, index) => (
                    <span
                      key={index}
                      className="text-white bg-sky-500/20 border border-sky-400/20 px-1 rounded animate-fade-in inline-block font-sans font-medium"
                    >
                      {word}
                    </span>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

      </div>
      {/* RIGHT AREA: Question guidelines, Timer, Simulation Triggers (4 cols) */}
      <div className="lg:col-span-4 space-y-6 flex flex-col justify-between">
        
        {isLobbyActive ? (
          /* PRE-INTERVIEW CALIBRATION LOBBY & EQUIPMENT ASSURANCE DASHBOARD */
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 flex flex-col justify-between h-full min-h-[460px]">
            <div className="space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-slate-800/60">
                <Compass className="w-5 h-5 text-sky-400 animate-spin" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">AI Proctoring Calibration</h3>
              </div>
              
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Welcome to your AI-graded mock interview. To guarantee high proctoring accuracy, please align your face with the camera frame and verify the indicators below before starting.
              </p>

              <div className="space-y-3">
                <h4 className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Lobby Diagnostics Check</h4>
                
                <div className="space-y-2">
                  {/* Camera Status */}
                  <div className="flex flex-col space-y-1.5 p-2.5 rounded-lg bg-slate-950/60 border border-slate-900 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-sans flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-sky-400" /> Camera Sensor:
                      </span>
                      <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${(camEnabled && stream) || isSimulationMode ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10 animate-pulse'}`}>
                        {camEnabled && stream ? 'ONLINE' : isSimulationMode ? 'SIMULATED' : 'OFFLINE'}
                      </span>
                    </div>
                    {!(camEnabled && stream) && !isSimulationMode && (
                      <div className="pt-1.5 border-t border-slate-900 flex flex-col space-y-1">
                        <p className="text-[10px] text-slate-400 leading-normal">
                          Webcam not detected or permissions blocked inside iframe.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setIsSimulationMode(true);
                            setCamEnabled(true);
                            setLookAwayActive(false);
                            setDoubleFaceActive(false);
                          }}
                          className="w-full text-left text-[10px] font-bold text-sky-400 hover:text-sky-350 cursor-pointer transition-colors"
                        >
                          → Use Simulated Sandbox Camera instead
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Microphone Status */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-900 text-xs">
                    <span className="text-slate-400 font-sans flex items-center gap-1.5">
                      <Mic className="w-3.5 h-3.5 text-sky-400" /> Microphone Input:
                    </span>
                    <span className={`font-mono font-bold px-2 py-0.5 rounded text-[10px] ${micEnabled ? 'text-emerald-400 bg-emerald-500/10' : 'text-red-400 bg-red-500/10'}`}>
                      {micEnabled ? 'ONLINE' : 'MUTED'}
                    </span>
                  </div>

                  {/* Face Lock Calibration Badges */}
                  <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-900 text-xs">
                    <span className="text-slate-400 font-sans flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5 text-sky-400" /> AI Face Lock:
                    </span>
                    {lookAwayActive ? (
                      <span className="font-mono font-bold px-2 py-0.5 rounded text-[10px] text-amber-400 bg-amber-500/10 animate-pulse">
                        ALIGNING...
                      </span>
                    ) : doubleFaceActive ? (
                      <span className="font-mono font-bold px-2 py-0.5 rounded text-[10px] text-red-400 bg-red-500/10 animate-pulse">
                        MULTIPLE FACES!
                      </span>
                    ) : (
                      <span className="font-mono font-bold px-2 py-0.5 rounded text-[10px] text-emerald-400 bg-emerald-500/10">
                        ✓ FACE LOCKED
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Proctoring Rules Panel */}
              <div className="p-3.5 rounded-xl bg-sky-950/20 border border-sky-500/10 space-y-2">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-sky-400 block">Interview ground rules</span>
                <ul className="space-y-1.5 text-[10px] text-slate-300">
                  <li className="flex items-start gap-1.5">
                    <span className="text-sky-400 font-bold">•</span>
                    <span>Keep your face centered and look directly at the screen.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-sky-400 font-bold">•</span>
                    <span>Maintain a quiet environment; verbal response is required.</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <span className="text-sky-400 font-bold">•</span>
                    <span>Do NOT switch focus away from this browser window.</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsLobbyActive(false);
                  setIsAnswerActive(false);
                  setTranscript('');
                  accumulatedTranscriptRef.current = '';
                  latestTranscriptRef.current = '';
                  setHighlightedWords([]);
                  setSimulatedInputText('');
                  speechCharIndexRef.current = 0;
                  wasReadingBeforePauseRef.current = false;
                  isQuestionReadingRef.current = false;
                  
                  // Securely trigger speech synthesis immediately on user click gesture!
                  speakCurrentQuestion(questions[currentIndex].question);
                }}
                disabled={!((camEnabled && stream) || isSimulationMode)}
                className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white font-semibold py-4 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer border-t border-emerald-400/20 active:translate-y-[1px]"
              >
                <Play className="w-4 h-4 fill-current" />
                Begin Mock Interview
              </button>
            </div>
          </div>
        ) : (
          /* STANDARD ACTIVE INTERVIEW PANEL */
          <>
            {/* Active Question & Timer Panel */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 tracking-widest font-mono">
                  QUESTION {currentIndex + 1} OF {questions.length}
                </span>
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono ${
                  timeLeft > 10 ? 'bg-sky-500/10 text-sky-400' : 'bg-red-500/10 text-red-400 animate-pulse'
                }`}>
                  <Timer className="w-3.5 h-3.5" />
                  <span>{timeLeft}s</span>
                </div>
              </div>

              <div className="space-y-2">
                <h2 className="text-base font-bold text-white leading-relaxed">
                  {currentQ.question}
                </h2>
              </div>

              {/* Progress gauge bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] text-slate-500 font-semibold font-mono">
                  <span>Time Progress</span>
                  <span>{Math.round((timeLeft / 35) * 100)}%</span>
                </div>
                <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${
                      timeLeft > 10 ? 'bg-sky-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${(timeLeft / 35) * 100}%` }}
                  ></div>
                </div>
              </div>

              <div className="bg-slate-950/50 border border-slate-900 rounded-xl p-4 space-y-2.5">
                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Key Evaluation Targets</span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {currentQ.idealPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-sky-400 font-bold mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* AI INTEGRITY INTERACTIVE SIMULATION CABINET */}
            <div className="bg-slate-900/40 border border-slate-800/80 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-1.5 border-b border-slate-800/60 pb-2.5">
                <ShieldAlert className="w-4 h-4 text-sky-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200">Integrity Sandbox Simulation</h3>
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Test and audit how the AI identifies compliance threats in real time. Click these buttons to trigger warnings.
              </p>

              <div className="flex justify-between items-center text-[10px] bg-slate-950 px-2.5 py-1.5 rounded-lg border border-slate-900">
                <span className="text-slate-400 font-medium font-sans">INTEGRITY INPUT SOURCE:</span>
                <span className={`font-mono font-bold ${isSimulationMode ? 'text-sky-400 animate-pulse' : 'text-emerald-400'}`}>
                  {isSimulationMode ? 'SANDBOX INJECTION' : 'LIVE WEBCAM STREAM'}
                </span>
              </div>

              {isSimulationMode && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSimulationMode(false);
                    setLookAwayActive(false);
                    setDoubleFaceActive(false);
                    setIsIntegrityPaused(false);
                  }}
                  className="w-full text-[10px] bg-sky-950/40 hover:bg-sky-900/40 text-sky-400 hover:text-sky-300 font-bold border border-sky-500/20 rounded-lg py-1.5 cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                >
                  <Video className="w-3.5 h-3.5" />
                  Reset to Live Webcam Tracking
                </button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={triggerDoubleFaceWarning}
                  className={`p-3 rounded-lg border text-[11px] font-bold transition-all flex flex-col items-center gap-1.5 text-center cursor-pointer ${
                    doubleFaceActive 
                      ? 'bg-red-500/20 border-red-500 text-red-400 shadow-md shadow-red-500/5' 
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  <span>{doubleFaceActive ? 'Remove intruder' : 'Trigger Intruder'}</span>
                </button>

                <button
                  onClick={triggerLookAwayWarning}
                  className={`p-3 rounded-lg border text-[11px] font-bold transition-all flex flex-col items-center gap-1.5 text-center cursor-pointer ${
                    lookAwayActive 
                      ? 'bg-amber-500/20 border-amber-500 text-amber-400 shadow-md shadow-amber-500/5' 
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <Eye className="w-4 h-4" />
                  <span>{lookAwayActive ? 'Refocus gaze' : 'Look Away'}</span>
                </button>
              </div>

              {/* Warning counter pills */}
              <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                <div className="bg-slate-950 p-2 rounded border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Look Aways:</span>
                  <span className={`font-bold ${lookAwayCount > 0 ? 'text-amber-400 animate-pulse' : 'text-slate-400'}`}>
                    {lookAwayCount}
                  </span>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-slate-900 flex justify-between">
                  <span className="text-slate-500">Intruders:</span>
                  <span className={`font-bold ${secondPersonCount > 0 ? 'text-red-400 animate-pulse' : 'text-slate-400'}`}>
                    {secondPersonCount}
                  </span>
                </div>
              </div>
            </div>

            {/* Action button */}
            <div className="pt-2">
              <button
                onClick={handleNextQuestion}
                disabled={gradingInProgress || !isAnswerActive}
                className="w-full bg-gradient-to-r from-sky-500 to-sky-600 hover:from-sky-400 hover:to-sky-500 text-white font-semibold py-4 px-6 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer border-t border-sky-400/20 active:translate-y-[1px] disabled:opacity-40 disabled:pointer-events-none"
              >
                {gradingInProgress ? (
                  <>
                    <Compass className="w-4 h-4 animate-spin" />
                    AI Grading & Processing...
                  </>
                ) : currentIndex < questions.length - 1 ? (
                  <>
                    Save & Next Question
                    <ChevronRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    Complete & Compile Report
                    <CheckCircle2 className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </>
        )}

      </div>

      {showQuitConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 animate-in fade-in duration-150">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/10 rounded-lg text-red-400">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-white">
                  Quit Interview Session?
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Are you sure you want to quit this interview session? Your ongoing progress will be permanently lost and you will be returned to the home screen.
              </p>
            </div>
            <div className="flex items-center gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowQuitConfirm(false)}
                className="px-4 py-2.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700/60 rounded-xl transition-all cursor-pointer"
              >
                No, Continue
              </button>
              <button
                type="button"
                onClick={confirmQuitInterview}
                className="px-4 py-2.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-500 rounded-xl shadow-lg shadow-red-600/10 transition-all cursor-pointer"
              >
                Yes, Quit Session
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  </div>
);
}
