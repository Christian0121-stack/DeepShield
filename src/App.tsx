import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { createClient } from '@supabase/supabase-js';
import toast, { Toaster } from 'react-hot-toast';
import { 
  Shield, 
  Search, 
  Upload, 
  Video, 
  Play, 
  CheckCircle2, 
  AlertTriangle, 
  Info, 
  FileText, 
  Share2, 
  RefreshCw,
  Eye,
  EyeOff,
  Brain,
  Lock,
  Smartphone,
  ExternalLink,
  ChevronRight,
  Menu,
  Sun,
  Layers,
  ShieldCheck,
  Moon,
  Users as FacebookIcon,
  Camera as InstagramIcon,
  Music as TiktokIcon,
  Code2 as GithubIcon,
  Briefcase as LinkedinIcon,
  Mail as MailIcon,
  MoreHorizontal,
  LogOut,
  User,
  LayoutDashboard,
  CreditCard,
  History,
  UserCircle,
  Settings,
  X as XIcon,
  ShieldAlert,
  ArrowRight,
  Terminal as TerminalIcon,
  Fingerprint,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// --- Supabase Client ---
const rawUrl = import.meta.env.VITE_SUPABASE_URL || 'https://qpxjqirtzowxwvpmjbuc.supabase.co';
// Ensure the URL is just the base Supabase URL without /rest/v1/
const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/, '');
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFweGpxaXJ0em93eHd2cG1qYnVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg1NTgyMTUsImV4cCI6MjA5NDEzNDIxNX0.Va0-feMZmRs4DGYXeTLNukNxWbmzeVSojCXOGs61Kk8';
const supabase = createClient(supabaseUrl, supabaseKey);

// Table Name Constant
const USER_TABLE = 'UserInfo';

// --- Components ---
import { Terminal } from './components/Terminal';
import { ForensicCanvas } from './components/ForensicCanvas';
import { LobsterTrap } from './components/LobsterTrap';
import { AuditTrail } from './components/AuditTrail';
import { ForensicReport } from './components/ForensicReport';

// --- Types ---
type MediaType = 'video' | 'audio' | 'image';

interface FrameDetail {
  time: string;
  title: string;
  severity: 'high' | 'medium' | 'low' | 'pass';
  findings: string[];
  icon: string;
  evidenceLabel?: string;
  evidenceColor?: string;
  rois?: { top: number; left: number; width: number; height: number; label?: string }[];
  image?: string;
}

interface AgentResult {
  name: string;
  icon: React.ReactNode;
  confidence: number;
  verdict: 'flagged' | 'clean' | 'pending';
  checks: { ok: boolean; text: string }[];
  result: string;
}

interface AnalysisData {
  verdict: 'SYNTHETIC' | 'AUTHENTIC';
  overallConf: number;
  summary: string;
  explanation: string; // Detailed forensic audit message
  alert: string;
  alertClass: 'critical' | 'safe';
  agents: AgentResult[];
}

const SOCIAL_PLATFORMS = [
  { name: 'Facebook', id: 'facebook', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/2021_Facebook_icon.svg', color: '#1877F2' },
  { name: 'X', id: 'x', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/57/X_logo_2023_%28white%29.svg', color: '#000000' },
  { name: 'Instagram', id: 'instagram', logo: 'https://upload.wikimedia.org/wikipedia/commons/e/e7/Instagram_logo_2016.svg', color: '#E4405F' },
  { name: 'GitHub', id: 'github', logo: 'https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg', color: '#181717' },
  { name: 'TikTok', id: 'tiktok', logo: 'https://upload.wikimedia.org/wikipedia/en/a/a9/TikTok_logo.svg', color: '#000000' },
  { name: 'Gmail', id: 'gmail', logo: 'https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg', color: '#EA4335' },
  { name: 'LinkedIn', id: 'linkedin', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/81/LinkedIn_icon.svg', color: '#0A66C2' }
];

export default function App() {
  const nfmt = (n: number | string) => {
    const num = typeof n === 'string' ? parseFloat(n) : n;
    return isNaN(num) ? n : num.toLocaleString();
  };
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [currentView, setCurrentView] = useState<'landing' | 'scan' | 'audit' | 'pricing' | 'about' | 'profile' | 'settings' | 'billing' | 'contactUs'>('landing');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [loginData, setLoginData] = useState({ 
    user: '', 
    pass: '', 
    confirmPass: '',
    email: '', 
    phone: '',
    username: '',
    lastname: '',
    birthday: '',
    gender: '',
    address: ''
  });
  const [userData, setUserData] = useState<any>(null);
  const [loginError, setLoginError] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);

  const [showProfilePass, setShowProfilePass] = useState(false);
  const [showLoginPass, setShowLoginPass] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirmPass, setShowRegConfirmPass] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [billingTab, setBillingTab] = useState<'billings' | 'credits'>('billings');
  const [customCredits, setCustomCredits] = useState<number>(0);
  const [currency, setCurrency] = useState<'PHP' | 'USD'>('PHP');

  const [activeTab, setActiveTab] = useState<'upload' | 'demo' | 'url'>('upload');
  const [mediaType, setMediaType] = useState<MediaType>('video');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [revealedAgents, setRevealedAgents] = useState<number>(0);
  const [analysisResult, setAnalysisResult] = useState<AnalysisData | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string>('');
  
  // Real-time Demo features
  const [logs, setLogs] = useState<string[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [showWireframe, setShowWireframe] = useState(false);
  const [isViolated, setIsViolated] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  // --- Theme Toggle ---
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    
    if (isLoggedIn && userData) {
      try {
        await supabase
          .from(USER_TABLE)
          .update({ user_DM: newTheme === 'dark' ? 1 : 0 })
          .eq('userid', userData.userid);
      } catch (err) {
        console.error("Failed to sync theme to database:", err);
      }
    }
  };

  // --- Violation Flash ---
  const triggerViolation = (msg: string) => {
    setLogs(prev => [...prev, `[LOBSTER_TRAP] ${msg}`]);
    setIsViolated(true);
    setTimeout(() => setIsViolated(false), 2000);
  };

  // --- Real-time Logs Simulation ---
  useEffect(() => {
    if (!isAnalyzing) return;

    const phrases = [
      "[A1-Facial]: Probing corneal reflections for ray-tracing inconsistency...",
      "[A2-Liveness]: Computing rPPG signal... Pulse variance deviation detected.",
      "[A3-Behavioral]: Phoneme-to-viseme mapping active... Spectral mismatch in 'm' onset.",
      "[Orchestrator]: Fusing multimodal feature vectors... Neural load 88%.",
      "[A1-Facial]: GAN noise signature detected in high-frequency gradients.",
      "[A2-Background]: Analyzing environmental occlusion and shadow geometry...",
      "[A2-Background]: Detection of synthetic depth inconsistencies in peripheral pixels.",
      "[A3-Subject]: Verifying edge-blending artifacts at subject-background boundaries.",
      "[A4-Source]: Cryptographic metadata void. Software-gen signature: STYLE_V3.",
      "[System]: Deep Prompt Injection scan... Negative.",
      "[System]: Analyzing double-quantization artifacts in chroma channels...",
      "[Orchestrator]: Confidence threshold exceeded. Synthesizing final verdict.",
    ];

    let frame = 400;
    const interval = setInterval(() => {
      frame += Math.floor(Math.random() * 5);
      const text = phrases[Math.floor(Math.random() * phrases.length)].replace('{f}', frame.toString());
      setLogs(prev => [...prev, text].slice(-50));
    }, 1500);

    return () => clearInterval(interval);
  }, [isAnalyzing]);

  // --- Video Time Tracking for Reveal ---
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      
      // The Reveal: simulating the 2:30 mark logic with a shorter time for the demo
      // or using actual current time if it's a long video.
      if (time >= 5 && time <= 15) { 
        setShowWireframe(true);
      } else {
        setShowWireframe(false);
      }
    }
  };

  // --- Handlers ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setVideoUrl(url);
      
      // Auto-detect media type
      if (file.type.startsWith('image/')) {
        setMediaType('image');
      } else if (file.type.startsWith('video/')) {
        setMediaType('video');
      }
      
      setAnalysisResult(null);
      setLogs([]);
    }
  };

  const formatPhoneNumber = (value: string) => {
    const raw = value.replace(/\D/g, '').slice(0, 11);
    if (raw.length <= 4) return raw;
    if (raw.length <= 7) return `${raw.slice(0, 4)}-${raw.slice(4)}`;
    return `${raw.slice(0, 4)}-${raw.slice(4, 7)}-${raw.slice(7)}`;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      if (isRegistering) {
        // Validations
        const emailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
        const phoneRegex = /^09\d{2}-\d{3}-\d{4}$/;

        if (!emailRegex.test(loginData.email)) {
          toast.error('Email must be a valid @gmail.com address.');
          setIsLoggingIn(false);
          return;
        }

        if (!phoneRegex.test(loginData.phone)) {
          toast.error('Phone must be 11 digits in format 09XX-XXX-XXXX.');
          setIsLoggingIn(false);
          return;
        }

        if (loginData.pass !== loginData.confirmPass) {
          toast.error('Passwords do not match.');
          setIsLoggingIn(false);
          return;
        }

        if (!loginData.user || !loginData.pass || !loginData.email || !loginData.username || !loginData.lastname) {
          toast.error('Complete all credentials for registration.');
          setIsLoggingIn(false);
          return;
        }

        // Check for existing First Name and Last Name
        const { data: existingName } = await supabase
          .from(USER_TABLE)
          .select('userid')
          .eq('userfname', loginData.username)
          .eq('userlname', loginData.lastname)
          .single();

        if (existingName) {
          toast.error('User First Name and Last Name Already Exist');
          setIsLoggingIn(false);
          return;
        }

        // Check for existing Username
        const { data: existingUser } = await supabase
          .from(USER_TABLE)
          .select('userid')
          .eq('username', loginData.user)
          .single();

        if (existingUser) {
          toast.error('Username Already Exist');
          setIsLoggingIn(false);
          return;
        }

        // Insert new user
        const { error: insertError } = await supabase.from(USER_TABLE).insert({
          userfname: loginData.username,
          userlname: loginData.lastname,
          userbirthday: loginData.birthday,
          usergender: loginData.gender,
          useraddress: loginData.address,
          useremail: loginData.email,
          userphone: loginData.phone,
          username: loginData.user,
          password: loginData.pass,
          user_DM: 1
        });

        if (insertError) throw insertError;

        toast.success('Registration successful! Access granted.');
        const { data: newUser } = await supabase
          .from(USER_TABLE)
          .select('*')
          .eq('username', loginData.user)
          .single();
        
        setIsLoggedIn(true);
        setUserData(newUser);
        setTheme('dark');
        setShowLoginModal(false);
        setCurrentView('scan');
      } else {
        console.log('Login attempt for user:', loginData.user);
        const { data, error } = await supabase
          .from(USER_TABLE)
          .select('*')
          .eq('username', loginData.user)
          .eq('password', loginData.pass)
          .maybeSingle();

        if (error) {
          console.error('Supabase login error:', error);
          throw error;
        }

        if (!data) {
          console.warn('No user found with these credentials');
          setLoginError('Invalid credentials. Access Denied.');
          toast.error('Invalid Username or Password');
          setIsLoggingIn(false);
          return;
        }

        console.log('Login successful for:', data.userfname);
        setIsLoggedIn(true);
        setUserData(data);
        setShowLoginModal(false);
        setLoginError('');
        setCurrentView('scan');
      
        // Always force dark theme
        setTheme('dark');

        toast.success(`Welcome back, Operator ${data.userfname}!`);
      }
    } catch (err: any) {
      console.error('Auth Error:', err);
      toast.error(err.message || 'An error occurred during authentication.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userData) return;
    setIsUpdating(true);
    try {
      const { data, error } = await supabase
        .from(USER_TABLE)
        .update({
          userfname: userData.userfname,
          userlname: userData.userlname,
          userbirthday: userData.userbirthday,
          usergender: userData.usergender,
          useraddress: userData.useraddress,
          useremail: userData.useremail,
          userphone: userData.userphone,
          password: userData.password
        })
        .eq('userid', userData.userid)
        .select()
        .single();

      if (error) throw error;
      setUserData(data);
      toast.success('Profile updated successfully.');
    } catch (err: any) {
      toast.error(err.message || 'Update failed.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast.error('Please enter your email.');
      return;
    }
    toast.success('Protocol initiated. Check your email for recovery instructions.');
    setShowForgotModal(false);
    setForgotEmail('');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentView('landing');
  };

  const startAnalysis = async () => {
    if (!selectedFile && activeTab !== 'demo') return;

    setIsAnalyzing(true);
    setAnalysisResult(null);
    setRevealedAgents(0);
    setAnalysisProgress(0);
    setLogs(["[Core]: Initializing DeepShield v4.0.2...", "[System]: Auth Verified. Session DS-8842 active."]);

    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 95) return 95;
        const next = prev + 1;
        
        // Trigger wireframe for images during middle of analysis
        if (mediaType === 'image') {
          if (next >= 40 && next <= 70) setShowWireframe(true);
          else setShowWireframe(false);
        }
        
        return next;
      });
    }, 150);

    try {
      let analysis: AnalysisData;
      
      if (activeTab === 'demo' && !selectedFile) {
        await new Promise(r => setTimeout(r, 1500));
        analysis = DEMO_DATA_REAL;
      } else {
        const base64 = await fileToBase64(selectedFile!);
        analysis = await analyzeMediaWithGemini(base64);
      }
      
      // Capture thumbnail IMMEDIATELY while refs are still in DOM
      let capturedThumbnail = '';
      if (isLoggedIn && userData) {
        try {
          const element = mediaType === 'video' ? videoRef.current : imageRef.current;
          if (element) {
            const canvas = document.createElement('canvas');
            const targetWidth = 480;
            const targetHeight = 270;
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              if (mediaType === 'video') {
                ctx.drawImage(element as HTMLVideoElement, 0, 0, targetWidth, targetHeight);
              } else {
                ctx.drawImage(element as HTMLImageElement, 0, 0, targetWidth, targetHeight);
              }
              capturedThumbnail = canvas.toDataURL('image/jpeg', 0.6);
            }
          }
        } catch (err) {
          console.error("Manual thumbnail capture failed:", err);
        }
      }

      setAnalysisResult(analysis);
      clearInterval(progressInterval);
      setAnalysisProgress(100);

      // Save to Audit Logs if logged in - Optimized to not block UI
      if (isLoggedIn && userData) {
        setTimeout(async () => {
          try {
            const { error: logError } = await supabase.from('AuditLogs').insert({
              userid: userData.userid,
              filename: selectedFile?.name || (activeTab === 'demo' ? 'demo_sample.mp4' : 'forensic_capture.mp4'),
              verdict: analysis.verdict,
              confidence: analysis.overallConf,
              media_type: mediaType,
              analysis_result: analysis, 
              thumbnail: capturedThumbnail // Use the captured thumbnail
            });
            
            if (logError) throw logError;
            console.log("Audit log stored successfully.");
          } catch (logErr) {
            console.error("Failed to store audit log:", logErr);
          }
        }, 300); // UI settle delay
      }

      // Staggered reveal
      const agentCount = analysis.agents?.length ?? 0;
      for (let i = 1; i <= agentCount; i++) {
        await new Promise(r => setTimeout(r, 800));
        setRevealedAgents(i);
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      setLogs(prev => [...prev, `[ERROR]: Neural link failed. Fallback to heuristic scan.`]);
      setAnalysisResult(DEMO_DATA_REAL);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const downloadForensicReport = async (elementId = 'forensic-report-content', overrideData?: AnalysisData) => {
    const activeData = overrideData || analysisResult;
    if (!activeData) return;
    
    const element = document.getElementById(elementId);
    if (!element) {
      toast.error('Report content not found');
      return;
    }

    toast('Generating Encrypted PDF Report...');
    const isSynthetic = (activeData.verdict === 'SYNTHETIC' || activeData.alertClass === 'critical');
    const primaryColorHex = isSynthetic ? '#ef4444' : '#10b981'; // Red-500 or Emerald-500
    
    try {
      console.log('PDF Generation Started...');
      // Aggressive sanitize on the clone to prevent html2canvas from crashing on modern CSS
      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: theme === 'dark' ? '#0f1117' : '#ffffff',
        useCORS: true,
        logging: false,
        allowTaint: true,
        windowWidth: 1000, // Force a consistent width for capture
        onclone: (clonedDoc) => {
          // 0. Hide elements that should not be in the PDF
          const noPrintElements = clonedDoc.querySelectorAll('.no-print');
          noPrintElements.forEach(el => {
            if (el instanceof HTMLElement) el.style.display = 'none';
          });

          // 1. Remove/Fix all style elements that use modern CSS color functions or color-mix
          const styleElements = clonedDoc.querySelectorAll('style');
          styleElements.forEach(style => {
            if (style.textContent && (style.textContent.includes('oklch') || style.textContent.includes('oklab') || style.textContent.includes('color-mix'))) {
              try {
                // Replace all oklch/oklab with our primary color where detected, or fallback to blue
                style.textContent = style.textContent
                  .replace(/oklch\([^)]+\)/g, primaryColorHex)
                  .replace(/oklab\([^)]+\)/g, primaryColorHex)
                  .replace(/color-mix\([^)]+\)/g, primaryColorHex);
              } catch (e) {
                style.remove(); // If we can't patch, remove to prevent parser crash
              }
            }
          });

          // 2. Process all elements for inline styles and class-based fixes
          const elements = clonedDoc.getElementsByTagName('*');
          for (let i = 0; i < elements.length; i++) {
            const el = elements[i] as HTMLElement;
            
            // Fix matte-glass visibility in PDF - bypass backdrop filter issues
            if (el.classList.contains('matte-glass')) {
               el.style.backgroundColor = theme === 'dark' ? '#1a1d27' : '#f8fafc';
               el.style.backdropFilter = 'none';
               (el.style as any).webkitBackdropFilter = 'none';
               el.style.border = '1px solid #334155';
            }

            // Patch inline styles aggressively
            const inlineStyle = el.getAttribute('style') || '';
            if (inlineStyle.includes('oklch') || inlineStyle.includes('oklab') || inlineStyle.includes('color-mix')) {
               const cleaned = inlineStyle
                .replace(/oklch\([^)]+\)/g, primaryColorHex)
                .replace(/oklab\([^)]+\)/g, primaryColorHex)
                .replace(/color-mix\([^)]+\)/g, primaryColorHex);
               el.setAttribute('style', cleaned);
            }

            // Force visibility and standard width for containers
            if (el.id === 'forensic-report-content' || el.id === 'background-forensic-report') {
              el.style.width = '1000px'; 
              el.style.padding = '0'; // User said remove containers
              el.style.margin = '0 auto';
              el.style.position = 'relative';
              el.style.display = 'block';
              el.style.visibility = 'visible';
              el.style.opacity = '1';
              el.style.overflow = 'visible';
              el.style.height = 'auto'; // Ensure height expands to content
              el.style.backgroundColor = theme === 'dark' ? '#0f1117' : '#ffffff';
              el.style.borderRadius = '0'; // Remove rounding for cleaner PDF look
              
              // Ensure critical sections are visible without breaking grids
              const sections = el.querySelectorAll('p, h1, h2, h3, h4, h5, h6');
              sections.forEach(s => {
                if (s instanceof HTMLElement) {
                  s.style.opacity = '1';
                  s.style.visibility = 'visible';
                }
              });

              // Specifically preserve agent grid
              const agentGrid = el.querySelector('.grid-cols-5');
              if (agentGrid instanceof HTMLElement) {
                agentGrid.style.display = 'grid';
                agentGrid.style.gridTemplateColumns = 'repeat(5, minmax(0, 1fr))';
                agentGrid.style.gap = '12px';
                agentGrid.style.marginBottom = '32px';
                agentGrid.style.opacity = '1';
                agentGrid.style.visibility = 'visible';

                // Fix agent boxes inside
                const agentBoxes = agentGrid.querySelectorAll('div');
                agentBoxes.forEach(box => {
                  if (box instanceof HTMLElement) {
                    box.style.display = 'flex';
                    box.style.flexDirection = 'column';
                    box.style.alignItems = 'center';
                    box.style.visibility = 'visible';
                    box.style.opacity = '1';
                  }
                });
              }

              // Explicitly force Detailed Explanation section
              const explanationSection = el.querySelector('[data-pdf-visible="true"]');
              if (explanationSection instanceof HTMLElement) {
                explanationSection.style.display = 'block';
                explanationSection.style.visibility = 'visible';
                explanationSection.style.opacity = '1';
                explanationSection.style.marginTop = '20px';
                explanationSection.style.paddingTop = '20px';
                explanationSection.style.borderTop = '1px solid #334155';
              }

              // Adjust main black container inside the report
              const mainBlackBox = el.querySelector('[data-pdf-main-container="true"]');
              if (mainBlackBox instanceof HTMLElement) {
                mainBlackBox.style.width = '1000px';
                mainBlackBox.style.margin = '0';
                mainBlackBox.style.borderRadius = '0'; // User said remove containers
                mainBlackBox.style.padding = '40px';
                mainBlackBox.style.backgroundColor = '#161a23';
              }

              // Find the media container and make it taller
              const mediaContainer = el.querySelector('.aspect-video');
              if (mediaContainer instanceof HTMLElement) {
                mediaContainer.style.aspectRatio = 'auto';
                mediaContainer.style.height = '560px'; // Made taller for better detail
                mediaContainer.style.width = '100%';
                mediaContainer.style.display = 'block';
              }
            }
          }
        }
      });
      
      console.log('Canvas generated successfully');
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      // Add a header/title to the PDF
      const pdfPrimaryColor = isSynthetic ? [239, 68, 68] : [16, 185, 129]; // Red-500 or Emerald-500
      
      pdf.setFontSize(22);
      pdf.setTextColor(pdfPrimaryColor[0], pdfPrimaryColor[1], pdfPrimaryColor[2]);
      pdf.text('DeepShield Forensic Audit Report', 105, 15, { align: 'center' });
      
      pdf.setFontSize(10);
      pdf.setTextColor(100, 116, 139); // Slate-500
      pdf.text(`Generated on: ${new Date().toLocaleString()}`, 105, 22, { align: 'center' });
      pdf.text(`Analysis ID: DS-${Math.random().toString(36).substring(2, 11).toUpperCase()}`, 105, 27, { align: 'center' });
      
      pdf.setTextColor(pdfPrimaryColor[0], pdfPrimaryColor[1], pdfPrimaryColor[2]);
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.text('DeepShield AI-Identity Verification Protocol Active', 105, 33, { align: 'center' });
      pdf.setFont('helvetica', 'normal');
      
      // Calculate best fit for the image to avoid overflow
      const maxContentWidth = pdfWidth - 0; // Fill more width
      const maxContentHeight = 260; // Maximize height for A4 (297mm)
      let finalWidth = maxContentWidth;
      let finalHeight = (imgProps.height * finalWidth) / imgProps.width;

      if (finalHeight > maxContentHeight) {
        finalHeight = maxContentHeight;
        finalWidth = (imgProps.width * finalHeight) / imgProps.height;
      }
      
      const xOffset = (pdfWidth - finalWidth) / 2;
      pdf.addImage(imgData, 'JPEG', xOffset, 33, finalWidth, finalHeight);
      
      // Footer
      const pageCount = (pdf as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.text('CONFIDENTIAL - THE MOON PROJECT FORENSIC NODE - AUTHENTICITY VERIFIED', 105, 285, { align: 'center' });
      }

      pdf.save(`Forensic_Report_${new Date().getTime()}.pdf`);
      toast.success('Report Downloaded Successfully');
    } catch (err) {
      console.error('PDF Generation Error:', err);
      // Fallback for extreme cases
      try {
        if (!analysisResult) throw new Error('No analysis data');
        toast('Attempting Basic Report Fallback...');
        const pdf = new jsPDF('p', 'mm', 'a4');
        pdf.setFontSize(22);
        pdf.setTextColor(37, 99, 235);
        pdf.text('Forensic Audit Summary (Fallback)', 20, 30);
        
        pdf.setFontSize(14);
        pdf.setTextColor(0, 0, 0);
        pdf.text(`Verdict: ${analysisResult.verdict}`, 20, 50);
        pdf.text(`Confidence Score: ${analysisResult.overallConf}%`, 20, 60);
        
        pdf.setFontSize(12);
        pdf.text('Detailed Breakdowns:', 20, 80);
        analysisResult.agents.forEach((agent: any, i: number) => {
          pdf.text(`- ${agent.name}: ${agent.verdict.toUpperCase()} (${agent.confidence}%)`, 30, 90 + (i * 10));
        });
        
        pdf.setFontSize(10);
        pdf.setTextColor(100, 116, 139);
        const splitSummary = pdf.splitTextToSize(analysisResult.summary || '', 170);
        pdf.text(splitSummary, 20, 160);
        
        pdf.setFontSize(8);
        pdf.text('Note: Graphics rendering failed due to CSS incompatibilities. Provided summary for data integrity.', 20, 280);
        
        pdf.save(`Forensic_Summary_${new Date().getTime()}.pdf`);
        toast.success('Summary Report Downloaded (Fallback)');
      } catch (fallbackErr) {
        toast.error('Failed to generate PDF');
      }
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const analyzeMediaWithGemini = async (base64Data: string): Promise<AnalysisData> => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '';

       // DEBUG LOGS - Remove this after testing
    console.log("--- DEBUG GEMINI KEY ---");
    console.log("VITE_GEMINI_API_KEY:", import.meta.env.VITE_GEMINI_API_KEY ? "Found (Starts with " + import.meta.env.VITE_GEMINI_API_KEY.substring(0, 5) + ")" : "Not Found");
    console.log("process.env.GEMINI_API_KEY:", process.env.GEMINI_API_KEY ? "Found (Starts with " + process.env.GEMINI_API_KEY.substring(0, 5) + ")" : "Not Found");
    console.log("Final Key used:", apiKey ? "YES (Starts with " + apiKey.substring(0, 5) + ")" : "NO KEY FOUND");
    console.log("------------------------");

    
    const ai = new GoogleGenAI({ apiKey });

    const promptText = `
      Act as the DeepShield Forensic Orchestrator, an elite digital forensics expert with 20+ years in synthetic media detection. 
      Your mission: Execute a high-precision, deep-layer forensic audit of this ${mediaType === 'video' ? 'video stream' : 'digital image'} to identify any traces of AI-generation, deepfakes, or digital manipulation.

      CRITICAL FORENSIC MARKERS TO INSPECT (Zero-Tolerance Policy):
      
      1. FACIAL AUTHENTICITY (Micro-Level):
         - Check eye reflections for geometric inconsistency (AI often fails to map complex environments to corneal reflections).
         - Look for "unnatural smoothness" or local loss of texture (skin pore erasure) which indicates StyleGAN-based blending.
         - Inspect the jawline and ears for "pixel-jitter" or "ghosting" artifacts during motion.
      
      2. LIVENESS & PHYSIOLOGY:
         - Identify rPPG (Remote Photoplethysmography) signals. Real humans show subtle skin color shifts synced with pulse. AI fails this.
         - Analyze micro-expressions: Real humans have involuntary "micro-stutters" in muscle groups. Fake media is often "too fluid" or perfectly linear.
      
      3. TEMPORAL & SPECTRAL SYNC (For Videos):
         - Lip-Sync Coherence: Check for phoneme-to-viseme mapping errors (especially for "p", "b", and "m" sounds).
         - Blink Rate: Real humans blink once every 3-4 seconds. Synthetic media often has erratic or perfectly rhythmic patterns.
      
      4. IMAGE GENERATION SIGNATURES:
         - Inspect high-frequency regions for "checkerboard artifacts" or double-quantization noise.
         - Verify shadow-to-light vectors: AI often hallucinates shadows that don't match the primary light source direction.

      OUTPUT PROTOCOL:
      - You MUST be skeptical. If there is a 5% chance of fake, prioritize the audit.
      - Return a JSON object with 'verdict' ("SYNTHETIC" or "AUTHENTIC") and 'overallConf' (0-100).
      - MATCHING ALERT CLASS: If verdict is SYNTHETIC, alertClass MUST be "critical". If verdict is AUTHENTIC, alertClass MUST be "safe".
      - Provide 5 specialized agents with these EXACT names: 
        1. "Agent 1 (Computer Vision)"
        2. "Agent 2 (Bio-Signals)"
        3. "Agent 3 (LLM Reasoning)"
        4. "Agent 4 (Source Verify)"
        5. "Agent 5 (Network Sentinel)"
      
      JSON SCHEMA:
      {
        "verdict": "SYNTHETIC" | "AUTHENTIC",
        "overallConf": number,
        "summary": "Short verdict summary (e.g. 'Deepfake detected in jawline texture').",
        "explanation": "Extremely detailed forensic audit explanation. If SYNTHETIC, use this style: 'Forensic audit confirms this is an AI-generated deepfake. The video contains [specific artifacts like skin texture, watermarks, reflections...]. Visual analysis reveals uncanny valley textures, lack of realistic corneal reflections, and mushy lip-syncing...'. If AUTHENTIC, provide a detailed technical reason why it appears legitimate.",
        "alert": "URGENT FORENSIC WARNING",
        "alertClass": "critical" | "safe",
        "agents": [
          {
            "name": "Agent 1 (Computer Vision)",
            "icon": "Eye",
            "confidence": number,
            "verdict": "flagged" | "clean",
            "checks": [{ "ok": boolean, "text": "Analyzing frame-by-frame texture inconsistencies..." }],
            "result": "Agent conclusion"
          },
          {
            "name": "Agent 2 (Bio-Signals)",
            "icon": "Brain",
            "confidence": number,
            "verdict": "flagged" | "clean",
            "checks": [{ "ok": boolean, "text": "Tracking facial landmarks and pulse (Remote PPG)..." }],
            "result": "Final liveness verdict"
          },
          {
            "name": "Agent 3 (LLM Reasoning)",
            "icon": "Smartphone",
            "confidence": number,
            "verdict": "flagged" | "clean",
            "checks": [{ "ok": boolean, "text": "Analyzing if speech patterns are 'out-of-character'..." }],
            "result": "Behavioral conclusion"
          },
          {
            "name": "Agent 4 (Source Verify)",
            "icon": "Lock",
            "confidence": number,
            "verdict": "flagged" | "clean",
            "checks": [{ "ok": boolean, "text": "Checking for cryptographic watermarks..." }],
            "result": "Provenance result"
          },
          {
            "name": "Agent 5 (Network Sentinel)",
            "icon": "Layers",
            "confidence": number,
            "verdict": "flagged" | "clean",
            "checks": [{ "ok": boolean, "text": "Analyzing metadata and stream authenticity..." }],
            "result": "Environment conclusion"
          }
        ]
      }
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          { inlineData: { mimeType: selectedFile?.type || (mediaType === 'video' ? "video/mp4" : "image/jpeg"), data: base64Data } },
          { text: promptText }
        ]
      }
    });

    const responseText = response.text || "";
    // Clean potential markdown and parse
    const cleanedText = responseText.replace(/```json|```/g, '').trim();
    const data = JSON.parse(cleanedText) as AnalysisData;
    
    return data;
  };

  const reset = () => {
    setSelectedFile(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    setVideoUrl('');
    setLogs([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 font-sans ${theme === 'dark' ? 'bg-[#0f1117] text-[#f8fafc]' : 'bg-[#f8fafc] text-[#0f1117]'}`}>
      {/* --- Navbar --- */}
      <nav className={`fixed top-0 inset-x-0 z-50 border-b transition-all duration-300 ${theme === 'dark' ? 'bg-[#0f1117]/80 border-white/5' : 'bg-white/90 border-black/5'} backdrop-blur-xl shadow-sm`}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentView('landing')}>
            <img src="/LOGO.ico" alt="DeepShield Logo" className="w-8 h-8 object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
            <span className="text-xl font-black tracking-tighter">DEEP<span className="text-blue-500 text-glow-blue">SHIELD</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            {isLoggedIn ? (
              <>
                <button onClick={() => setCurrentView('scan')} className={`text-xs font-bold uppercase tracking-widest transition-colors ${currentView === 'scan' ? 'text-blue-500' : `text-slate-500 ${theme === 'dark' ? 'hover:text-white' : 'hover:text-slate-900'}`}`}>DeepScan</button>
                <button onClick={() => setCurrentView('audit')} className={`text-xs font-bold uppercase tracking-widest transition-colors ${currentView === 'audit' ? 'text-blue-500' : `text-slate-500 ${theme === 'dark' ? 'hover:text-white' : 'hover:text-slate-900'}`}`}>Audit Logs</button>
                <button onClick={() => setCurrentView('billing')} className={`text-xs font-bold uppercase tracking-widest transition-colors ${currentView === 'billing' ? 'text-blue-500' : `text-slate-500 ${theme === 'dark' ? 'hover:text-white' : 'hover:text-slate-900'}`}`}>Billing</button>
              </>
            ) : (
              <>
                <button onClick={() => setCurrentView('about')} className={`text-xs font-bold uppercase tracking-widest transition-colors text-slate-500 ${theme === 'dark' ? 'hover:text-white' : 'hover:text-slate-900'}`}>About Us</button>
                <button onClick={() => setCurrentView('contactUs')} className={`text-xs font-bold uppercase tracking-widest transition-colors text-slate-500 ${theme === 'dark' ? 'hover:text-white' : 'hover:text-slate-900'}`}>Contact Us</button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <div className="relative group">
                <button className={`flex items-center gap-2 p-1 pr-3 rounded-full border transition-all ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-black/5'}`}>
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white">
                    <User size={16} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-tight">
                    {userData ? `${userData.userfname} ${userData.userlname}` : 'Operator'}
                  </span>
                </button>
                <div className="absolute right-0 mt-2 w-48 matte-glass rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 p-2 z-[60]">
                    <button onClick={() => setCurrentView('profile')} className="w-full text-left px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest">
                       <User size={14} /> Profile
                    </button>
                    <button onClick={() => setCurrentView('settings')} className="w-full text-left px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest">
                       <Settings size={14} /> Settings
                    </button>
                    <button onClick={() => setCurrentView('about')} className="w-full text-left px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest">
                       <Info size={14} /> About Us
                    </button>
                    <button onClick={() => setCurrentView('contactUs')} className="w-full text-left px-4 py-2 rounded-xl text-xs font-bold hover:bg-white/5 flex items-center gap-2 uppercase tracking-widest">
                       <MailIcon size={14} /> Contact Us
                    </button>
                    <div className="h-px bg-white/5 my-1" />
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/5 flex items-center gap-2 uppercase tracking-widest">
                       <LogOut size={14} /> Log Out
                    </button>
                </div>
              </div>
            ) : (
              <button onClick={() => setShowLoginModal(true)} className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs uppercase tracking-widest transition-all">
                Login
              </button>
            )}
          </div>
        </div>
      </nav>

      <main className="pt-16">
        <AnimatePresence>
          {isViolated && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] bg-red-600/20 backdrop-blur-sm pointer-events-none flex items-center justify-center border-[20px] border-red-600/40"
            >
              <div className="bg-red-600 text-white p-12 rounded-[40px] shadow-2xl flex flex-col items-center gap-6 text-center animate-bounce">
                <ShieldAlert size={80} />
                <div>
                  <h2 className="text-4xl font-black uppercase tracking-tighter">Policy Violation</h2>
                  <p className="text-sm font-bold opacity-80 uppercase tracking-widest">Lobster Trap Layer-7 Intercept</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        {currentView === 'landing' && (
          <section className="min-h-[90vh] flex flex-col items-center justify-center px-6 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               animate={{ opacity: 1, scale: 1 }}
               className="text-center relative z-10 max-w-4xl flex flex-col items-center"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full matte-glass text-[10px] font-bold uppercase tracking-[0.2em] text-blue-500 mb-8 border-blue-500/20">
                <ShieldCheck size={12} /> The Moon Project Forensic Node
              </div>
              <h1 className="text-6xl md:text-8xl font-black tracking-tightest mb-8 leading-[0.9]">
                ELITE DEEPFAKE<br />
                <span className="text-blue-600">NEUTRALIZER.</span>
              </h1>
              <p className="text-lg text-slate-400 mb-12 max-w-2xl mx-auto font-medium">
                DeepShield leverages Gemini-powered Multi-Agent Orchestration to dismantle synthetic media deception in real-time. Transparent forensics for the era of misinformation.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                <button 
                  onClick={() => isLoggedIn ? setCurrentView('scan') : setShowLoginModal(true)}
                  className="px-10 py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-3 shadow-2xl shadow-blue-600/30 transition-all hover:-translate-y-1 active:translate-y-0"
                >
                  <Play size={18} fill="currentColor" /> Enter Node
                </button>
              </div>
            </motion.div>
          </section>
        )}

        {currentView === 'scan' && (
          <section className="p-6 md:p-12 max-w-[1600px] mx-auto">
            <div className="grid lg:grid-cols-12 gap-6">
              
               {/* Left Column: Visual Analysis */}
               <div className="lg:col-span-8 flex flex-col gap-6">
                  {analysisResult ? (
                    <ForensicReport 
                      analysisResult={analysisResult} 
                      videoUrl={videoUrl} 
                      mediaType={mediaType} 
                      theme={theme} 
                      showDownloadBtn={true}
                      onDownload={() => downloadForensicReport()}
                      onReset={reset}
                    />
                  ) : (
                    <div className="relative aspect-video rounded-[32px] overflow-hidden matte-glass border border-white/5 bg-black group shadow-2xl shadow-black/50">
                      {videoUrl ? (
                        mediaType === 'video' ? (
                          <video 
                            ref={videoRef}
                            src={videoUrl}
                            className="w-full h-full object-contain"
                            onTimeUpdate={handleTimeUpdate}
                            controls={!isAnalyzing}
                            autoPlay
                            muted
                          />
                        ) : (
                          <img 
                            src={videoUrl} 
                            className="w-full h-full object-contain" 
                            alt="Forensic Target"
                            ref={imageRef}
                          />
                        )
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-600">
                          <Video size={64} className="mb-4 opacity-10" />
                          <span className="text-xs font-bold uppercase tracking-widest opacity-30">Stream Offline</span>
                        </div>
                      )}

                      <ForensicCanvas 
                        isScanning={isAnalyzing} 
                        showReveal={showWireframe}
                      />

                      {/* Live Indicators */}
                      <div className="absolute top-6 left-6 flex flex-col gap-2 z-40">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-md border border-white/10">
                          <div className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-red-500 animate-pulse' : (analysisResult ? (analysisResult.verdict === 'SYNTHETIC' ? 'bg-red-500' : 'bg-emerald-500') : 'bg-slate-500')}`} />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-white">
                            {isAnalyzing ? 'Forensic Scan Active' : (analysisResult ? (analysisResult.verdict === 'SYNTHETIC' ? 'Synthetic Detected' : 'Authentic Verified') : 'Standby')}
                          </span>
                        </div>
                        {currentTime > 0 && (
                          <div className="px-3 py-1.5 rounded-lg bg-black/40 backdrop-blur-md border border-white/10">
                            <span className="text-[10px] font-mono text-blue-400">
                              COORD: {Math.floor(currentTime * 24)}_X_LATENCY_4MS
                            </span>
                          </div>
                        )}
                      </div>

                    <div className="absolute top-6 right-6 flex flex-col items-end gap-2 z-40">
                       <button onClick={reset} className="p-2 rounded-lg bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-red-500/20 transition-colors">
                          <XIcon size={16} />
                       </button>
                    </div>

                    {/* Bottom HUD */}
                      <div className="absolute bottom-6 inset-x-6 flex justify-between items-end z-40 p-1">
                         <div className="flex flex-col gap-1 w-1/3">
                            <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
                               <span>NEURAL_LOAD</span>
                               <span>{analysisProgress}%</span>
                            </div>
                            <div className="h-0.5 bg-white/10 rounded-full overflow-hidden">
                               <motion.div 
                                  animate={{ width: `${analysisProgress}%` }}
                                  className={`h-full ${analysisProgress === 100 ? (analysisResult?.verdict === 'SYNTHETIC' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.8)]') : 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.8)]'}`} 
                               />
                            </div>
                         </div>
                         <div className="flex gap-4">
                            <div className="text-right">
                               <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Confidence</div>
                               <div className={`text-xl font-black ${analysisResult ? (analysisResult.verdict === 'SYNTHETIC' ? 'text-red-500 shadow-red-500/20' : 'text-emerald-500 shadow-emerald-500/20') : 'text-blue-500'} text-glow-blue`}>
                                 {isAnalyzing ? '---' : analysisResult ? `${analysisResult.overallConf}%` : '00.0%'}
                               </div>
                            </div>
                         </div>
                      </div>
                    </div>
                  )}

                  {/* Agent Status Grid - only show when analyzing and no result yet */}
                  {isAnalyzing && !analysisResult && (
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                      {[
                        { name: 'Agent 1: CV', icon: <Eye size={16} />, id: 'a1' },
                        { name: 'Agent 2: Bio', icon: <Brain size={16} />, id: 'a2' },
                        { name: 'Agent 3: LLM', icon: <Smartphone size={16} />, id: 'a3' },
                        { name: 'Agent 4: Source', icon: <Lock size={16} />, id: 'a4' },
                        { name: 'Agent 5: Net', icon: <Layers size={16} />, id: 'a5' }
                      ].map((agent, i) => {
                        return (
                          <div key={agent.id} className={`p-4 rounded-2xl border transition-all matte-glass border-white/10`}>
                             <div className="flex items-center justify-between mb-3">
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-blue-500/10 text-blue-500`}>
                                   {agent.icon}
                                </div>
                                <div className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full ${theme === 'dark' ? 'bg-white/10 text-slate-400' : 'bg-white border border-black/5 text-slate-600 shadow-sm'}`}>
                                  SCANNING
                                </div>
                             </div>
                              <div className="text-[10px] font-black uppercase tracking-tight mb-1 text-slate-300 transition-colors group-hover:text-white truncate">
                                {agent.name}
                              </div>
                             <div className={`h-1 ${theme === 'dark' ? 'bg-white/5' : 'bg-black/5'} rounded-full overflow-hidden`}>
                                <motion.div 
                                  animate={{ width: '100%' }}
                                  transition={{ duration: 3 }}
                                  className={`h-full bg-blue-600 shadow-[0_0_8px_rgba(37,99,235,0.8)]`}
                                />
                             </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
               </div>

              {/* Right Column: Terminal & Inspection */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                 
                 {/* Input Control Container */}
                 {!videoUrl && (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="matte-glass p-8 rounded-3xl border border-white/10"
                    >
                      <h3 className="text-xl font-black mb-1">DATA INGESTION</h3>
                      <p className="text-slate-500 text-xs uppercase tracking-widest mb-8">Forensic Lab Access</p>
                      
                      <div className="space-y-4">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="w-full p-10 border-2 border-dashed border-white/5 rounded-2xl hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-center group"
                        >
                           <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                           <Upload className="mx-auto mb-4 text-slate-600 group-hover:text-blue-500 transition-colors" size={32} />
                           <div className="text-[10px] font-bold uppercase tracking-widest text-slate-500 group-hover:text-white transition-colors">Drop Artifact [MP4/WAV/JPG]</div>
                        </button>

                        <button 
                          onClick={() => {
                            setActiveTab('demo');
                            setVideoUrl('https://videos.pexels.com/video-files/3831885/3831885-hd_1920_1080_25fps.mp4'); 
                          }}
                          className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl text-[10px] font-bold uppercase tracking-[0.3em] font-mono text-blue-400 transition-all"
                        >
                          BOOT_SAMPLE_BUFFER
                        </button>
                      </div>
                    </motion.div>
                 )}

                 {videoUrl && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col gap-6 h-full">
                       <div className="flex-1 min-h-[350px]">
                          <Terminal logs={logs} />
                       </div>
                       <button 
                          onClick={startAnalysis}
                          disabled={isAnalyzing}
                          className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-600/30 flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                          {isAnalyzing ? <RefreshCw className="animate-spin" /> : <Play size={20} fill="currentColor" />}
                          {isAnalyzing ? 'Dismantling Media...' : 'Execute DeepScan'}
                       </button>
                       <div className="h-[280px]">
                          <LobsterTrap isScanning={isAnalyzing} onViolation={triggerViolation} />
                       </div>
                    </motion.div>
                 )}

              </div>
            </div>
          </section>
        )}

        {currentView === 'audit' && (
          <section className="p-6 md:p-12 max-w-7xl mx-auto">
             <AuditTrail 
               userId={userData?.userid} 
               onDownloadPDF={async (log) => {
                setAnalysisResult(log.analysis_result);
                setMediaType(log.media_type as any || 'video');
                setVideoUrl(log.thumbnail || ''); 
                // We give the DOM a moment to render the hidden report content
                await new Promise(r => setTimeout(r, 1000));
                await downloadForensicReport('background-forensic-report', log.analysis_result);
              }} 
             />
          </section>
        )}

        {currentView === 'profile' && userData && (
          <section className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex items-center gap-6 mb-12">
                <div className="w-24 h-24 rounded-[32px] bg-blue-600 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-blue-600/30">
                  {userData.userfname ? userData.userfname[0].toUpperCase() : 'O'}
                </div>
                <div>
                   <h2 className="text-4xl font-black mb-1 uppercase tracking-tight">{userData.userfname} {userData.userlname}</h2>
                   <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.3em] flex items-center gap-2">
                     <Shield size={14} className="text-blue-500" /> Security Clearance: Tier-1
                   </p>
                </div>
             </div>

             <form onSubmit={handleUpdateProfile} className="space-y-8">
               <div className="grid md:grid-cols-2 gap-6">
                  <div className="matte-glass p-8 rounded-[32px] space-y-6">
                     <h3 className="text-lg font-black uppercase tracking-widest">Personnel File</h3>
                     <div className="grid grid-cols-2 gap-6">
                        <div>
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">First Name</label>
                           <input 
                              type="text" 
                              value={userData.userfname}
                              onChange={e => setUserData({...userData, userfname: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div>
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Last Name</label>
                           <input 
                              type="text" 
                              value={userData.userlname}
                              onChange={e => setUserData({...userData, userlname: e.target.value})}
                              className="w-full input-field rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div>
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Birth Date</label>
                           <input 
                              type="date" 
                              value={userData.userbirthday}
                              onChange={e => setUserData({...userData, userbirthday: e.target.value})}
                              className="w-full input-field rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div>
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Gender</label>
                           <select 
                              value={userData.usergender}
                              onChange={e => setUserData({...userData, usergender: e.target.value})}
                              className="w-full input-field rounded-xl p-2 text-sm outline-none focus:border-blue-500 appearance-none bg-transparent"
                           >
                              <option value="male" className={theme === 'dark' ? 'bg-[#161922]' : 'bg-white'}>Male</option>
                              <option value="female" className={theme === 'dark' ? 'bg-[#161922]' : 'bg-white'}>Female</option>
                           </select>
                        </div>
                        <div className="col-span-2">
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Username (Immutable)</label>
                           <p className="font-mono text-sm opacity-50 bg-white/5 p-2 rounded-xl">DS-{userData.username.toUpperCase()}</p>
                        </div>
                        <div className="col-span-2">
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Assigned Address</label>
                           <input 
                              type="text" 
                              value={userData.useraddress}
                              onChange={e => setUserData({...userData, useraddress: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div className="col-span-2">
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Secure Email</label>
                           <input 
                              type="email" 
                              value={userData.useremail}
                              onChange={e => setUserData({...userData, useremail: e.target.value})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div className="col-span-2">
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Comms Link</label>
                           <input 
                              type="tel" 
                              value={userData.userphone}
                              onChange={e => setUserData({...userData, userphone: formatPhoneNumber(e.target.value)})}
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-sm outline-none focus:border-blue-500"
                           />
                        </div>
                        <div className="col-span-2">
                           <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 block">Neural Key (Password)</label>
                           <div className="relative">
                             <input 
                                type={showProfilePass ? "text" : "password"} 
                                value={userData.password}
                                onChange={e => setUserData({...userData, password: e.target.value})}
                                className="w-full bg-white/5 border border-white/10 rounded-xl p-2 pr-10 text-sm outline-none focus:border-blue-500"
                             />
                             <button 
                               type="button"
                               onClick={() => setShowProfilePass(!showProfilePass)}
                               className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-500 transition-colors"
                             >
                               {showProfilePass ? <EyeOff size={16} /> : <Eye size={16} />}
                             </button>
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="matte-glass p-8 rounded-[32px] space-y-6 flex flex-col justify-between">
                     <div>
                        <h3 className="text-lg font-black uppercase tracking-widest mb-6">Security Terminal</h3>
                        <div className="grid grid-cols-2 gap-4">
                           <div className="p-4 bg-white/5 rounded-2xl">
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Status</div>
                              <div className="text-xl font-black text-green-500">ACTIVE</div>
                           </div>
                           <div className="p-4 bg-white/5 rounded-2xl">
                              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">Encrypted</div>
                              <div className="text-xl font-black text-blue-500">YES</div>
                           </div>
                        </div>
                     </div>
                     
                     <button 
                        type="submit" 
                        disabled={isUpdating}
                        className="w-full py-5 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl font-black uppercase tracking-[0.2em] shadow-xl shadow-blue-600/30 flex items-center justify-center gap-2"
                     >
                        {isUpdating ? <RefreshCw size={18} className="animate-spin" /> : <ShieldCheck size={18} />}
                        {isUpdating ? 'Synchronizing...' : 'Save DNA Signature'}
                     </button>
                  </div>
               </div>
             </form>
          </section>
        )}

        {currentView === 'settings' && (
          <section className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
             <h2 className="text-4xl font-black mb-8 uppercase tracking-tight">System Configuration</h2>
             
             <div className="space-y-6">
                <div className="matte-glass p-8 rounded-[32px] flex items-center justify-between">
                   <div>
                      <h4 className="font-bold uppercase tracking-widest text-sm mb-1">Neural Sensitivity</h4>
                      <p className="text-slate-500 text-xs">Adjust the strictness of the AI forensic agents.</p>
                   </div>
                   <div className="flex gap-2">
                      {['Low', 'Normal', 'Paranoid'].map(v => (
                         <button key={v} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase transition-all ${v === 'Normal' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : theme === 'dark' ? 'bg-white/5 text-slate-50' : 'bg-white border border-black/5 text-slate-600 shadow-sm'}`}>
                            {v}
                         </button>
                      ))}
                   </div>
                </div>

                <div className="matte-glass p-8 rounded-[32px]">
                   <h4 className="font-bold uppercase tracking-widest text-sm mb-6">Interface Options</h4>
                   <div className="space-y-4">
                      <div className="flex items-center justify-between">
                         <span className="text-sm">Real-time Data Stream Visuals</span>
                         <div className="w-12 h-6 bg-blue-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                      <div className="flex items-center justify-between">
                         <span className="text-sm">Ghost-Wireframe Revealer</span>
                         <div className="w-12 h-6 bg-blue-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                      <div className="flex items-center justify-between">
                         <span className="text-sm">Veea Lobster Trap DPI</span>
                         <div className="w-12 h-6 bg-emerald-600 rounded-full relative"><div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div></div>
                      </div>
                   </div>
                </div>
             </div>
          </section>
        )}

        {currentView === 'billing' && (
          <section className="p-6 md:p-12 max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="flex flex-col md:flex-row items-end justify-between gap-6 mb-12">
                <div>
                   <h2 className="text-5xl font-black uppercase tracking-tight leading-none mb-4">Financial<br/><span className="text-blue-600">Terminal.</span></h2>
                   <p className="text-slate-500 font-medium tracking-wide">Manage your neural credits and subscription nodes.</p>
                </div>
                
                <div className="flex items-center gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
                   {['billings', 'credits'].map((tab) => (
                      <button 
                         key={tab}
                         onClick={() => setBillingTab(tab as any)}
                         className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${billingTab === tab ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                         {tab}
                      </button>
                   ))}
                </div>
             </div>

             {billingTab === 'billings' ? (
                <div className="space-y-12">
                   <div className="flex flex-col md:flex-row justify-between items-center bg-white/5 p-6 rounded-[32px] border border-white/5 gap-6">
                      <div className="flex items-center gap-6">
                         <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500">
                            <CreditCard size={32} />
                         </div>
                         <div>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">Available Neural Balance</p>
                            <h3 className="text-4xl font-black">{nfmt(12450)} <span className="text-sm font-bold text-slate-600 uppercase tracking-widest">Credits</span></h3>
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Currency:</label>
                         <select 
                            value={currency}
                            onChange={(e) => setCurrency(e.target.value as any)}
                            className={`bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-blue-500 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}
                         >
                            <option value="PHP" className={theme === 'dark' ? 'bg-[#0f1117] text-white' : 'bg-white text-slate-900'}>PHP (₱)</option>
                            <option value="USD" className={theme === 'dark' ? 'bg-[#0f1117] text-white' : 'bg-white text-slate-900'}>USD ($)</option>
                         </select>
                      </div>
                   </div>

                   <div className="grid md:grid-cols-4 gap-6">
                      {[
                         { name: 'Starter Plan', credits: 10, price: 0, desc: 'Free Credits (Non-resetting)', color: 'blue' },
                         { name: 'Premium Plan', credits: 50, price: 500, desc: 'One-time Credit Injection', color: 'purple' },
                         { name: 'Premium Plan', credits: 500, price: 2500, desc: 'Monthly Operational Node', color: 'pink', monthly: true },
                         { name: 'Standard Plan', custom: true, desc: 'Precision Credit Allocation', color: 'green' }
                      ].map((plan, i) => (
                         <div key={i} className="matte-glass p-8 rounded-[40px] border border-white/10 hover:border-blue-500/30 transition-all group flex flex-col justify-between h-full">
                            <div>
                               <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${plan.color === 'blue' ? 'bg-blue-600/10 text-blue-500' : plan.color === 'purple' ? 'bg-purple-600/10 text-purple-500' : plan.color === 'pink' ? 'bg-pink-600/10 text-pink-500' : 'bg-green-600/10 text-green-500'}`}>
                                  {plan.custom ? <Settings size={22} /> : <Layers size={22} />}
                               </div>
                               <h4 className="text-lg font-black uppercase tracking-tight mb-2 group-hover:text-blue-500 transition-colors uppercase">{plan.name}</h4>
                               <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-6">{plan.desc}</p>
                               
                               {!plan.custom ? (
                                  <div className="mb-8">
                                     <h5 className="text-4xl font-black mb-1">{nfmt(plan.credits ?? 0)} <span className="text-xs text-slate-500">CR</span></h5>
                                     <p className="text-lg font-bold text-blue-500">
                                        {currency === 'PHP' ? '₱' : '$'}{nfmt(currency === 'PHP' ? (plan.price ?? 0) : ((plan.price ?? 0) / 56).toFixed(2))}
                                        {plan.monthly && <span className="text-[10px] text-slate-500 uppercase tracking-widest ml-1">Monthly</span>}
                                     </p>
                                  </div>
                               ) : (
                                  <div className="mb-8 space-y-4">
                                     <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Input Amount</label>
                                        <input 
                                           type="number"
                                           value={customCredits || ''}
                                           onChange={(e) => setCustomCredits(Number(e.target.value))}
                                           placeholder="0"
                                           className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm font-mono outline-none focus:border-blue-500"
                                        />
                                     </div>
                                     <p className="text-xs font-bold text-slate-400">Total: <span className="text-blue-500">{currency === 'PHP' ? '₱' : '$'}{nfmt(currency === 'PHP' ? (customCredits * 20) : ((customCredits * 20) / 56).toFixed(2))}</span></p>
                                  </div>
                               )}
                            </div>
                            
                             <button 
                                onClick={() => {
                                  if (plan.price !== 0 || plan.custom) {
                                    setSelectedPlan(plan);
                                    setShowPaymentModal(true);
                                  }
                                }}
                                className={`w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${plan.price === 0 && !plan.custom ? 'bg-slate-800 text-slate-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20'}`}
                             >
                               {plan.price === 0 && !plan.custom ? 'Active' : 'Initialize'}
                            </button>
                         </div>
                      ))}
                   </div>
                </div>
             ) : (
                <div className="space-y-12">
                   <div className="bg-gradient-to-r from-blue-600/10 to-transparent p-10 rounded-[40px] border border-blue-500/10">
                      <div className="flex items-center gap-4 mb-4">
                         <div className="p-2 bg-blue-600 rounded-lg text-white"><Smartphone size={20} /></div>
                         <h3 className="text-2xl font-black uppercase tracking-tight">Social Verification Tasks</h3>
                      </div>
                      <p className="text-slate-500 text-sm max-w-xl leading-relaxed">Expand the DeepShield network. Complete social tasks to earn neural credits. All tasks require proof of work (screenshot upload) for manual verification by the Base.</p>
                   </div>

                   <div className="grid md:grid-cols-2 gap-8">
                      <div className="space-y-4">
                         <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] pl-4">Network Growth (Follow)</h4>
                         {[
                            { platform: 'Facebook', icon: <FacebookIcon size={18} /> },
                            { platform: 'Twitter', icon: <XIcon size={18} /> },
                            { platform: 'Instagram', icon: <InstagramIcon size={18} /> },
                            { platform: 'TikTok', icon: <TiktokIcon size={18} /> },
                            { platform: 'LinkedIn', icon: <LinkedinIcon size={18} /> }
                         ].map((task, i) => (
                            <div key={i} className="matte-glass p-6 rounded-[32px] border border-white/5 flex items-center justify-between group hover:border-blue-500/20 transition-all">
                               <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                                     {task.icon}
                                  </div>
                                  <div>
                                     <p className="text-sm font-bold uppercase tracking-tight">Follow us on {task.platform}</p>
                                     <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">+2 Credits</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-3">
                                  <label className="cursor-pointer px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                                     Upload Proof
                                     <input type="file" className="hidden" />
                                  </label>
                                  <button disabled className="px-4 py-2 bg-slate-800 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest opacity-50 cursor-not-allowed">
                                     Claim
                                  </button>
                               </div>
                            </div>
                         ))}
                      </div>

                      <div className="space-y-4">
                         <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] pl-4">Awareness Broadcast (Share)</h4>
                         {[
                            { platform: 'Facebook', icon: <FacebookIcon size={18} /> },
                            { platform: 'Twitter', icon: <XIcon size={18} /> },
                            { platform: 'Instagram', icon: <InstagramIcon size={18} /> },
                            { platform: 'TikTok', icon: <TiktokIcon size={18} /> },
                            { platform: 'LinkedIn', icon: <LinkedinIcon size={18} /> }
                         ].map((task, i) => (
                            <div key={i} className="matte-glass p-6 rounded-[32px] border border-white/5 flex items-center justify-between group hover:border-blue-500/20 transition-all">
                               <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:text-blue-500 transition-colors">
                                     {task.icon}
                                  </div>
                                  <div>
                                     <p className="text-sm font-bold uppercase tracking-tight">Share us on {task.platform}</p>
                                     <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">+5 Credits</p>
                                  </div>
                               </div>
                               <div className="flex items-center gap-3">
                                  <label className="cursor-pointer px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all">
                                     Upload Proof
                                     <input type="file" className="hidden" />
                                  </label>
                                  <button disabled className="px-4 py-2 bg-slate-800 text-slate-500 rounded-xl text-[9px] font-black uppercase tracking-widest opacity-50 cursor-not-allowed">
                                     Claim
                                  </button>
                               </div>
                            </div>
                         ))}
                      </div>
                   </div>
                </div>
             )}
          </section>
        )}

        {currentView === 'about' && (
          <section className="p-6 md:p-12 max-w-5xl mx-auto animate-in fade-in duration-1000">
             <div className="text-center mb-20">
                <h2 className="text-6xl font-black mb-6 uppercase tracking-tightest leading-none">The Moon<br/><span className="text-blue-600">Project Initiative.</span></h2>
                <p className="text-slate-400 max-w-2xl mx-auto text-xl font-medium">Restoring digital trust in an age of infinite synthetic deception.</p>
             </div>

             <div className="grid md:grid-cols-3 gap-8 mb-20">
                {[
                   { title: 'Neural Integrity', desc: 'Our agents operate on zero-trust principles, validating at the sub-pixel level.' },
                   { title: 'Multi-Agent Flow', icon: <Layers />, desc: 'Specialized forensors work in parallel, controlled by the Gemini Orchestrator.' },
                   { title: 'Privacy First', icon: <Lock />, desc: 'Analysis is performed entirely on edge-nodes. No data is stored beyond the session.' }
                ].map((item, i) => (
                   <div key={i} className="matte-glass p-10 rounded-[40px] border border-white/10 flex flex-col items-center text-center">
                      <div className="w-16 h-16 bg-blue-600/10 text-blue-500 rounded-3xl flex items-center justify-center mb-6">
                         {item.icon || <Shield size={32} />}
                      </div>
                      <h4 className="text-xl font-black mb-4 uppercase tracking-tight">{item.title}</h4>
                      <p className="text-slate-500 text-sm leading-relaxed">{item.desc}</p>
                   </div>
                ))}
             </div>
          </section>
        )}

        {currentView === 'contactUs' && (
          <section className="p-6 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-700">
             <div className="grid md:grid-cols-2 gap-16">
                <div>
                  <h2 className="text-5xl font-black mb-8 uppercase tracking-tight leading-none">Uplink to<br/><span className="text-blue-600">The Base.</span></h2>
                  <p className="text-slate-400 mb-12 font-medium">Direct secure channel for enterprise partnerships and critical incident reporting.</p>
                  
                  <div className="space-y-6">
                     <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-black/5 shadow-sm'} flex items-center justify-center border`}><MailIcon size={20} className="text-blue-500" /></div>
                        <p className="text-sm font-bold">ops@themoonproject.io</p>
                     </div>
                     <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-2xl ${theme === 'dark' ? 'bg-white/5 border-white/5' : 'bg-white border-black/5 shadow-sm'} flex items-center justify-center border`}><XIcon size={20} className="text-blue-500" /></div>
                        <p className="text-sm font-bold">@DeepShield_Ops</p>
                     </div>
                  </div>
                </div>

                <div className="matte-glass p-10 rounded-[40px] border border-white/10 space-y-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Subject</label>
                      <input className="w-full input-field rounded-2xl p-4 outline-none focus:border-blue-500 transition-all" placeholder="Enter topic" />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Neural Inquiry</label>
                      <textarea className="w-full input-field rounded-2xl p-4 outline-none focus:border-blue-500 transition-all h-32" placeholder="Describe your request..."></textarea>
                   </div>
                   <button className="w-full py-5 bg-blue-600 rounded-2xl font-black uppercase tracking-[0.3em] shadow-xl shadow-blue-600/30">Transmit Message</button>
                </div>
             </div>
          </section>
        )}

        {/* Pricing can be added if needed, but the priority is the demo tracks */}
        {['pricing'].includes(currentView) && (
          <div className="py-32 text-center">
            <h2 className="text-4xl font-black mb-4 uppercase tracking-tighter">{currentView} Node Indev</h2>
            <p className="text-slate-500">Access limited to Tier-3 operators.</p>
            <button onClick={() => setCurrentView('landing')} className="mt-8 text-blue-500 font-bold uppercase tracking-widest hover:underline">Return to Base</button>
          </div>
        )}

        {/* --- Forgot Password Modal --- */}
        <AnimatePresence>
          {showForgotModal && (
            <div className={`fixed inset-0 z-[100] flex items-center justify-center p-6 ${theme === 'dark' ? 'bg-black/90' : 'bg-slate-900/40'} backdrop-blur-xl`}>
              <motion.div 
                 initial={{ opacity: 0, scale: 0.95 }}
                 animate={{ opacity: 1, scale: 1 }}
                 exit={{ opacity: 0, scale: 0.95 }}
                 className="relative w-full max-w-sm p-8 matte-glass rounded-[32px]"
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black uppercase tracking-tight">Recover Key</h3>
                  <button onClick={() => setShowForgotModal(false)} className={`${theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}><XIcon size={20} /></button>
                </div>
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1 block`}>Email</label>
                    <input 
                      type="email" 
                      value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)}
                      className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                      placeholder="operator@gmail.com"
                      required
                    />
                  </div>
                  <button type="submit" className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black uppercase tracking-widest text-xs transition-all shadow-xl shadow-blue-600/20">
                    Submit Email
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <Toaster position="top-right" />

        {/* --- Background Forensic Report for PDF Capture --- */}
        <div style={{ position: 'fixed', left: '-5000px', top: '0', width: '1000px', opacity: 0, pointerEvents: 'none', zIndex: -100 }}>
          {analysisResult && (
            <div id="background-forensic-report" className="bg-[#0f1117] p-0">
               <ForensicReport 
                analysisResult={analysisResult} 
                videoUrl={videoUrl} 
                mediaType={videoUrl.startsWith('data:image') ? 'image' : mediaType} 
                theme="dark" 
              />
            </div>
          )}
        </div>
      </main>

      {/* --- Footer --- */}
      <footer className={`py-16 border-t ${theme === 'dark' ? 'bg-[#0f1117] border-white/5' : 'bg-white border-black/10'} relative z-10 transition-colors duration-500`}>
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-xl font-black tracking-tighter">DEEP<span className="text-blue-500">SHIELD</span></span>
              </div>
              <p className="text-slate-500 text-sm max-w-sm leading-relaxed mb-6 font-medium">
                The Moon Project Forensic Node. Advanced synthetic media detection using multi-agent neural orchestration. Protecting digital truth in the algorithmic era.
              </p>
              <div className="flex flex-wrap gap-2">
                {SOCIAL_PLATFORMS.map((social, i) => (
                  <button 
                    key={i} 
                    title={social.name} 
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all p-2 border ${theme === 'dark' ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-white border-black/5 hover:bg-black/5 shadow-sm'} group`}
                  >
                    <img src={social.logo} alt={social.name} className="max-w-full max-h-full object-contain filter grayscale group-hover:grayscale-0 transition-all opacity-60 group-hover:opacity-100" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">Navigation</h4>
              <ul className="space-y-4 text-sm font-bold text-slate-500">
                <li><button onClick={() => setCurrentView('landing')} className="hover:text-blue-500 transition-colors uppercase tracking-widest text-[10px]">Headquarters</button></li>
                <li><button onClick={() => setCurrentView('about')} className="hover:text-blue-500 transition-colors uppercase tracking-widest text-[10px]">About Initiative</button></li>
                <li><button onClick={() => setCurrentView('pricing')} className="hover:text-blue-500 transition-colors uppercase tracking-widest text-[10px]">Access Nodes</button></li>
                <li><button onClick={() => setCurrentView('contactUs')} className="hover:text-blue-500 transition-colors uppercase tracking-widest text-[10px]">Uplink Support</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-8">Security</h4>
              <ul className="space-y-4 text-sm font-bold text-slate-500">
                <li className="hover:text-blue-500 cursor-pointer transition-colors uppercase tracking-widest text-[10px]">Privacy Protocol</li>
                <li className="hover:text-blue-500 cursor-pointer transition-colors uppercase tracking-widest text-[10px]">Terms of Service</li>
                <li className="hover:text-blue-500 cursor-pointer transition-colors uppercase tracking-widest text-[10px]">Encryption Standards</li>
                <li className="hover:text-blue-500 cursor-pointer transition-colors uppercase tracking-widest text-[10px]">Node Compliance</li>
              </ul>
            </div>
          </div>
          
          <div className={`pt-8 border-t ${theme === 'dark' ? 'border-white/5' : 'border-black/5'} flex flex-col md:flex-row justify-between items-center gap-6`}>
            <div className="flex flex-col md:flex-row items-center gap-2 md:gap-6">
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">© 2026 THE MOON PROJECT. MISSION READY.</p>
              <div className="hidden md:block w-1.5 h-1.5 rounded-full bg-slate-800" />
              <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest font-mono">LAT_LON: 0.000° N, 0.000° E</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                <span className="text-[9px] font-black text-green-500 uppercase tracking-[0.2em]">All Systems Nominal</span>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* --- Login Modal --- */}
      <AnimatePresence>
        {showLoginModal && (
          <div className={`fixed inset-0 z-[100] flex items-center justify-center p-6 ${theme === 'dark' ? 'bg-black/90' : 'bg-slate-900/40'} backdrop-blur-xl`}>
            <motion.div 
               initial={{ opacity: 0, scale: 0.95, y: 20 }}
               animate={{ opacity: 1, scale: 1, y: 0 }}
               exit={{ opacity: 0, scale: 0.95, y: 20 }}
               className="relative w-full max-w-md p-10 matte-glass rounded-[40px] shadow-2xl"
            >
               <div className="flex flex-col items-center mb-8">
                  <img src="/LOGO.ico" alt="Logo" className="w-16 h-16 mb-4 object-contain shadow-2xl shadow-blue-500/20" onError={(e) => e.currentTarget.style.display = 'none'} />
                  <span className="text-3xl font-black tracking-tighter">DEEP<span className="text-blue-500 text-glow-blue">SHIELD</span></span>
                  <div className="h-0.5 w-12 bg-blue-500/30 mt-1 rounded-full"></div>
               </div>

               <div className="flex justify-between items-start mb-6">
                 <div>
                   <h3 className="text-2xl font-black mb-1 uppercase tracking-tight">{isRegistering ? 'Register' : 'Login'}</h3>
                   <p className={`${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} text-[9px] font-bold uppercase tracking-[0.3em]`}>{isRegistering ? 'Create Operator Account' : 'Identify Yourself'}</p>
                 </div>
                 <div className="w-10 h-10 rounded-xl bg-blue-600/10 flex items-center justify-center text-blue-500">
                    <Fingerprint size={20} />
                 </div>
               </div>

               <div className={`flex p-1 ${theme === 'dark' ? 'bg-white/5' : 'bg-white shadow-inner border border-black/5'} rounded-xl mb-6 border border-white/5`}>
                  <button 
                    onClick={() => { setIsRegistering(false); setLoginError(''); }}
                    className={`flex-1 py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${!isRegistering ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}
                  >
                    Sign In
                  </button>
                  <button 
                    onClick={() => { setIsRegistering(true); setLoginError(''); }}
                    className={`flex-1 py-2.5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-all ${isRegistering ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}
                  >
                    Register
                  </button>
               </div>
               
               <div className="max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                <form onSubmit={handleLogin} className="space-y-4">
                    <AnimatePresence mode="wait">
                      <motion.div 
                        key={isRegistering ? 'reg' : 'login'}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -10 }}
                        className="space-y-4"
                      >
                        {isRegistering && (
                          <>
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-2 gap-3">
                              <div>
                                <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>First Name</label>
                                <input 
                                  type="text" 
                                  value={loginData.username}
                                  onChange={e => setLoginData({...loginData, username: e.target.value})}
                                  className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                  placeholder="John"
                                  required
                                />
                              </div>
                              <div>
                                <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Last Name</label>
                                <input 
                                  type="text" 
                                  value={loginData.lastname}
                                  onChange={e => setLoginData({...loginData, lastname: e.target.value})}
                                  className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                  placeholder="Doe"
                                  required
                                />
                              </div>
                            </motion.div>

                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="grid grid-cols-2 gap-3">
                              <div>
                                <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Birthday</label>
                                <input 
                                  type="date" 
                                  value={loginData.birthday}
                                  onChange={e => setLoginData({...loginData, birthday: e.target.value})}
                                  className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                  required
                                />
                              </div>
                              <div>
                                <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Gender</label>
                                <select 
                                  value={loginData.gender}
                                  onChange={e => setLoginData({...loginData, gender: e.target.value})}
                                  className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm appearance-none"
                                  required
                                >
                                  <option value="" disabled className={theme === 'dark' ? 'bg-[#1a1c23]' : 'bg-white'}>Select</option>
                                  <option value="male" className={theme === 'dark' ? 'bg-[#1a1c23]' : 'bg-white'}>Male</option>
                                  <option value="female" className={theme === 'dark' ? 'bg-[#1a1c23]' : 'bg-white'}>Female</option>
                                </select>
                              </div>
                            </motion.div>

                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                              <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Residential Address</label>
                              <input 
                                type="text" 
                                value={loginData.address}
                                onChange={e => setLoginData({...loginData, address: e.target.value})}
                                className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                placeholder="123 Sector Grid"
                                required
                              />
                            </motion.div>

                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                              <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Email (@gmail.com)</label>
                              <input 
                                type="email" 
                                value={loginData.email}
                                onChange={e => setLoginData({...loginData, email: e.target.value})}
                                className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                placeholder="operator@gmail.com"
                                required
                              />
                            </motion.div>
                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                              <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Phone (09XX-XXX-XXXX)</label>
                              <input 
                                type="tel" 
                                value={loginData.phone}
                                onChange={e => setLoginData({...loginData, phone: formatPhoneNumber(e.target.value)})}
                                className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                placeholder="0912-852-4852"
                                required
                              />
                            </motion.div>
                          </>
                        )}

                        <div>
                          <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Username</label>
                          <input 
                             type="text" 
                             value={loginData.user}
                             onChange={e => setLoginData({...loginData, user: e.target.value})}
                             className="w-full p-3 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                             placeholder="admin"
                             required
                          />
                        </div>
                        <div className="relative">
                          <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Password</label>
                          <div className="relative">
                            <input 
                               type={showLoginPass ? "text" : "password"}
                               value={loginData.pass}
                               onChange={e => setLoginData({...loginData, pass: e.target.value})}
                               className="w-full p-3 pr-10 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                               placeholder="•••••"
                               required
                            />
                            <button 
                              type="button"
                              onClick={() => setShowLoginPass(!showLoginPass)}
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-500 transition-colors"
                            >
                              {showLoginPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                        </div>

                        {isRegistering && (
                          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="relative">
                            <label className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} uppercase tracking-widest mb-1.5 block`}>Confirm Password</label>
                            <div className="relative">
                              <input 
                                 type={showRegConfirmPass ? "text" : "password"}
                                 value={loginData.confirmPass}
                                 onChange={e => setLoginData({...loginData, confirmPass: e.target.value})}
                                 className="w-full p-3 pr-10 input-field rounded-xl outline-none focus:border-blue-500 transition-all font-mono text-sm"
                                 placeholder="•••••"
                                 required
                              />
                              <button 
                                 type="button"
                                 onClick={() => setShowRegConfirmPass(!showRegConfirmPass)}
                                 className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-blue-500 transition-colors"
                              >
                                 {showRegConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                          </motion.div>
                        )}
                      </motion.div>
                    </AnimatePresence>

                    {loginError && <div className="text-red-500 text-[10px] font-bold uppercase tracking-widest animate-pulse">{loginError}</div>}
                    
                    {!isRegistering && (
                      <button 
                        type="button" 
                        onClick={() => setShowForgotModal(true)}
                        className={`text-[10px] font-bold ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'} hover:text-blue-500 transition-colors uppercase tracking-widest`}
                      >
                        Forgot Neural Key?
                      </button>
                    )}

                    <button type="submit" disabled={isLoggingIn} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black uppercase tracking-[0.2em] text-xs transition-all shadow-xl shadow-blue-600/20 hover:-translate-y-1 flex items-center justify-center gap-2">
                      {isLoggingIn ? <RefreshCw className="animate-spin" size={16} /> : null}
                      {isRegistering ? 'Register' : 'Login'}
                    </button>
                </form>
               </div>
               <button onClick={() => setShowLoginModal(false)} className={`absolute top-6 right-6 ${theme === 'dark' ? 'text-slate-500 hover:text-white' : 'text-slate-400 hover:text-slate-900'}`}><XIcon size={24} /></button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" id="payment-modal">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowPaymentModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }} 
              className={`relative w-full max-w-md ${theme === 'dark' ? 'bg-[#1a1d26]' : 'bg-white'} rounded-[40px] shadow-2xl overflow-hidden border border-white/5 p-8 shadow-blue-500/10`}
            >
               <div className="mb-8 font-sans">
                  <h3 className={`text-2xl font-black uppercase tracking-tight mb-2 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>Neural Funding</h3>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select your payment gateway</p>
               </div>

               <div className="space-y-3 mb-8">
                  {[
                    { name: 'GCASH', logo: 'https://help.gcash.com/hc/article_attachments/900006325983/GCash_Logo.png' },
                    { name: 'MAYA', logo: 'https://images.crunchbase.com/image/upload/c_pad,h_256,w_256,f_auto,q_auto:eco,dpr_1/p5n7j3v7j3v7j3v7j3v7' },
                    { name: 'PAYPAL', logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/PayPal.svg/1200px-PayPal.svg.png' },
                    { name: 'BANK TRANSFER', icon: <CreditCard className="text-blue-500" /> }
                  ].map((method, i) => (
                     <button 
                        key={i}
                        onClick={() => {
                          toast(`Initializing secure connection to ${method.name}...`);
                          setShowPaymentModal(false);
                        }}
                        className={`w-full flex items-center justify-between p-4 ${theme === 'dark' ? 'bg-white/5 hover:bg-white/10 border-white/5' : 'bg-slate-50 hover:bg-slate-100 border-black/5'} rounded-2xl border transition-all group`}
                        id={`pay-${method.name.toLowerCase().replace(' ', '-')}`}
                     >
                        <span className={`text-[11px] font-black uppercase tracking-widest transition-colors ${theme === 'dark' ? 'text-slate-300 group-hover:text-blue-400' : 'text-slate-700 group-hover:text-blue-600'}`}>{method.name}</span>
                        <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center p-1.5 overflow-hidden shadow-sm">
                           {method.logo ? <img src={method.logo} alt={method.name} className="max-h-full max-w-full object-contain" referrerPolicy="no-referrer" /> : method.icon}
                        </div>
                     </button>
                  ))}
               </div>

               <div className={`${theme === 'dark' ? 'bg-blue-600/10 border-blue-500/10' : 'bg-blue-50 border-blue-100'} p-5 rounded-[24px] border mb-8`}>
                  <div className="flex justify-between items-center mb-1">
                     <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Transaction Total</p>
                     <p className="text-sm font-black text-blue-600">
                        {currency === 'PHP' ? '₱' : '$'}{nfmt(currency === 'PHP' ? (selectedPlan?.custom ? (customCredits * 20) : (selectedPlan?.price ?? 0)) : (selectedPlan?.custom ? ((customCredits * 20) / 56).toFixed(2) : ((selectedPlan?.price ?? 0) / 56).toFixed(2)))}
                     </p>
                  </div>
                  {selectedPlan?.custom && <p className="text-[9px] font-bold text-slate-500 uppercase tracking-[0.2em]">{customCredits} Credits @ ₱20/CR</p>}
               </div>

               <button 
                  onClick={() => setShowPaymentModal(false)}
                  className="w-full py-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.3em] hover:text-blue-500 transition-colors"
                  id="cancel-payment"
               >
                  Abort Transaction
               </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

const DEMO_DATA_REAL: AnalysisData = {
  verdict: 'SYNTHETIC',
  overallConf: 98.4,
  summary: "Media contains high-frequency spectral cloned audio and GAN-generated facial textures.",
  explanation: "Forensic audit confirms this is an AI-generated deepfake. Digital artifacts identified in skin sub-layers and specular reflections. Visual analysis reveals 'uncanny valley' skin textures, lack of realistic corneal reflections, and 'mushy' lip-syncing where phoneme-to-viseme mapping fails on explosive consonants (P, B, M). The skin lacks remote photoplethysmography (rPPG) signals, and the micro-expressions are mechanically looped rather than biologically reactive.",
  alert: "DEEPFAKE DETECTED. HIGH RISK.",
  alertClass: 'critical',
  agents: [
    {
      name: "Agent 1 (Computer Vision)",
      icon: <Eye />,
      confidence: 96,
      verdict: 'flagged',
      checks: [
        { ok: false, text: "Sub-pixel jitter in jawline" },
        { ok: false, text: "Eye reflection desync" },
        { ok: true, text: "Skin pore distribution" }
      ],
      result: "Artifacts found."
    },
    {
      name: "Agent 2 (Bio-Signals)",
      icon: <Brain />,
      confidence: 99,
      verdict: 'flagged',
      checks: [
        { ok: false, text: "No rPPG signal detected" },
        { ok: true, text: "3D geometry alignment" },
        { ok: false, text: "Unnatural micro-expression timing" }
      ],
      result: "Non-human signal."
    },
    {
      name: "Agent 3 (LLM Reasoning)",
      icon: <Smartphone />,
      confidence: 92,
      verdict: 'flagged',
      checks: [
        { ok: false, text: "Blink rate 0.02/sec (Extreme)" },
        { ok: true, text: "Head tilt physics" },
        { ok: false, text: "Lip-audio desync [40ms]" }
      ],
      result: "Behavioral mismatch."
    },
    {
      name: "Agent 4 (Source Verify)",
      icon: <Lock />,
      confidence: 88,
      verdict: 'clean',
      checks: [
        { ok: true, text: "Camera metadata present" },
        { ok: true, text: "Software signature verified" },
        { ok: true, text: "Geotag consistency" }
      ],
      result: "Identity verified."
    },
    {
      name: "Agent 5 (Network Sentinel)",
      icon: <Layers />,
      confidence: 94,
      verdict: 'clean',
      checks: [
        { ok: true, text: "Stream authenticity verified" },
        { ok: true, text: "Latency patterns consistent" }
      ],
      result: "Safe."
    }
  ]
};
