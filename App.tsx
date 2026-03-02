/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  GraduationCap, Mail, Lock, CheckCircle2, ChevronRight, Target, 
  Briefcase, Code, Palette, BarChart, Globe, Upload, FileText, 
  Sparkles, AlertCircle, Lightbulb, Loader2, CheckCircle, XCircle,
  Github, Terminal, Star, GitBranch, GitPullRequest, Eye, Building2, ListChecks, Trophy
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI, Type } from "@google/genai";
import * as pdfjsLib from 'pdfjs-dist';

// Initialize PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

type Step = 'auth' | 'onboarding' | 'dashboard' | 'resume_analyzer' | 'skill_roadmap' | 'study_tools' | 'interview_coach' | 'github_analyzer' | 'ai_chat' | 'profile' | 'credit_score' | 'company_prep';

export default function App() {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup'>('signin');
  const [currentStep, setCurrentStep] = useState<Step>('auth');
  const [resumeTab, setResumeTab] = useState<'upload' | 'paste'>('upload');
  const [studyTab, setStudyTab] = useState<'paste' | 'upload'>('paste');
  const [interviewType, setInterviewType] = useState<'behavioral' | 'technical' | 'mixed'>('technical');
  const [difficulty, setDifficulty] = useState<'entry' | 'mid' | 'senior'>('entry');
  const [userData, setUserData] = useState({
    name: '',
    department: '',
    cgpa: '',
    careerGoal: '',
    domains: [] as string[]
  });

  // Resume Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Skill Roadmap State
  const [roadmapGoal, setRoadmapGoal] = useState('');
  const [roadmapInterests, setRoadmapInterests] = useState<string[]>([]);
  const [roadmapSkills, setRoadmapSkills] = useState<string[]>([]);
  const [roadmapLevel, setRoadmapLevel] = useState('undergraduate');
  const [isGeneratingRoadmap, setIsGeneratingRoadmap] = useState(false);
  const [roadmapResult, setRoadmapResult] = useState<any>(null);
  const [tempInterest, setTempInterest] = useState('');
  const [tempSkill, setTempSkill] = useState('');

  // Study Tools State
  const [studyContent, setStudyContent] = useState('');
  const [isGeneratingStudy, setIsGeneratingStudy] = useState(false);
  const [studyResult, setStudyResult] = useState<any>(null);

  // Interview Coach State
  const [interviewRole, setInterviewRole] = useState('');
  const [isStartingInterview, setIsStartingInterview] = useState(false);
  const [interviewChat, setInterviewChat] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [userAnswer, setUserAnswer] = useState('');
  const [interviewFeedback, setInterviewFeedback] = useState<any>(null);

  // GitHub Analyzer State
  const [githubToken, setGithubToken] = useState('');
  const [isAnalyzingGithub, setIsAnalyzingGithub] = useState(false);
  const [githubResult, setGithubResult] = useState<any>(null);

  // AI Chat State
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Company Prep State
  const [isAnalyzingPrep, setIsAnalyzingPrep] = useState(false);
  const [prepResult, setPrepResult] = useState<any>(null);
  const [prepFilter, setPrepFilter] = useState<'all' | '1' | '2' | '3'>('all');

  const handleAnalyzePrep = async () => {
    try {
      setIsAnalyzingPrep(true);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      
      const studentData = {
        credibilityScore: Math.round(((analysisResult?.score || 0) + (githubResult?.overallScore || 0)) / 2),
        resumeScore: analysisResult?.score || 0,
        githubScore: githubResult?.overallScore || 0,
        skills: [...(analysisResult?.strengths || []), ...(githubResult?.topLanguages || [])],
        specialisation: userData.careerGoal,
        projectInformation: githubResult?.suggestions || []
      };

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an AI placement readiness and company preparation engine.
        Your task is to evaluate the student's readiness for specific software engineering companies and generate a clear company-wise crack plan.
        Use ONLY the provided student data. Do NOT hallucinate skills the student does not have. Be realistic and strict in evaluation.

        Student Data:
        ${JSON.stringify(studentData)}

        Company Tier Score Guidelines:
        80–100: Tier 1 (Google, Microsoft, Amazon, Meta, Apple)
        60–79: Tier 2 (Zoho, Razorpay, Freshworks, Atlassian, Swiggy)
        40–59: Tier 3 (TCS, Infosys, Wipro, Cognizant, Accenture)
        Below 40: Not placement ready

        Evaluate for: Google, Microsoft, Amazon, Zoho, Freshworks, TCS.

        Return a STRICT JSON response:
        {
          "company_analysis": [
            {
              "company": "string",
              "tier": number (1, 2, or 3),
              "readiness_percentage": number,
              "eligibility_status": "Ready | Almost Ready | Needs Preparation | Not Ready",
              "missing_skills": ["string"],
              "missing_project_level": "string",
              "github_improvements": "string",
              "dsa_level_required": "Basic | Intermediate | Advanced",
              "exact_steps_to_crack": ["string"],
              "estimated_preparation_time": "string"
            }
          ]
        }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              company_analysis: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    company: { type: Type.STRING },
                    tier: { type: Type.NUMBER },
                    readiness_percentage: { type: Type.NUMBER },
                    eligibility_status: { type: Type.STRING },
                    missing_skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    missing_project_level: { type: Type.STRING },
                    github_improvements: { type: Type.STRING },
                    dsa_level_required: { type: Type.STRING },
                    exact_steps_to_crack: { type: Type.ARRAY, items: { type: Type.STRING } },
                    estimated_preparation_time: { type: Type.STRING }
                  },
                  required: ["company", "tier", "readiness_percentage", "eligibility_status", "missing_skills", "missing_project_level", "github_improvements", "dsa_level_required", "exact_steps_to_crack", "estimated_preparation_time"]
                }
              }
            },
            required: ["company_analysis"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("AI failed to generate prep analysis.");
      setPrepResult(JSON.parse(text));
    } catch (error: any) {
      console.error("Prep analysis failed:", error);
      alert(`Analysis failed: ${error.message}`);
    } finally {
      setIsAnalyzingPrep(false);
    }
  };

  const extractTextFromPDF = async (file: File): Promise<string> => {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ 
        data: arrayBuffer,
        useWorkerFetch: true,
        isEvalSupported: false,
      });
      const pdf = await loadingTask.promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items
          .map((item: any) => ('str' in item ? item.str : ''))
          .join(' ');
        fullText += pageText + '\n';
      }
      return fullText;
    } catch (error: any) {
      console.error("PDF extraction failed:", error);
      throw new Error(`Failed to extract text from PDF: ${error.message || "Unknown error"}. Please ensure it's a valid text-based PDF.`);
    }
  };

  const handleAnalyzeResume = async () => {
    let textToAnalyze = resumeText;
    const role = targetRole || userData.careerGoal || 'Software Engineer';

    if (resumeTab === 'upload') {
      if (!selectedFile) {
        alert("Please upload a resume PDF first.");
        return;
      }
      try {
        setIsAnalyzing(true);
        textToAnalyze = await extractTextFromPDF(selectedFile);
        if (!textToAnalyze.trim()) {
          throw new Error("No text found in PDF. Is it a scanned image? Please try pasting text instead.");
        }
      } catch (error: any) {
        alert(error.message);
        setIsAnalyzing(false);
        return;
      }
    } else {
      if (!resumeText.trim()) {
        alert("Please paste your resume text first.");
        return;
      }
    }

    try {
      setIsAnalyzing(true);
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("Gemini API key is missing. Please check your environment variables.");
      }
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following resume text for the target role: "${role}". 
        Provide a credibility score (0-100), ATS compatibility score (0-100), identified strengths, weaknesses, missing skills, and actionable suggestions.
        Return the result in JSON format.
        
        Resume Text:
        ${textToAnalyze}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              credibility: { type: Type.STRING },
              atsCompatibility: { type: Type.NUMBER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              missingSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["score", "credibility", "atsCompatibility", "strengths", "weaknesses", "missingSkills", "suggestions"]
          }
        }
      });

      if (!response.text) {
        throw new Error("Empty response from AI.");
      }

      const result = JSON.parse(response.text.trim());
      setAnalysisResult(result);
    } catch (error: any) {
      console.error("Analysis failed:", error);
      alert(`Analysis failed: ${error.message || "Unknown error"}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else if (file) {
      alert("Please upload a PDF file.");
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
    } else if (file) {
      alert("Please upload a PDF file.");
    }
  };

  const handleGenerateRoadmap = async () => {
    if (!roadmapGoal) {
      alert("Please enter a career goal.");
      return;
    }
    try {
      setIsGeneratingRoadmap(true);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a detailed skill roadmap for the career goal: "${roadmapGoal}". 
        Interests: ${roadmapInterests.join(', ')}. Current Skills: ${roadmapSkills.join(', ')}. Level: ${roadmapLevel}.
        Return a JSON object with:
        - title: string
        - description: string
        - phases: array of { name: string, description: string, skills: string[], resources: string[] }`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              phases: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    skills: { type: Type.ARRAY, items: { type: Type.STRING } },
                    resources: { type: Type.ARRAY, items: { type: Type.STRING } }
                  },
                  required: ["name", "description", "skills", "resources"]
                }
              }
            },
            required: ["title", "description", "phases"]
          }
        }
      });
      setRoadmapResult(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error("Roadmap generation failed:", error);
      alert("Failed to generate roadmap. Please try again.");
    } finally {
      setIsGeneratingRoadmap(false);
    }
  };

  const handleGenerateStudyMaterials = async () => {
    if (!studyContent) {
      alert("Please provide some study content.");
      return;
    }
    try {
      setIsGeneratingStudy(true);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following study material and generate:
        1. A concise summary.
        2. 5 key flashcards (term and definition).
        3. A 3-question multiple-choice quiz (question, options, correct answer).
        
        Content:
        ${studyContent}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              flashcards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    term: { type: Type.STRING },
                    definition: { type: Type.STRING }
                  },
                  required: ["term", "definition"]
                }
              },
              quiz: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    question: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    answer: { type: Type.STRING }
                  },
                  required: ["question", "options", "answer"]
                }
              }
            },
            required: ["summary", "flashcards", "quiz"]
          }
        }
      });
      setStudyResult(JSON.parse(response.text || '{}'));
    } catch (error) {
      console.error("Study material generation failed:", error);
      alert("Failed to generate study materials. Please try again.");
    } finally {
      setIsGeneratingStudy(false);
    }
  };

  const handleStartInterview = async () => {
    const role = interviewRole || userData.careerGoal || 'Software Engineer';
    try {
      setIsStartingInterview(true);
      setInterviewFeedback(null);
      setInterviewChat([]);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an expert interviewer for the role of ${role}. 
        Start a ${interviewType} interview at ${difficulty} level.
        Ask the first question. Keep it professional and challenging.`,
      });
      const firstQuestion = response.text || "Tell me about yourself and your background.";
      setCurrentQuestion(firstQuestion);
      setInterviewChat([{ role: 'model', text: firstQuestion }]);
    } catch (error) {
      console.error("Interview start failed:", error);
      alert("Failed to start interview. Please try again.");
    } finally {
      setIsStartingInterview(false);
    }
  };

  const handleSubmitInterviewAnswer = async () => {
    if (!userAnswer) return;
    const role = interviewRole || userData.careerGoal || 'Software Engineer';
    try {
      setIsStartingInterview(true);
      const newChat = [...interviewChat, { role: 'user' as const, text: userAnswer }];
      setInterviewChat(newChat);
      setUserAnswer('');

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an expert interviewer for ${role}. 
        The candidate just answered: "${userAnswer}" to your question: "${currentQuestion}".
        If the interview should continue, ask the next question.
        If you have enough info, provide a final feedback summary in JSON format with:
        - score: number (0-100)
        - feedback: string
        - tips: string[]
        
        Current conversation history:
        ${newChat.map(c => `${c.role}: ${c.text}`).join('\n')}`,
      });

      const text = response.text || "";
      if (text.includes('{')) {
        try {
          const feedback = JSON.parse(text.substring(text.indexOf('{'), text.lastIndexOf('}') + 1));
          setInterviewFeedback(feedback);
        } catch (e) {
          setCurrentQuestion(text);
          setInterviewChat([...newChat, { role: 'model', text }]);
        }
      } else {
        setCurrentQuestion(text);
        setInterviewChat([...newChat, { role: 'model', text }]);
      }
    } catch (error) {
      console.error("Interview response failed:", error);
      alert("Failed to process answer. Please try again.");
    } finally {
      setIsStartingInterview(false);
    }
  };

  const handleAnalyzeGithub = async () => {
    if (!githubToken) {
      alert("Please provide a GitHub Personal Access Token.");
      return;
    }
    try {
      setIsAnalyzingGithub(true);
      
      // Fetch User Info
      const userRes = await fetch('https://api.github.com/user', {
        headers: { 
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (!userRes.ok) {
        const errorData = await userRes.json().catch(() => ({}));
        throw new Error(errorData.message || `GitHub API error: ${userRes.status}`);
      }
      const userData = await userRes.json();

      // Fetch Repos
      const reposRes = await fetch('https://api.github.com/user/repos?sort=updated&per_page=10&type=owner', {
        headers: { 
          'Authorization': `Bearer ${githubToken}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      });
      
      if (!reposRes.ok) {
        throw new Error(`Failed to fetch repositories: ${reposRes.status}`);
      }
      const repos = await reposRes.json();

      if (!Array.isArray(repos)) {
        throw new Error("Invalid response from GitHub: Repositories is not an array.");
      }

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze this GitHub profile and repositories for a developer portfolio.
        User: ${JSON.stringify(userData)}
        Top 10 Recent Repos: ${JSON.stringify(repos.map((r: any) => ({
          name: r.name,
          description: r.description,
          language: r.language,
          stars: r.stargazers_count,
          forks: r.forks_count,
          updated_at: r.updated_at
        })))}
        
        Provide a JSON analysis with:
        - overallScore: number (0-100)
        - profileStrength: string (High/Medium/Low)
        - topLanguages: string[]
        - strengths: string[]
        - areasToImprove: string[]
        - projectComplexity: string
        - suggestions: string[]`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallScore: { type: Type.NUMBER },
              profileStrength: { type: Type.STRING },
              topLanguages: { type: Type.ARRAY, items: { type: Type.STRING } },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              areasToImprove: { type: Type.ARRAY, items: { type: Type.STRING } },
              projectComplexity: { type: Type.STRING },
              suggestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["overallScore", "profileStrength", "topLanguages", "strengths", "areasToImprove", "projectComplexity", "suggestions"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("AI failed to generate a response.");
      setGithubResult(JSON.parse(text));
    } catch (error: any) {
      console.error("GitHub analysis failed:", error);
      alert(`Analysis failed: ${error.message || "An unexpected error occurred."}`);
    } finally {
      setIsAnalyzingGithub(false);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    
    try {
      setIsChatLoading(true);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a helpful career assistant for Skill Trace. 
        User profile: ${JSON.stringify(userData)}.
        Help the user with career advice, skill development, or technical questions.
        
        Conversation history:
        ${chatMessages.map(m => `${m.role}: ${m.text}`).join('\n')}
        user: ${userMsg}`,
      });
      
      const text = response.text || "I'm sorry, I couldn't process that.";
      setChatMessages(prev => [...prev, { role: 'model', text }]);
    } catch (error) {
      console.error("Chat failed:", error);
      setChatMessages(prev => [...prev, { role: 'model', text: "Error: Failed to connect to AI assistant." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentStep('onboarding');
  };

  const toggleDomain = (domain: string) => {
    setUserData(prev => ({
      ...prev,
      domains: prev.domains.includes(domain)
        ? prev.domains.filter(d => d !== domain)
        : [...prev.domains, domain]
    }));
  };

  const handleOnboardingSubmit = () => {
    setCurrentStep('dashboard');
  };

  const Sidebar = () => (
    <aside className="w-64 bg-white border-r border-[#E5E7EB] flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-[#2563EB] rounded-xl flex items-center justify-center shadow-sm">
          <GraduationCap size={24} className="text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-[#2563EB]">Skill Trace</span>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-4 ml-2">Main Menu</div>
        {[
          { icon: "🏠", label: 'Dashboard', step: 'dashboard' as Step },
          { icon: "📄", label: 'Resume Analyzer', step: 'resume_analyzer' as Step },
          { icon: "🎯", label: 'Skill Roadmap', step: 'skill_roadmap' as Step },
          { icon: "📚", label: 'Study Tools', step: 'study_tools' as Step },
          { icon: "🐙", label: 'GitHub Analyzer', step: 'github_analyzer' as Step },
          { icon: "💎", label: 'Skill Credit Score', step: 'credit_score' as Step },
          { icon: "🎤", label: 'Interview Coach', step: 'interview_coach' as Step },
          { icon: "🚀", label: 'Company Prep', step: 'company_prep' as Step },
          { icon: "💬", label: 'AI Chat', step: 'ai_chat' as Step },
          { icon: "👤", label: 'Profile & Badges', step: 'profile' as Step },
        ].map((item) => (
          <button
            key={item.label}
            onClick={() => setCurrentStep(item.step)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
              currentStep === item.step
                ? 'bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/20' 
                : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9]'
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="px-4 py-6 space-y-1 border-t border-[#E2E8F0]">
        <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all">
          <span className="text-lg">⚙️</span>
          Settings
        </button>
        <button 
          onClick={() => setCurrentStep('auth')}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-[#475569] hover:text-[#0F172A] hover:bg-[#F1F5F9] transition-all"
        >
          <span className="text-lg">🚪</span>
          Sign Out
        </button>
      </div>

      <div className="p-4 m-4 bg-[#F1F5F9] rounded-2xl border border-[#E2E8F0]">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">AI Online</span>
        </div>
        <p className="text-[10px] text-[#475569] leading-relaxed">Gemini 2.0 Flash ready to assist with your career journey.</p>
      </div>
    </aside>
  );

  const Header = ({ title, subtitle, icon: Icon }: { title: string, subtitle: string, icon?: any }) => (
    <header className="flex justify-between items-start mb-10">
      <div>
        <h1 className="text-3xl font-bold text-[#0F172A] mb-2 flex items-center gap-3">
          {title === 'Dashboard' ? `Welcome back, ${userData.name.toUpperCase() || 'USER'}! 👋` : (
            <>
              {Icon ? <Icon className="text-[#2563EB]" size={32} /> : <FileText className="text-[#2563EB]" size={32} />}
              {title}
            </>
          )}
        </h1>
        <p className="text-[#475569]">{subtitle}</p>
      </div>
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-4 flex items-center gap-6 shadow-sm">
        <div className="text-right">
          <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">Daily Credits</div>
          <div className="text-xl font-bold text-[#0F172A]">30 / 30</div>
        </div>
        <div className="w-12 h-12 rounded-full border-4 border-emerald-100 border-t-emerald-500 flex items-center justify-center">
          <Target size={20} className="text-emerald-500" />
        </div>
      </div>
    </header>
  );

  if (currentStep === 'credit_score') {
    const resumeScore = analysisResult?.score || 0;
    const githubScore = githubResult?.overallScore || 0;
    const combinedScore = Math.round((resumeScore + githubScore) / 2);

    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="Skill Credit Score" 
            subtitle="Your unified career credibility score based on resume analysis and GitHub contributions." 
            icon={Sparkles}
          />

          <div className="max-w-5xl space-y-8">
            {/* Main Score Card */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-[#E2E8F0] rounded-[2.5rem] p-10 text-center relative overflow-hidden shadow-sm"
            >
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(37,99,235,0.05),transparent_70%)]"></div>
              
              <div className="relative z-10">
                <div className="text-[10px] font-bold text-[#2563EB] uppercase tracking-[0.3em] mb-4">Unified Skill Credit</div>
                <div className="text-8xl font-black text-[#2563EB] mb-6">
                  {combinedScore}
                </div>
                <div className="flex items-center justify-center gap-2 text-emerald-600 font-bold text-sm mb-10">
                  <CheckCircle size={16} />
                  Verified by AI Analysis
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
                  <div className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2 justify-center">
                      <Briefcase size={16} className="text-[#2563EB]" />
                      <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">Resume Score</span>
                    </div>
                    <div className="text-3xl font-bold text-[#0F172A]">{resumeScore}</div>
                  </div>
                  <div className="bg-[#F1F5F9] border border-[#E2E8F0] rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center gap-3 mb-2 justify-center">
                      <Github size={16} className="text-[#7C3AED]" />
                      <span className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">GitHub Score</span>
                    </div>
                    <div className="text-3xl font-bold text-[#0F172A]">{githubScore}</div>
                  </div>
                </div>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-3">
                    <BarChart size={20} className="text-[#2563EB]" />
                    Score Breakdown & Insights
                  </h3>
                  <div className="space-y-6">
                    <div className="p-6 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
                      <h4 className="text-sm font-bold text-[#0F172A] mb-2">Resume Credibility</h4>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {analysisResult 
                          ? `Your resume shows ${analysisResult.credibility} credibility with a focus on ${analysisResult.strengths[0]}.`
                          : "Run a resume analysis to sync this data."}
                      </p>
                    </div>
                    <div className="p-6 bg-[#F8FAFC] rounded-2xl border border-[#E2E8F0]">
                      <h4 className="text-sm font-bold text-[#0F172A] mb-2">Technical Proof (GitHub)</h4>
                      <p className="text-xs text-[#475569] leading-relaxed">
                        {githubResult 
                          ? `Your GitHub profile is rated as ${githubResult.profileStrength} strength, demonstrating proficiency in ${githubResult.topLanguages.join(', ')}.`
                          : "Analyze your GitHub profile to sync this data."}
                      </p>
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-3">
                    <Lightbulb size={20} className="text-amber-600" />
                    Combined Career Strategy
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      "Balance your theoretical skills in resume with practical GitHub projects.",
                      "Ensure your top GitHub languages are highlighted in your resume skills section.",
                      "Use GitHub project descriptions to mirror the impact statements on your resume.",
                      "Aim for a combined score of 85+ to be in the top 5% of candidates."
                    ].map((tip, i) => (
                      <div key={i} className="p-4 bg-[#EFF6FF] rounded-2xl border border-[#2563EB]/10 text-xs text-[#475569] leading-relaxed">
                        {tip}
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              <div className="space-y-8">
                <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                  <h3 className="text-lg font-bold text-[#0F172A] mb-6">Sync Status</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${analysisResult ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                        <span className="text-xs text-[#475569]">Resume Data</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#94A3B8]">{analysisResult ? 'SYNCED' : 'PENDING'}</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${githubResult ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                        <span className="text-xs text-[#475569]">GitHub Data</span>
                      </div>
                      <span className="text-[10px] font-bold text-[#94A3B8]">{githubResult ? 'SYNCED' : 'PENDING'}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => {
                      if (!analysisResult) setCurrentStep('resume_analyzer');
                      else if (!githubResult) setCurrentStep('github_analyzer');
                    }}
                    className="w-full mt-6 py-3 bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#2563EB] border border-[#2563EB]/20 rounded-xl text-xs font-bold transition-all"
                  >
                    Complete Analysis
                  </button>
                </section>

                <section className="bg-[#2563EB] rounded-3xl p-8 text-white shadow-sm">
                  <h3 className="text-lg font-bold mb-4">Recruiter View</h3>
                  <p className="text-xs text-white/80 leading-relaxed mb-6">
                    This unified score is what top-tier recruiters see. It proves both your presentation (Resume) and your execution (GitHub).
                  </p>
                  <div className="p-4 bg-white/10 rounded-2xl backdrop-blur-md">
                    <div className="text-[10px] font-bold uppercase tracking-widest mb-1 opacity-60">Percentile</div>
                    <div className="text-2xl font-bold">Top 12%</div>
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'company_prep') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI Company Preparation" 
            subtitle="Evaluate your readiness for top tech companies and get a personalized crack plan." 
            icon={Building2}
          />

          <div className="max-w-5xl space-y-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
            >
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-[#EFF6FF] rounded-2xl flex items-center justify-center">
                    <Trophy size={32} className="text-[#2563EB]" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-[#0F172A]">Placement Readiness Engine</h2>
                    <p className="text-sm text-[#94A3B8]">Based on your Resume and GitHub scores.</p>
                  </div>
                </div>
                <button 
                  onClick={handleAnalyzePrep}
                  disabled={isAnalyzingPrep}
                  className="px-8 py-4 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl shadow-sm transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {isAnalyzingPrep ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  {isAnalyzingPrep ? 'Evaluating Readiness...' : 'Start Evaluation'}
                </button>
              </div>
            </motion.div>

            {prepResult && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E2E8F0] w-fit shadow-sm">
                  {[
                    { id: 'all', label: 'All Tiers' },
                    { id: '1', label: 'Tier 1' },
                    { id: '2', label: 'Tier 2' },
                    { id: '3', label: 'Tier 3' },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      onClick={() => setPrepFilter(filter.id as any)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        prepFilter === filter.id
                          ? 'bg-[#2563EB] text-white shadow-sm'
                          : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-8">
                  {prepResult.company_analysis
                    .filter((analysis: any) => prepFilter === 'all' || analysis.tier.toString() === prepFilter)
                    .map((analysis: any, idx: number) => (
                      <motion.div
                        key={analysis.company}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white border border-[#E2E8F0] rounded-3xl overflow-hidden shadow-sm"
                      >
                        <div className="p-8 border-b border-[#E2E8F0] flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl flex items-center justify-center font-bold text-[#2563EB]">
                              {analysis.company[0]}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="text-xl font-bold text-[#0F172A]">{analysis.company}</h3>
                                <span className="px-2 py-0.5 bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0] rounded text-[10px] font-bold">
                                  Tier {analysis.tier}
                                </span>
                              </div>
                              <div className={`text-xs font-bold px-2 py-1 rounded-md inline-block mt-1 ${
                                analysis.eligibility_status === 'Ready' ? 'bg-emerald-100 text-emerald-700' :
                                analysis.eligibility_status === 'Almost Ready' ? 'bg-blue-100 text-blue-700' :
                                analysis.eligibility_status === 'Needs Preparation' ? 'bg-amber-100 text-amber-700' :
                                'bg-rose-100 text-rose-700'
                              }`}>
                                {analysis.eligibility_status}
                              </div>
                            </div>
                          </div>

                      <div className="flex items-center gap-8">
                        <div className="text-center">
                          <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">Readiness</div>
                          <div className="text-2xl font-black text-[#2563EB]">{analysis.readiness_percentage}%</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">Prep Time</div>
                          <div className="text-sm font-bold text-[#475569]">{analysis.estimated_preparation_time}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">DSA Level</div>
                          <div className="text-sm font-bold text-[#7C3AED]">{analysis.dsa_level_required}</div>
                        </div>
                      </div>
                    </div>

                    <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8 bg-[#F8FAFC]/50">
                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-3 flex items-center gap-2">
                            <AlertCircle size={14} className="text-rose-500" />
                            Missing Skills
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {analysis.missing_skills.map((skill: string) => (
                              <span key={skill} className="px-2 py-1 bg-rose-50 text-rose-600 border border-rose-100 rounded-md text-[10px] font-bold">
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Briefcase size={14} className="text-[#2563EB]" />
                            Project Requirements
                          </h4>
                          <p className="text-xs text-[#475569] leading-relaxed bg-white p-3 rounded-xl border border-[#E2E8F0]">
                            {analysis.missing_project_level}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div>
                          <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-3 flex items-center gap-2">
                            <Github size={14} className="text-[#0F172A]" />
                            GitHub Improvements
                          </h4>
                          <p className="text-xs text-[#475569] leading-relaxed bg-white p-3 rounded-xl border border-[#E2E8F0]">
                            {analysis.github_improvements}
                          </p>
                        </div>
                      </div>

                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 shadow-sm">
                        <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-4 flex items-center gap-2">
                          <ListChecks size={14} className="text-emerald-600" />
                          Steps to Crack
                        </h4>
                        <ul className="space-y-3">
                          {analysis.exact_steps_to_crack.map((step: string, i: number) => (
                            <li key={i} className="text-xs text-[#475569] flex items-start gap-3">
                              <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center text-[10px] font-bold shrink-0">
                                {i + 1}
                              </div>
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'ai_chat') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8 flex flex-col">
          <Header 
            title="AI Career Assistant" 
            subtitle="Ask anything about your career, skills, or how to use Skill Trace. Your personal AI mentor is here to help." 
            icon={Mail}
          />

          <div className="flex-1 max-w-4xl w-full mx-auto bg-white border border-[#E2E8F0] rounded-3xl shadow-sm flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center text-center p-10">
                  <div className="w-20 h-20 bg-[#EFF6FF] rounded-full flex items-center justify-center mb-6">
                    <Sparkles size={40} className="text-[#2563EB]" />
                  </div>
                  <h3 className="text-xl font-bold text-[#0F172A] mb-2">How can I help you today?</h3>
                  <p className="text-sm text-[#94A3B8] max-w-md">
                    Ask about resume tips, interview prep, or what skills you should learn next for your career goals.
                  </p>
                </div>
              )}
              {chatMessages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user' 
                      ? 'bg-[#2563EB] text-white shadow-sm' 
                      : 'bg-[#F1F5F9] border border-[#E2E8F0] text-[#475569]'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {isChatLoading && (
                <div className="flex justify-start">
                  <div className="bg-[#F1F5F9] border border-[#E2E8F0] p-4 rounded-2xl flex items-center gap-3">
                    <Loader2 className="animate-spin text-[#2563EB]" size={16} />
                    <span className="text-xs text-[#94A3B8]">AI is thinking...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-[#E2E8F0] bg-[#F8FAFC]">
              <div className="flex gap-4">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type your message here..."
                  className="flex-1 bg-white border border-[#E2E8F0] rounded-xl py-4 px-6 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isChatLoading || !chatInput.trim()}
                  className="px-8 bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold rounded-xl shadow-sm transition-all disabled:opacity-50"
                >
                  Send
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'profile') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="Profile & Achievements" 
            subtitle="Manage your personal information and view your earned badges and career progress." 
            icon={CheckCircle2}
          />

          <div className="max-w-4xl space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="md:col-span-1 bg-white border border-[#E2E8F0] rounded-3xl p-8 text-center shadow-sm"
              >
                <div className="w-24 h-24 bg-[#2563EB] rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <span className="text-3xl font-bold text-white">{userData.name[0]?.toUpperCase() || 'U'}</span>
                </div>
                <h2 className="text-xl font-bold text-[#0F172A] mb-1">{userData.name || 'User Name'}</h2>
                <p className="text-xs text-[#94A3B8] mb-6">{userData.department || 'Department'}</p>
                
                <div className="space-y-4 text-left">
                  <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#E2E8F0]">
                    <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">Current CGPA</div>
                    <div className="text-lg font-bold text-[#0F172A]">{userData.cgpa || '0.0'}</div>
                  </div>
                  <div className="p-4 bg-[#F1F5F9] rounded-2xl border border-[#E2E8F0]">
                    <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-1">Career Goal</div>
                    <div className="text-sm font-bold text-[#2563EB]">{userData.careerGoal || 'Not set'}</div>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="md:col-span-2 bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
              >
                <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                  <Target size={20} className="text-[#7C3AED]" />
                  Domains of Interest
                </h3>
                <div className="flex flex-wrap gap-3 mb-10">
                  {userData.domains.map((domain, i) => (
                    <span key={i} className="px-4 py-2 bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/20 rounded-xl text-xs font-bold">
                      {domain}
                    </span>
                  ))}
                  {userData.domains.length === 0 && <p className="text-sm text-[#94A3B8]">No domains selected yet.</p>}
                </div>

                <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                  <Sparkles size={20} className="text-amber-600" />
                  Earned Badges
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { title: 'Early Adopter', icon: '🚀', color: 'indigo' },
                    { title: 'Resume Pro', icon: '🏆', color: 'amber', locked: !analysisResult },
                    { title: 'Code Master', icon: '💻', color: 'emerald', locked: !githubResult },
                    { title: 'Interview Ready', icon: '💬', color: 'purple', locked: !interviewFeedback },
                  ].map((badge) => (
                    <div key={badge.title} className={`p-4 rounded-2xl border flex flex-col items-center text-center transition-all ${
                      badge.locked 
                        ? 'bg-[#F1F5F9] border-[#E2E8F0] opacity-40 grayscale' 
                        : 'bg-white border-[#E2E8F0] hover:border-[#2563EB]/30 shadow-sm'
                    }`}>
                      <div className="text-3xl mb-3">{badge.icon}</div>
                      <div className="text-[10px] font-bold text-[#0F172A] uppercase tracking-wider">{badge.title}</div>
                      {badge.locked && <div className="text-[8px] text-[#94A3B8] mt-1 uppercase">Locked</div>}
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'github_analyzer') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI GitHub Analyzer" 
            subtitle="Analyze your developer profile and repositories to showcase your skills effectively." 
            icon={Github}
          />

          <div className="max-w-4xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E2E8F0] rounded-3xl p-8 md:p-10 shadow-sm"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-[#F1F5F9] rounded-2xl flex items-center justify-center">
                  <Terminal size={24} className="text-[#2563EB]" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-[#0F172A]">GitHub Integration</h2>
                  <p className="text-xs text-[#94A3B8]">Provide a Personal Access Token (classic) with 'repo' and 'user' scopes.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 ml-1">
                    GitHub Personal Access Token
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={githubToken}
                      onChange={(e) => setGithubToken(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                      className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
                    />
                    <Lock className="absolute right-5 top-4 text-[#94A3B8]" size={18} />
                  </div>
                  <p className="mt-3 text-[10px] text-[#94A3B8] flex items-center gap-2">
                    <AlertCircle size={12} />
                    Your token is used only for fetching public/private repo metadata and is not stored.
                  </p>
                </div>

                <button 
                  onClick={handleAnalyzeGithub}
                  disabled={isAnalyzingGithub}
                  className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group mt-4 disabled:opacity-50"
                >
                  {isAnalyzingGithub ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  {isAnalyzingGithub ? 'Analyzing GitHub Profile...' : 'Analyze My GitHub'}
                </button>
              </div>
            </motion.div>

            {/* GitHub Result */}
            <AnimatePresence>
              {githubResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 space-y-8"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                      <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Portfolio Score</div>
                      <div className="text-4xl font-bold text-[#2563EB]">{githubResult.overallScore}</div>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                      <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Profile Strength</div>
                      <div className={`text-4xl font-bold ${
                        githubResult.profileStrength === 'High' ? 'text-emerald-600' : 
                        githubResult.profileStrength === 'Medium' ? 'text-amber-600' : 'text-rose-600'
                      }`}>
                        {githubResult.profileStrength}
                      </div>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                      <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Complexity</div>
                      <div className="text-xl font-bold text-[#7C3AED] mt-2">{githubResult.projectComplexity}</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                      <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                        <CheckCircle className="text-emerald-600" size={20} />
                        Key Strengths
                      </h3>
                      <ul className="space-y-3">
                        {githubResult.strengths.map((s: string, i: number) => (
                          <li key={i} className="text-sm text-[#475569] flex items-start gap-3">
                            <div className="w-1 h-1 rounded-full bg-emerald-600 mt-2 shrink-0"></div>
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                      <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                        <XCircle className="text-rose-600" size={20} />
                        Areas to Improve
                      </h3>
                      <ul className="space-y-3">
                        {githubResult.areasToImprove.map((w: string, i: number) => (
                          <li key={i} className="text-sm text-[#475569] flex items-start gap-3">
                            <div className="w-1 h-1 rounded-full bg-rose-600 mt-2 shrink-0"></div>
                            {w}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                    <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                      <Code className="text-[#2563EB]" size={20} />
                      Top Languages & Suggestions
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-8">
                      {githubResult.topLanguages.map((lang: string, i: number) => (
                        <span key={i} className="px-3 py-1.5 bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/20 rounded-lg text-xs font-medium">
                          {lang}
                        </span>
                      ))}
                    </div>
                    <div className="space-y-4">
                      {githubResult.suggestions.map((s: string, i: number) => (
                        <div key={i} className="text-sm text-[#475569] bg-[#F1F5F9] p-4 rounded-xl border border-[#E2E8F0] flex items-start gap-3">
                          <Lightbulb className="text-amber-500 shrink-0 mt-1" size={16} />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'interview_coach') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI Interview Coach" 
            subtitle="Practice interviews with AI feedback using the STAR method. Get real-time evaluation and improvement tips." 
            icon={GraduationCap}
          />

          <div className="max-w-2xl mx-auto">
            {!interviewChat.length && !interviewFeedback ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
              >
                <h2 className="text-lg font-bold text-[#0F172A] mb-6">Start Mock Interview</h2>
                
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 mb-8">
                  <div className="flex items-center gap-2 mb-1">
                    <Sparkles size={14} className="text-emerald-600" />
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Auto-configured from your profile</span>
                  </div>
                  <p className="text-xs text-[#475569]">Settings based on your onboarding: {userData.careerGoal || 'software'} • 0-1 level</p>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                      Target Role
                    </label>
                    <input
                      type="text"
                      value={interviewRole}
                      onChange={(e) => setInterviewRole(e.target.value)}
                      placeholder={userData.careerGoal || 'Software Engineer'}
                      className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                      Interview Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Behavioral', 'Technical', 'Mixed'].map((type) => (
                        <button
                          key={type}
                          onClick={() => setInterviewType(type.toLowerCase() as any)}
                          className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                            interviewType === type.toLowerCase()
                              ? 'bg-[#2563EB] border-transparent text-white shadow-sm'
                              : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                      Difficulty
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Entry', 'Mid-Level', 'Senior'].map((level) => (
                        <button
                          key={level}
                          onClick={() => setDifficulty(level.toLowerCase().replace('-level', '') as any)}
                          className={`py-2.5 text-xs font-bold rounded-xl border transition-all ${
                            difficulty === level.toLowerCase().replace('-level', '')
                              ? 'bg-[#2563EB] border-transparent text-white shadow-sm'
                              : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1]'
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handleStartInterview}
                    disabled={isStartingInterview}
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group mt-4 disabled:opacity-50"
                  >
                    {isStartingInterview ? <Loader2 className="animate-spin" size={20} /> : <Target size={20} />}
                    {isStartingInterview ? 'Initializing AI...' : 'Start Interview'}
                  </button>
                </div>
              </motion.div>
            ) : interviewFeedback ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm text-center"
              >
                <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="text-emerald-600" size={40} />
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A] mb-2">Interview Complete!</h2>
                <div className="text-4xl font-bold text-[#2563EB] mb-6">{interviewFeedback.score}/100</div>
                
                <div className="bg-[#F1F5F9] rounded-2xl p-6 mb-8 text-left">
                  <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-2">
                    <Sparkles size={16} className="text-[#7C3AED]" />
                    AI Feedback
                  </h3>
                  <p className="text-sm text-[#475569] leading-relaxed mb-6">{interviewFeedback.feedback}</p>
                  
                  <h3 className="text-sm font-bold text-[#0F172A] mb-3">Key Tips for Improvement</h3>
                  <ul className="space-y-2">
                    {interviewFeedback.tips.map((tip: string, i: number) => (
                      <li key={i} className="text-xs text-[#475569] flex items-start gap-2">
                        <div className="w-1 h-1 rounded-full bg-[#2563EB] mt-1.5 shrink-0"></div>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>

                <button 
                  onClick={() => { setInterviewChat([]); setInterviewFeedback(null); }}
                  className="px-8 py-3 bg-[#F1F5F9] hover:bg-[#E5E7EB] border border-[#E2E8F0] rounded-xl text-sm font-bold transition-all text-[#0F172A]"
                >
                  Try Another Session
                </button>
              </motion.div>
            ) : (
              <div className="space-y-6">
                <div className="bg-white border border-[#E2E8F0] rounded-3xl p-6 h-[500px] overflow-y-auto space-y-4 flex flex-col shadow-sm">
                  {interviewChat.map((msg, i) => (
                    <div key={i} className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                      msg.role === 'model' 
                        ? 'bg-[#F1F5F9] text-[#475569] self-start rounded-tl-none' 
                        : 'bg-[#2563EB] text-white self-end rounded-tr-none'
                    }`}>
                      {msg.text}
                    </div>
                  ))}
                  {isStartingInterview && (
                    <div className="bg-[#F1F5F9] text-[#94A3B8] p-4 rounded-2xl text-sm self-start rounded-tl-none flex items-center gap-2">
                      <Loader2 size={14} className="animate-spin" />
                      AI is thinking...
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <input
                    type="text"
                    value={userAnswer}
                    onChange={(e) => setUserAnswer(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSubmitInterviewAnswer()}
                    placeholder="Type your answer here..."
                    className="flex-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                  />
                  <button 
                    onClick={handleSubmitInterviewAnswer}
                    disabled={isStartingInterview || !userAnswer}
                    className="px-8 py-4 bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl text-sm font-bold text-white disabled:opacity-50 shadow-sm"
                  >
                    Send
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'study_tools') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI Study Tools" 
            subtitle="Transform lecture notes, recordings, or textbook content into summaries, flashcards, and quizzes with AI." 
            icon={Globe}
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
              >
                <h2 className="text-lg font-bold text-[#0F172A] mb-6">Your Lecture Content</h2>
                
                {/* Tabs */}
                <div className="flex bg-[#F8FAFC] p-1 rounded-xl mb-8">
                  <button
                    onClick={() => setStudyTab('paste')}
                    className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                      studyTab === 'paste'
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <FileText size={16} />
                    Paste Notes
                  </button>
                  <button
                    onClick={() => setStudyTab('upload')}
                    className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                      studyTab === 'upload'
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Upload size={16} />
                    Upload Recording
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                      Lecture Notes
                    </label>
                    <textarea
                      value={studyContent}
                      onChange={(e) => setStudyContent(e.target.value)}
                      placeholder="Paste lecture notes, textbook content, or any study material here..."
                      className="w-full h-64 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A] resize-none"
                    ></textarea>
                  </div>

                  <button 
                    onClick={handleGenerateStudyMaterials}
                    disabled={isGeneratingStudy}
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group mt-4 disabled:opacity-50"
                  >
                    {isGeneratingStudy ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                    {isGeneratingStudy ? 'Generating Materials...' : 'Generate Study Materials'}
                  </button>
                </div>

                {/* Study Results */}
                <AnimatePresence>
                  {studyResult && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-10 space-y-8"
                    >
                      <div className="bg-[#F1F5F9] rounded-2xl p-6 border border-[#E2E8F0]">
                        <h3 className="text-sm font-bold text-[#0F172A] mb-3 flex items-center gap-2">
                          <FileText size={16} className="text-[#2563EB]" />
                          Summary
                        </h3>
                        <p className="text-sm text-[#475569] leading-relaxed">{studyResult.summary}</p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                            <Sparkles size={16} className="text-[#7C3AED]" />
                            Flashcards
                          </h3>
                          {studyResult.flashcards.map((card: any, i: number) => (
                            <div key={i} className="bg-[#F1F5F9] p-4 rounded-xl border border-[#E2E8F0] group hover:border-[#7C3AED]/30 transition-all shadow-sm">
                              <div className="text-xs font-bold text-[#7C3AED] mb-1">{card.term}</div>
                              <div className="text-xs text-[#475569]">{card.definition}</div>
                            </div>
                          ))}
                        </div>
                        <div className="space-y-4">
                          <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                            <Target size={16} className="text-emerald-600" />
                            Quiz
                          </h3>
                          {studyResult.quiz.map((q: any, i: number) => (
                            <div key={i} className="bg-[#F1F5F9] p-4 rounded-xl border border-[#E2E8F0] shadow-sm">
                              <div className="text-xs font-bold text-[#0F172A] mb-3">{q.question}</div>
                              <div className="space-y-2">
                                {q.options.map((opt: string, idx: number) => (
                                  <div key={idx} className="text-[10px] text-[#475569] p-2 bg-white rounded-lg border border-[#E2E8F0]">
                                    {opt}
                                  </div>
                                ))}
                              </div>
                              <div className="mt-3 text-[10px] text-emerald-600 font-bold">Correct: {q.answer}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>

            <div className="space-y-6">
              <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <Lightbulb className="text-amber-500" size={24} />
                  <h2 className="text-lg font-bold text-[#0F172A]">What You Can Upload</h2>
                </div>
                <ul className="space-y-4">
                  {[
                    'Lecture notes or textbook excerpts',
                    'Class recording transcripts',
                    'YouTube video captions',
                    'Meeting notes from Otter.ai',
                    'Any text content to study',
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-3 text-sm text-[#475569]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0"></div>
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <Target className="text-[#7C3AED]" size={24} />
                  <h2 className="text-lg font-bold text-[#0F172A]">What You'll Get</h2>
                </div>
                <ul className="space-y-4">
                  {[
                    { label: 'Detailed Summary with key points', icon: '📝' },
                    { label: 'Interactive Flashcards', icon: '🎴' },
                    { label: 'Quiz with explanations', icon: '❓' },
                  ].map((item) => (
                    <li key={item.label} className="flex items-start gap-3 text-sm text-[#475569]">
                      <span className="text-lg shrink-0">{item.icon}</span>
                      {item.label}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'skill_roadmap') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI Skill Roadmap" 
            subtitle="Get a personalized learning path powered by AI based on your career goals and current skills." 
            icon={Target}
          />

          <div className="max-w-4xl">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#E2E8F0] rounded-3xl p-8 md:p-10 shadow-sm"
            >
              <h2 className="text-xl font-bold text-[#0F172A] mb-8">Tell Us About Your Goals</h2>
              
              <div className="space-y-8">
                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 ml-1">
                    Career Goal
                  </label>
                  <input
                    type="text"
                    value={roadmapGoal}
                    onChange={(e) => setRoadmapGoal(e.target.value)}
                    placeholder="e.g., Machine Learning Engineer, Full-Stack Developer"
                    className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 ml-1">
                    Interests
                  </label>
                  <div className="flex gap-3 mb-4">
                    <input
                      type="text"
                      value={tempInterest}
                      onChange={(e) => setTempInterest(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && tempInterest && (setRoadmapInterests([...roadmapInterests, tempInterest]), setTempInterest(''))}
                      placeholder="Add an interest..."
                      className="flex-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
                    />
                    <button 
                      onClick={() => tempInterest && (setRoadmapInterests([...roadmapInterests, tempInterest]), setTempInterest(''))}
                      className="px-8 py-4 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl text-sm font-bold text-[#0F172A] hover:bg-[#E5E7EB] transition-all"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {roadmapInterests.map((interest, i) => (
                      <span key={i} className="px-3 py-1.5 bg-[#EFF6FF] text-[#2563EB] border border-[#2563EB]/20 rounded-lg text-xs font-medium flex items-center gap-2">
                        {interest}
                        <button onClick={() => setRoadmapInterests(roadmapInterests.filter((_, idx) => idx !== i))} className="hover:text-[#0F172A]">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 ml-1">
                    Current Skills (Optional)
                  </label>
                  <div className="flex gap-3 mb-4">
                    <input
                      type="text"
                      value={tempSkill}
                      onChange={(e) => setTempSkill(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && tempSkill && (setRoadmapSkills([...roadmapSkills, tempSkill]), setTempSkill(''))}
                      placeholder="Add a skill..."
                      className="flex-1 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
                    />
                    <button 
                      onClick={() => tempSkill && (setRoadmapSkills([...roadmapSkills, tempSkill]), setTempSkill(''))}
                      className="px-8 py-4 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl text-sm font-bold text-[#0F172A] hover:bg-[#E5E7EB] transition-all"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {roadmapSkills.map((skill, i) => (
                      <span key={i} className="px-3 py-1.5 bg-[#F5F3FF] text-[#7C3AED] border border-[#7C3AED]/20 rounded-lg text-xs font-medium flex items-center gap-2">
                        {skill}
                        <button onClick={() => setRoadmapSkills(roadmapSkills.filter((_, idx) => idx !== i))} className="hover:text-[#0F172A]">×</button>
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-3 ml-1">
                    Current Level
                  </label>
                  <select 
                    value={roadmapLevel}
                    onChange={(e) => setRoadmapLevel(e.target.value)}
                    className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A] appearance-none cursor-pointer"
                  >
                    <option value="undergraduate">Undergraduate</option>
                    <option value="graduate">Graduate</option>
                    <option value="professional">Professional</option>
                    <option value="beginner">Beginner</option>
                  </select>
                </div>

                <button 
                  onClick={handleGenerateRoadmap}
                  disabled={isGeneratingRoadmap}
                  className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-5 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group mt-4 disabled:opacity-50"
                >
                  {isGeneratingRoadmap ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                  {isGeneratingRoadmap ? 'Generating Roadmap...' : 'Generate My Roadmap'}
                </button>
              </div>
            </motion.div>

            {/* Roadmap Result */}
            <AnimatePresence>
              {roadmapResult && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-10 space-y-8"
                >
                  <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 md:p-10 shadow-sm">
                    <h2 className="text-2xl font-bold text-[#0F172A] mb-4">{roadmapResult.title}</h2>
                    <p className="text-[#475569] text-sm leading-relaxed mb-10">{roadmapResult.description}</p>
                    
                    <div className="space-y-12 relative">
                      <div className="absolute left-[15px] top-4 bottom-4 w-0.5 bg-[#2563EB]/20"></div>
                      {roadmapResult.phases.map((phase: any, i: number) => (
                        <div key={i} className="relative pl-12">
                          <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-[#2563EB] flex items-center justify-center text-white font-bold text-sm shadow-sm z-10">
                            {i + 1}
                          </div>
                          <h3 className="text-lg font-bold text-[#0F172A] mb-2">{phase.name}</h3>
                          <p className="text-sm text-[#475569] mb-4">{phase.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-[#F1F5F9] p-5 rounded-2xl border border-[#E2E8F0]">
                              <h4 className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-3">Skills to Master</h4>
                              <div className="flex flex-wrap gap-2">
                                {phase.skills.map((skill: string, idx: number) => (
                                  <span key={idx} className="px-2 py-1 bg-white text-[#475569] border border-[#E2E8F0] rounded-lg text-[10px] font-medium">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="bg-[#F1F5F9] p-5 rounded-2xl border border-[#E2E8F0]">
                              <h4 className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-3">Recommended Resources</h4>
                              <ul className="space-y-2">
                                {phase.resources.map((res: string, idx: number) => (
                                  <li key={idx} className="text-[10px] text-[#2563EB] hover:underline cursor-pointer flex items-center gap-2">
                                    <Globe size={10} />
                                    {res}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'resume_analyzer') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="AI Resume Analyzer" 
            subtitle="Upload your resume PDF or paste text for instant AI-powered feedback with ATS scoring." 
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
              >
                <h2 className="text-lg font-bold text-[#0F172A] mb-6">Your Resume</h2>
                
                {/* Tabs */}
                <div className="flex bg-[#F8FAFC] p-1 rounded-xl mb-8">
                  <button
                    onClick={() => setResumeTab('upload')}
                    className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                      resumeTab === 'upload'
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <Upload size={16} />
                    Upload PDF
                  </button>
                  <button
                    onClick={() => setResumeTab('paste')}
                    className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 flex items-center justify-center gap-2 ${
                      resumeTab === 'paste'
                        ? 'bg-[#2563EB] text-white shadow-sm'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    <FileText size={16} />
                    Paste Text
                  </button>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                      Target Role
                    </label>
                    <input
                      type="text"
                      value={targetRole}
                      onChange={(e) => setTargetRole(e.target.value)}
                      placeholder="e.g., Software Engineer, Data Analyst, Product Manager"
                      className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
                    />
                  </div>

                  {resumeTab === 'upload' ? (
                    <div>
                      <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                        Resume PDF
                      </label>
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        accept=".pdf" 
                        className="hidden" 
                      />
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleDrop}
                        className={`border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer group bg-[#F8FAFC] ${
                          selectedFile ? 'border-emerald-500 bg-emerald-50' : 'border-[#E2E8F0] hover:border-[#2563EB]'
                        }`}
                      >
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                          selectedFile ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-50 text-[#2563EB]'
                        }`}>
                          {selectedFile ? <CheckCircle size={32} /> : <Upload size={32} />}
                        </div>
                        <div className="text-center">
                          <p className="text-[#0F172A] font-bold mb-1">
                            {selectedFile ? selectedFile.name : 'Drop your resume PDF here'}
                          </p>
                          <p className="text-xs text-[#94A3B8]">
                            {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB • Click to change` : 'or click to browse • Max 10MB'}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                        Resume Text
                      </label>
                      <textarea
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        placeholder="Paste your full resume text here..."
                        className="w-full h-64 bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-4 px-5 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A] resize-none"
                      ></textarea>
                    </div>
                  )}

                  <button 
                    onClick={handleAnalyzeResume}
                    disabled={isAnalyzing}
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Analyzing with AI...
                      </>
                    ) : (
                      <>
                        <Sparkles size={20} />
                        Analyze Resume
                      </>
                    )}
                  </button>
                </div>
              </motion.div>

              {/* Analysis Results */}
              <AnimatePresence>
                {analysisResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="mt-8 space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                        <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Overall Score</div>
                        <div className="text-4xl font-bold text-[#2563EB]">{analysisResult.score}</div>
                      </div>
                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                        <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">Credibility</div>
                        <div className={`text-4xl font-bold ${
                          analysisResult.credibility === 'High' ? 'text-emerald-600' : 
                          analysisResult.credibility === 'Medium' ? 'text-amber-600' : 'text-rose-600'
                        }`}>
                          {analysisResult.credibility}
                        </div>
                      </div>
                      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 text-center shadow-sm">
                        <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest mb-2">ATS Compatibility</div>
                        <div className="text-4xl font-bold text-[#7C3AED]">{analysisResult.atsCompatibility}%</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                        <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                          <CheckCircle className="text-emerald-500" size={20} />
                          Strengths
                        </h3>
                        <ul className="space-y-3">
                          {analysisResult.strengths.map((s: string, i: number) => (
                            <li key={i} className="text-sm text-[#475569] flex items-start gap-3">
                              <div className="w-1 h-1 rounded-full bg-emerald-500 mt-2 shrink-0"></div>
                              {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                        <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                          <XCircle className="text-rose-500" size={20} />
                          Weaknesses
                        </h3>
                        <ul className="space-y-3">
                          {analysisResult.weaknesses.map((w: string, i: number) => (
                            <li key={i} className="text-sm text-[#475569] flex items-start gap-3">
                              <div className="w-1 h-1 rounded-full bg-rose-500 mt-2 shrink-0"></div>
                              {w}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                      <h3 className="text-lg font-bold text-[#0F172A] mb-6 flex items-center gap-2">
                        <Lightbulb className="text-amber-500" size={20} />
                        Actionable Suggestions
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-4">Improvement Steps</h4>
                          <ul className="space-y-4">
                            {analysisResult.suggestions.map((s: string, i: number) => (
                              <li key={i} className="text-sm text-[#475569] bg-[#F1F5F9] p-4 rounded-xl border border-[#E2E8F0]">
                                {s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#94A3B8] uppercase tracking-widest mb-4">Missing Skills</h4>
                          <div className="flex flex-wrap gap-2">
                            {analysisResult.missingSkills.map((s: string, i: number) => (
                              <span key={i} className="px-3 py-1.5 bg-rose-50 text-rose-600 border border-rose-100 rounded-lg text-xs font-medium">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="space-y-6">
              <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <Lightbulb className="text-amber-500" size={24} />
                  <h2 className="text-lg font-bold text-[#0F172A]">Tips for Best Results</h2>
                </div>
                <ul className="space-y-4">
                  {[
                    'Upload a single-page or multi-page PDF',
                    'Text-based PDFs work best (not scanned images)',
                    'Be specific about your target role',
                    'Include all sections (experience, skills, education)',
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-3 text-sm text-[#475569]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0"></div>
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <Target className="text-[#7C3AED]" size={24} />
                  <h2 className="text-lg font-bold text-[#0F172A]">What You'll Get</h2>
                </div>
                <ul className="space-y-4">
                  {[
                    'ATS Compatibility Score (0-100)',
                    'Identified Strengths',
                    'Missing Skills Analysis',
                    'Actionable Improvements',
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-[#475569]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#7C3AED] mt-1.5 shrink-0"></div>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'dashboard') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] font-sans flex overflow-hidden">
        <Sidebar />
        <main className="flex-1 overflow-y-auto p-8">
          <Header 
            title="Dashboard" 
            subtitle="Your AI-powered journey to career success continues. Here's your progress overview." 
          />

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {[
              { label: 'Resume Score', value: analysisResult?.score || '0', sub: 'ATS Compatibility', icon: Briefcase, color: 'blue', trend: analysisResult ? '+12%' : undefined },
              { label: 'Skill Progress', value: '0%', sub: 'Toward Goal', icon: Target, color: 'indigo', trend: '+8%' },
              { label: 'Interview Ready', value: '0%', sub: 'Confidence Level', icon: GraduationCap, color: 'emerald' },
              { label: 'Learning Streak', value: '0 days', sub: 'Keep it going!', icon: BarChart, color: 'orange' },
            ].map((stat) => (
              <motion.div
                key={stat.label}
                whileHover={{ y: -4 }}
                className="bg-white border border-[#E2E8F0] rounded-3xl p-6 relative overflow-hidden group shadow-sm"
              >
                <div className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center mb-4 text-${stat.color}-600`}>
                  <stat.icon size={20} />
                </div>
                {stat.trend && (
                  <div className="absolute top-6 right-6 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg">
                    {stat.trend}
                  </div>
                )}
                <div className="text-[#94A3B8] text-xs font-medium mb-1">{stat.label}</div>
                <div className="text-3xl font-bold text-[#0F172A] mb-2">{stat.value}</div>
                <div className="text-[10px] text-[#475569] font-medium uppercase tracking-wider">{stat.sub}</div>
                <div className={`absolute bottom-0 left-0 h-1 w-full bg-${stat.color}-500 opacity-0 group-hover:opacity-100 transition-opacity`}></div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column: Quick Actions & Progress */}
            <div className="lg:col-span-2 space-y-8">
              <section>
                <h2 className="text-xl font-bold text-[#0F172A] mb-6">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {[
                    { title: 'Analyze Resume', desc: 'Get AI-powered feedback on your resume with ATS scoring', icon: Briefcase, step: 'resume_analyzer' as Step },
                    { title: 'Skill Roadmap', desc: 'Generate a personalized learning path for your career', icon: Target, step: 'skill_roadmap' as Step },
                    { title: 'GitHub Analyzer', desc: 'Analyze your repositories and coding style with AI', icon: Github, step: 'github_analyzer' as Step },
                    { title: 'Study Tools', desc: 'Summarize lectures, create flashcards, generate quizzes', icon: Globe, step: 'study_tools' as Step },
                    { title: 'Mock Interview', desc: 'Practice with AI interviewer and get STAR feedback', icon: GraduationCap, step: 'interview_coach' as Step },
                  ].map((action) => (
                    <button
                      key={action.title}
                      onClick={() => setCurrentStep(action.step)}
                      className="flex items-start gap-4 p-6 bg-white border border-[#E2E8F0] rounded-3xl hover:bg-[#F1F5F9] transition-all text-left group shadow-sm"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#F8FAFC] flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                        <action.icon size={24} className="text-[#2563EB]" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#0F172A] mb-1">{action.title}</h3>
                        <p className="text-xs text-[#475569] leading-relaxed">{action.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-bold text-[#0F172A]">Skill Development</h2>
                    <span className="text-[#2563EB] font-bold">45%</span>
                  </div>
                  <div className="w-full h-2 bg-[#F1F5F9] rounded-full mb-6 overflow-hidden">
                    <div className="h-full w-[45%] bg-[#2563EB] rounded-full"></div>
                  </div>
                  <ul className="space-y-4">
                    {[
                      { label: 'Python Fundamentals', done: true },
                      { label: 'Data Structures', done: true },
                      { label: 'Machine Learning Basics', done: false },
                      { label: 'Portfolio Project', done: false },
                    ].map((item) => (
                      <li key={item.label} className="flex items-center gap-3 text-sm">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.done ? 'bg-emerald-100 text-emerald-600' : 'border border-[#E2E8F0] text-transparent'}`}>
                          <CheckCircle2 size={12} />
                        </div>
                        <span className={item.done ? 'text-[#475569]' : 'text-[#94A3B8]'}>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-white border border-[#E2E8F0] rounded-3xl p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="font-bold text-[#0F172A]">Interview Prep</h2>
                    <span className="text-[#7C3AED] font-bold">62%</span>
                  </div>
                  <div className="w-full h-2 bg-[#F1F5F9] rounded-full mb-6 overflow-hidden">
                    <div className="h-full w-[62%] bg-[#7C3AED] rounded-full"></div>
                  </div>
                  <ul className="space-y-4">
                    {[
                      { label: 'Behavioral Questions', done: true },
                      { label: 'STAR Method Practice', done: true },
                      { label: 'Technical Round 1', done: true },
                      { label: 'System Design', done: false },
                    ].map((item) => (
                      <li key={item.label} className="flex items-center gap-3 text-sm">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.done ? 'bg-emerald-100 text-emerald-600' : 'border border-[#E2E8F0] text-transparent'}`}>
                          <CheckCircle2 size={12} />
                        </div>
                        <span className={item.done ? 'text-[#475569]' : 'text-[#94A3B8]'}>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            </div>

            {/* Right Column: Readiness & Badges */}
            <div className="space-y-8">
              <section className="bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm">
                <h2 className="text-lg font-bold text-[#0F172A] mb-8">Overall Readiness</h2>
                <div className="flex justify-around items-center mb-10">
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full border-8 border-blue-50 flex items-center justify-center mb-3">
                      <span className="text-3xl font-bold text-[#0F172A]">0</span>
                    </div>
                    <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Resume</div>
                  </div>
                  <div className="text-center">
                    <div className="w-24 h-24 rounded-full border-8 border-purple-50 flex items-center justify-center mb-3">
                      <span className="text-3xl font-bold text-[#0F172A]">0</span>
                    </div>
                    <div className="text-[10px] font-bold text-[#94A3B8] uppercase tracking-widest">Interview</div>
                  </div>
                </div>
                <div className="p-4 bg-[#EFF6FF] rounded-2xl border border-[#2563EB]/10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">💡</span>
                    <span className="text-xs font-bold text-[#2563EB] uppercase tracking-wider">AI Recommendation</span>
                  </div>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    Focus on adding more <span className="text-[#0F172A] font-bold">quantifiable achievements</span> to your resume to boost your ATS score by ~15 points.
                  </p>
                </div>
              </section>

              <section className="bg-[#11111a] border border-white/5 rounded-3xl p-8">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-lg font-bold text-white">Recent Badges</h2>
                  <span className="px-2 py-1 bg-rose-500 text-white text-[10px] font-bold rounded-lg">3 new</span>
                </div>
                <div className="space-y-4">
                  {[
                    { title: 'Resume Pro', desc: 'Score 75+ on resume', icon: '🏆', color: 'amber' },
                    { title: 'Week Warrior', desc: '7 day streak', icon: '🔥', color: 'orange' },
                    { title: 'Interview Ready', desc: 'Complete 5 mocks', icon: '💬', color: 'indigo' },
                  ].map((badge) => (
                    <div key={badge.title} className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl border border-white/5">
                      <div className="text-2xl">{badge.icon}</div>
                      <div>
                        <h3 className="text-sm font-bold text-white">{badge.title}</h3>
                        <p className="text-[10px] text-gray-500">{badge.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (currentStep === 'onboarding') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8FAFC] font-sans">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-xl bg-white border border-[#E2E8F0] rounded-3xl p-8 md:p-10 shadow-sm"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-[#EFF6FF] rounded-lg flex items-center justify-center">
              <Target className="text-[#2563EB]" size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#0F172A]">Tell us about yourself</h2>
              <p className="text-[#475569] text-sm">Help us personalize your Skill Trace experience</p>
            </div>
          </div>

          <div className="space-y-8">
            {/* Personal & Academic Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={userData.name}
                  onChange={(e) => setUserData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="John Doe"
                  className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                  Department
                </label>
                <input
                  type="text"
                  value={userData.department}
                  onChange={(e) => setUserData(prev => ({ ...prev, department: e.target.value }))}
                  placeholder="Computer Science"
                  className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                  Current CGPA
                </label>
                <input
                  type="text"
                  value={userData.cgpa}
                  onChange={(e) => setUserData(prev => ({ ...prev, cgpa: e.target.value }))}
                  placeholder="9.0"
                  className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all text-[#0F172A]"
                />
              </div>
            </div>

            {/* Career Goal */}
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 ml-1">
                What is your primary career goal?
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[
                  { id: 'job', label: 'Land a new job', icon: Briefcase },
                  { id: 'promotion', label: 'Get a promotion', icon: Target },
                  { id: 'switch', label: 'Switch careers', icon: Globe },
                  { id: 'skill', label: 'Master a new skill', icon: Code },
                ].map((goal) => (
                  <button
                    key={goal.id}
                    onClick={() => setUserData(prev => ({ ...prev, careerGoal: goal.id }))}
                    className={`flex items-center gap-3 p-4 rounded-xl border transition-all text-left ${
                      userData.careerGoal === goal.id
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#2563EB]'
                        : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                    }`}
                  >
                    <goal.icon size={20} />
                    <span className="text-sm font-medium">{goal.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Domains */}
            <div>
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-4 ml-1">
                Which domains interest you?
              </label>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'dev', label: 'Software Dev', icon: Code },
                  { id: 'design', label: 'UI/UX Design', icon: Palette },
                  { id: 'data', label: 'Data Science', icon: BarChart },
                  { id: 'marketing', label: 'Digital Marketing', icon: Globe },
                  { id: 'management', label: 'Product Management', icon: Briefcase },
                ].map((domain) => (
                  <button
                    key={domain.id}
                    onClick={() => toggleDomain(domain.label)}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-all ${
                      userData.domains.includes(domain.label)
                        ? 'bg-[#F5F3FF] border-[#7C3AED] text-[#7C3AED]'
                        : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#475569] hover:border-[#94A3B8]'
                    }`}
                  >
                    <domain.icon size={16} />
                    {domain.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              disabled={!userData.name || !userData.department || !userData.cgpa || !userData.careerGoal || userData.domains.length === 0}
              onClick={handleOnboardingSubmit}
              className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-2 group"
            >
              Continue to Dashboard
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#F8FAFC] font-sans">
      {/* Logo Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 flex flex-col items-center"
      >
        <div className="w-20 h-20 bg-[#2563EB] rounded-2xl flex items-center justify-center shadow-sm mb-6">
          <GraduationCap size={48} className="text-white" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-[#0F172A] mb-2 tracking-tight text-center">
          Skill Trace
        </h1>
        <p className="text-[#475569] text-lg text-center">
          Your AI-powered student growth platform
        </p>
      </motion.div>

      {/* Main Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-md bg-white border border-[#E2E8F0] rounded-3xl p-8 shadow-sm"
      >
        {/* Tabs */}
        <div className="flex bg-[#F1F5F9] p-1 rounded-xl mb-8">
          <button
            onClick={() => setActiveTab('signin')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'signin'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setActiveTab('signup')}
            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'signup'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-[#475569] hover:text-[#0F172A]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Social Logins */}
        <div className="space-y-3 mb-8">
          <button 
            onClick={() => setCurrentStep('onboarding')}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] py-3 rounded-xl transition-colors group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.14-4.53z"
              />
            </svg>
            <span className="font-semibold text-sm text-[#0F172A]">Continue with Google</span>
          </button>
          <button 
            onClick={() => setCurrentStep('onboarding')}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-[#F8FAFC] border border-[#E2E8F0] py-3 rounded-xl transition-colors group"
          >
            <svg className="w-5 h-5" viewBox="0 0 23 23">
              <path fill="#00a4ef" d="M0 0h11v11H0z" />
              <path fill="#7fbb00" d="M12 0h11v11H12z" />
              <path fill="#ffb900" d="M0 12h11v11H0z" />
              <path fill="#f25022" d="M12 12h11v11H12z" />
            </svg>
            <span className="font-semibold text-sm text-[#0F172A]">Continue with Microsoft</span>
          </button>
        </div>

        {/* Divider */}
        <div className="relative mb-8">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[#E2E8F0]"></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-4 text-[#94A3B8] font-medium">or</span>
          </div>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleAuthSubmit}>
          {activeTab === 'signup' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                Full Name
              </label>
              <input
                required
                type="text"
                placeholder="John Doe"
                className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
              />
            </motion.div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
              Email
            </label>
            <input
              required
              type="email"
              placeholder="you@university.edu"
              className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
              Password
            </label>
            <input
              required
              type="password"
              placeholder="••••••••"
              className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
            />
          </div>

          {activeTab === 'signup' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
            >
              <label className="block text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2 ml-1">
                Confirm Password
              </label>
              <input
                required
                type="password"
                placeholder="••••••••"
                className="w-full bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2563EB]/50 transition-all placeholder:text-[#94A3B8] text-[#0F172A]"
              />
            </motion.div>
          )}

          <button 
            type="submit"
            className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold py-3.5 rounded-xl shadow-sm transition-all transform active:scale-[0.98] mt-2"
          >
            {activeTab === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {activeTab === 'signin' && (
          <div className="mt-6 text-center">
            <a href="#" className="text-xs text-[#94A3B8] hover:text-[#2563EB] transition-colors">
              Forgot your password?
            </a>
          </div>
        )}
      </motion.div>

      {/* Footer */}
      <motion.p 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="mt-8 text-xs text-[#94A3B8]"
      >
        © 2024 Skill Trace. All rights reserved.
      </motion.p>
    </div>
  );
}
