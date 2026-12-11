import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Editor from '@monaco-editor/react';
import { 
  Play, 
  Loader2, 
  ArrowLeft, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Terminal, 
  Code2, 
  Bot, 
  AlertTriangle, 
  Activity, 
  ShieldAlert, 
  ArrowRight,
  TrendingUp,
  Cpu,
  RotateCcw,
  FileCode,
  Bookmark,
  Save,
  Check,
  Compass,
  X
} from 'lucide-react';

const ProblemWorkspace = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [problem, setProblem] = useState(null);
  const [language, setLanguage] = useState('python'); // 'python' | 'javascript' | 'cpp' | 'java'
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [lastSubmission, setLastSubmission] = useState(null);
  const [remediation, setRemediation] = useState(null);
  const [complexityInfo, setComplexityInfo] = useState(null);
  const [qualityInfo, setQualityInfo] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [savedDrafts, setSavedDrafts] = useState({});
  const [savingCode, setSavingCode] = useState(false);
  const [saveStatus, setSaveStatus] = useState('idle'); // 'idle' | 'saved' | 'error'

  // Socratic Hint System State
  const [hintTier, setHintTier] = useState(0); // 0 = None, 1 = Concept, 2 = Edge case, 3 = Pseudocode
  const [hintContent, setHintContent] = useState('');
  const [hintLoading, setHintLoading] = useState(false);

  // Live Next-Step Micro-Coach State
  const [stepOpen, setStepOpen] = useState(false);
  const [stepLoading, setStepLoading] = useState(false);
  const [stepHistory, setStepHistory] = useState([]);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const startTime = useRef(Date.now());
  const saveTimerRef = useRef(null);
  const editorRef = useRef(null);

  // Clean starter code per language (NOT solving the problem)
  const getStarterComment = (lang) => {
    switch (lang) {
      case 'javascript':
        return '// Write your JavaScript solution below\n\n';
      case 'cpp':
        return '#include <iostream>\n#include <vector>\nusing namespace std;\n\n// Write your C++ solution below\n\n';
      case 'java':
        return '// Write your Java solution below\npublic class Solution {\n    \n}\n';
      default:
        return '# Write your Python solution below\n\n';
    }
  };

  useEffect(() => {
    const fetchProblem = async () => {
      try {
        const [res, bmRes, draftRes] = await Promise.all([
          axios.get(`/problems/${id}`),
          axios.get('/problems/bookmarks').catch(() => ({ data: { data: [] } })),
          axios.get(`/problems/${id}/draft`).catch(() => ({ data: { data: null } }))
        ]);
        const p = res.data.data;
        setProblem(p);
        const saved = (bmRes.data?.data || []).some((b) => b._id === id);
        setIsBookmarked(saved);

        const draftPayload = draftRes.data?.data;
        setSavedDrafts(draftPayload?.draftsByLang || {});
        if (draftPayload?.latest) {
          setLanguage(draftPayload.latest.language || 'python');
          setCode(draftPayload.latest.code);
        } else {
          setLanguage('python');
          setCode(getStarterComment('python'));
        }

        setSaveStatus('idle');
        setRemediation(null);
        setHintTier(0);
        setHintContent('');
        setStepOpen(false);
        setStepHistory([]);
        setActiveStepIdx(0);
        startTime.current = Date.now();
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchProblem();
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [id]);

  const handleToggleBookmark = async () => {
    try {
      const res = await axios.post(`/problems/${id}/bookmark`);
      setIsBookmarked(Boolean(res.data?.bookmarked));
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    }
  };

  // Handle language switch (restores saved draft for that language if present)
  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    if (Object.prototype.hasOwnProperty.call(savedDrafts, newLang)) {
      setCode(savedDrafts[newLang]);
    } else {
      setCode(getStarterComment(newLang));
    }
    setSaveStatus('idle');
  };

  // Save current code draft to user's MongoDB account
  const handleSaveCode = async () => {
    if (savingCode) return;
    setSavingCode(true);
    try {
      await axios.put(`/problems/${id}/draft`, { code, language });
      setSavedDrafts((prev) => ({ ...prev, [language]: code }));
      setSaveStatus('saved');
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => setSaveStatus('idle'), 2500);
    } catch (error) {
      console.error('Error saving code draft:', error);
      setSaveStatus('error');
    } finally {
      setSavingCode(false);
    }
  };

  // Optional: User can choose to insert a starter function signature if they want
  const handleInsertFunctionStub = () => {
    if (!problem) return;
    const title = problem.title || '';
    let stub = '';

    if (language === 'python') {
      if (title.includes('Two Sum')) stub = 'def two_sum(nums, target):\n    pass\n';
      else if (title.includes('Reverse String')) stub = 'def reverse_string(s):\n    pass\n';
      else if (title.includes('Fibonacci')) stub = 'def fib(n):\n    pass\n';
      else if (title.includes('Palindrome')) stub = 'def is_palindrome(s):\n    pass\n';
      else if (title.includes('Binary Search')) stub = 'def binary_search(nums, target):\n    pass\n';
      else stub = 'def solve(*args):\n    pass\n';
    } else if (language === 'javascript') {
      if (title.includes('Two Sum')) stub = 'function two_sum(nums, target) {\n    \n}\n';
      else if (title.includes('Reverse String')) stub = 'function reverse_string(s) {\n    \n}\n';
      else if (title.includes('Fibonacci')) stub = 'function fib(n) {\n    \n}\n';
      else if (title.includes('Palindrome')) stub = 'function is_palindrome(s) {\n    \n}\n';
      else if (title.includes('Binary Search')) stub = 'function binary_search(nums, target) {\n    \n}\n';
      else stub = 'function solve(...args) {\n    \n}\n';
    } else {
      stub = '// Implement solution function\n';
    }

    setCode((prev) => prev + '\n' + stub);
  };

  const handleClearCode = () => {
    setCode('');
    setStepHistory([]);
    setActiveStepIdx(0);
    setStepOpen(false);
  };

  const handleNextStep = async () => {
    if (stepLoading) return;
    setStepOpen(true);
    setStepLoading(true);
    try {
      const cursorLine = editorRef.current?.getPosition()?.lineNumber || code.split('\n').length;
      const res = await axios.post('/hints/next-step', {
        problem_id: id,
        code,
        language,
        cursor_line: cursorLine,
        previous_steps: stepHistory
      });
      const guidance = res.data?.data;
      if (guidance) {
        setStepHistory((prev) => {
          const next = [...prev, guidance];
          setActiveStepIdx(next.length - 1);
          return next;
        });
      }
    } catch (error) {
      setStepHistory((prev) => {
        const next = [
          ...prev,
          {
            stage: 'Step Guidance',
            observation: 'Unable to reach AI coach.',
            next_step: 'Focus on the next logical variable, loop, or boundary condition for your current line.',
            why: 'Breaking the solution into single-line milestones prevents getting stuck.'
          }
        ];
        setActiveStepIdx(next.length - 1);
        return next;
      });
    } finally {
      setStepLoading(false);
    }
  };

  const handleRunCode = async () => {
    setRunning(true);
    setOutput(`Compiling and executing in ${language} sandbox...\n`);
    try {
      const timeTaken = Math.round((Date.now() - startTime.current) / 1000);
      const res = await axios.post('/submissions', {
        problem_id: id,
        code,
        time_taken: timeTaken,
        language,
        hint_level_used: hintTier
      });

      const { submission, remediation: rem, empirical_complexity, quality } = res.data.data;
      setLastSubmission(submission);
      setRemediation(rem?.triggered ? rem : null);
      setComplexityInfo(empirical_complexity);
      setQualityInfo(quality);

      if (submission.success) {
        setOutput(
          `✅ ALL TEST CASES PASSED!\n\n` +
          `Language: ${language}\n` +
          `${submission.result}`
        );
      } else {
        setOutput(
          `❌ EVALUATION FAILED\n\n` +
          `${submission.result}\n\n` +
          `Hint: Check boundary conditions or request a Socratic hint below.`
        );
      }
    } catch (error) {
      setOutput(`⚠️ Execution error: ${error.response?.data?.error || error.message}`);
    } finally {
      setRunning(false);
    }
  };

  const handleRequestHint = async (requestedTier) => {
    setHintLoading(true);
    try {
      const res = await axios.post('/hints', {
        problem_id: id,
        code,
        execution_error: output,
        hint_level: requestedTier
      });

      setHintTier(requestedTier);
      setHintContent(res.data.data.hint);
    } catch (error) {
      setHintContent('Unable to generate hint at this time. Please check your network connection.');
    } finally {
      setHintLoading(false);
    }
  };

  if (loading) return <div className="fade-in" style={{ padding: '2rem', color: 'var(--brown-muted)' }}>Loading workspace...</div>;
  if (!problem) return <div className="fade-in" style={{ padding: '2rem' }}>Problem not found.</div>;

  return (
    <div className="fade-in" style={{ display: 'flex', height: 'calc(100vh - 120px)', margin: '-0.5rem -2.25rem -2.25rem -2.25rem', backgroundColor: '#FFFFFF', borderTop: '1px solid var(--border)' }}>
      
      {/* Left Pane - Problem Details, Scaffolded Remediation & Socratic Tutor */}
      <div style={{ width: '45%', padding: '1.75rem 2rem', overflowY: 'auto', borderRight: '1px solid var(--border)', backgroundColor: '#FAF7F2' }}>
        
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <button 
            onClick={() => navigate('/problems')} 
            style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--brown-muted)', fontSize: '0.84rem', fontWeight: 600 }}
          >
            <ArrowLeft size={16} /> Back to Challenges
          </button>

          <button
            onClick={handleToggleBookmark}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.35rem 0.85rem',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--border)',
              backgroundColor: isBookmarked ? 'var(--teal-soft)' : '#FFFFFF',
              color: isBookmarked ? 'var(--teal)' : 'var(--brown-muted)',
              fontSize: '0.78rem',
              fontWeight: 600
            }}
          >
            <Bookmark size={14} fill={isBookmarked ? 'var(--teal)' : 'none'} />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>
        </div>

        {/* Phase 4: Dynamic Scaffolded Remediation Alert */}
        {remediation && (
          <div style={{
            backgroundColor: '#FEF3C7',
            border: '1px solid #F59E0B',
            borderRadius: 'var(--radius-md)',
            padding: '1rem',
            marginBottom: '1.5rem',
            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.15)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#B45309', fontWeight: 700, fontSize: '0.9rem', marginBottom: '0.35rem' }}>
              <AlertTriangle size={18} /> Foundational Remediation Recommended
            </div>
            <p style={{ fontSize: '0.82rem', color: '#92400E', margin: '0 0 0.75rem 0', lineHeight: 1.45 }}>
              {remediation.reason}
            </p>
            <button
              className="btn-continue"
              style={{ backgroundColor: '#D97706', padding: '0.45rem 1rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
              onClick={() => navigate(`/problems/${remediation.remediation_problem._id}`)}
            >
              Solve Foundational Problem: {remediation.remediation_problem.title} <ArrowRight size={14} />
            </button>
          </div>
        )}

        <h1 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--brown-dark)', marginBottom: '0.75rem' }}>
          {problem.title}
        </h1>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '1.25rem' }}>
          <span 
            className="tag-pill" 
            style={{ 
              backgroundColor: problem.difficulty === 'easy' ? 'var(--teal-soft)' : (problem.difficulty === 'medium' ? 'var(--beige-soft)' : '#FEE2E2'),
              color: problem.difficulty === 'easy' ? 'var(--teal)' : (problem.difficulty === 'medium' ? 'var(--beige-text)' : '#DC2626'),
              textTransform: 'uppercase',
              fontWeight: 700
            }}
          >
            {problem.difficulty}
          </span>
          {problem.concept_tags?.map(tag => (
            <span key={tag} className="tag-pill tag-teal">
              {tag}
            </span>
          ))}
          {problem.complexity_expected && (
            <span className="tag-pill tag-beige">
              Target: {problem.complexity_expected}
            </span>
          )}
        </div>
        
        <div style={{ fontSize: '0.9rem', lineHeight: '1.65', color: 'var(--brown-body)', marginBottom: '1.75rem' }}>
          {problem.description}
        </div>

        {/* Phase 5: Socratic Mentorship Hints Panel */}
        <div className="card" style={{ padding: '1.25rem', backgroundColor: '#FFFFFF', marginBottom: '1.75rem', border: '1px solid var(--teal-border)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, fontSize: '0.9rem', color: 'var(--teal)' }}>
              <Bot size={18} /> Socratic AI Mentorship
            </div>
            <span style={{ fontSize: '0.72rem', color: 'var(--brown-muted)', fontWeight: 600 }}>Zero Code Leaks</span>
          </div>

          <p style={{ fontSize: '0.8rem', color: 'var(--brown-muted)', marginBottom: '0.85rem' }}>
            Unlock scaffolding guidance without spoiling the solution:
          </p>

          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: hintContent ? '1rem' : '0' }}>
            <button
              onClick={() => handleRequestHint(1)}
              disabled={hintLoading}
              style={{
                flex: 1,
                padding: '0.4rem 0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)',
                backgroundColor: hintTier === 1 ? 'var(--teal)' : '#FAF7F2',
                color: hintTier === 1 ? '#FFFFFF' : 'var(--brown-dark)'
              }}
            >
              1. Concept Nudge
            </button>
            <button
              onClick={() => handleRequestHint(2)}
              disabled={hintLoading}
              style={{
                flex: 1,
                padding: '0.4rem 0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)',
                backgroundColor: hintTier === 2 ? 'var(--teal)' : '#FAF7F2',
                color: hintTier === 2 ? '#FFFFFF' : 'var(--brown-dark)'
              }}
            >
              2. Edge Cases
            </button>
            <button
              onClick={() => handleRequestHint(3)}
              disabled={hintLoading}
              style={{
                flex: 1,
                padding: '0.4rem 0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)',
                backgroundColor: hintTier === 3 ? 'var(--teal)' : '#FAF7F2',
                color: hintTier === 3 ? '#FFFFFF' : 'var(--brown-dark)'
              }}
            >
              3. Pseudocode
            </button>
          </div>

          {hintLoading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--teal)', marginTop: '0.75rem' }}>
              <Loader2 size={16} className="animate-spin" /> Consulting AI Tutor...
            </div>
          )}

          {hintContent && !hintLoading && (
            <div style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--teal-soft)',
              borderRadius: '8px',
              fontSize: '0.82rem',
              lineHeight: 1.5,
              color: 'var(--brown-dark)',
              whiteSpace: 'pre-line',
              borderLeft: '3px solid var(--teal)'
            }}>
              {hintContent}
            </div>
          )}
        </div>

        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--brown-dark)', marginBottom: '0.85rem' }}>
          Public Test Cases
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {problem.test_cases?.map((tc, index) => (
            <div key={index} className="card" style={{ padding: '1rem 1.25rem', backgroundColor: '#FFFFFF' }}>
              <div style={{ marginBottom: '0.4rem', fontSize: '0.82rem' }}>
                <strong style={{ color: 'var(--brown-dark)' }}>Input:</strong>{' '}
                <code style={{ color: 'var(--teal)', backgroundColor: 'var(--teal-soft)', padding: '0.15rem 0.45rem', borderRadius: '4px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem' }}>
                  {tc.input}
                </code>
              </div>
              <div style={{ fontSize: '0.82rem' }}>
                <strong style={{ color: 'var(--brown-dark)' }}>Expected Output:</strong>{' '}
                <code style={{ color: 'var(--teal)', backgroundColor: '#FFFFFF', border: '1px solid var(--teal-border)', padding: '0.15rem 0.45rem', borderRadius: '4px', fontFamily: "'JetBrains Mono', monospace", fontSize: '0.8rem', fontWeight: 600 }}>
                  {tc.expected_output}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Pane - Monaco Editor & Terminal Output */}
      <div style={{ width: '55%', display: 'flex', flexDirection: 'column', backgroundColor: '#FFFFFF' }}>
        
        {/* Editor Toolbar with Language Selector & Action Controls */}
        <div style={{
          padding: '0.65rem 1.25rem',
          backgroundColor: '#FFFFFF',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem'
        }}>
          {/* Language Selector Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: 'var(--teal)' }}></span>
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                style={{
                  padding: '0.35rem 0.75rem',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: 'var(--brown-dark)',
                  backgroundColor: '#FAF7F2',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-pill)',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="python">Python 3.10</option>
                <option value="javascript">JavaScript (Node.js)</option>
                <option value="cpp">C++ (GCC)</option>
                <option value="java">Java 17</option>
              </select>
            </div>

            {complexityInfo && (
              <span className="tag-pill tag-beige" style={{ fontSize: '0.72rem', padding: '0.2rem 0.6rem' }}>
                <Cpu size={12} style={{ marginRight: '0.25rem' }} /> Empirical: {complexityInfo}
              </span>
            )}
          </div>

          {/* Quick Actions (Save Code, Insert Stub, Clear, Run) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={handleSaveCode}
              disabled={savingCode}
              title="Save code draft to your account"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.78rem',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                border: `1px solid ${saveStatus === 'saved' ? 'var(--teal-border)' : 'var(--border)'}`,
                backgroundColor: saveStatus === 'saved' ? 'var(--teal-soft)' : '#FAF7F2',
                color: saveStatus === 'saved' ? 'var(--teal)' : (saveStatus === 'error' ? '#DC2626' : 'var(--brown-dark)'),
                cursor: 'pointer'
              }}
            >
              {savingCode ? <Loader2 size={13} className="animate-spin" /> : (saveStatus === 'saved' ? <Check size={13} /> : <Save size={13} />)}
              <span>{savingCode ? 'Saving...' : (saveStatus === 'saved' ? 'Saved' : (saveStatus === 'error' ? 'Failed' : 'Save Code'))}</span>
            </button>

            <button
              onClick={handleInsertFunctionStub}
              title="Insert starter function signature"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.78rem',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)',
                backgroundColor: '#FAF7F2',
                color: 'var(--brown-dark)',
                cursor: 'pointer'
              }}
            >
              <FileCode size={13} /> Stub
            </button>

            <button
              onClick={handleClearCode}
              title="Clear editor"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.78rem',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)',
                backgroundColor: '#FAF7F2',
                color: 'var(--brown-muted)',
                cursor: 'pointer'
              }}
            >
              <RotateCcw size={13} /> Clear
            </button>

            <button
              onClick={handleNextStep}
              disabled={stepLoading}
              title="Get immediate guidance for your very next line of code"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                fontSize: '0.78rem',
                fontWeight: 600,
                padding: '0.35rem 0.78rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--teal-border)',
                backgroundColor: stepOpen ? 'var(--teal)' : 'var(--teal-soft)',
                color: stepOpen ? '#FFFFFF' : 'var(--teal)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              {stepLoading ? <Loader2 size={13} className="animate-spin" /> : <Compass size={13} />}
              <span>{stepLoading ? 'Analyzing...' : 'Next Step'}</span>
            </button>

            <button 
              className="btn-teal"
              onClick={handleRunCode}
              disabled={running}
              style={{ padding: '0.4rem 1.15rem', fontSize: '0.84rem' }}
            >
              {running ? <Loader2 size={15} className="animate-spin" /> : <Play size={14} fill="#FFFFFF" />}
              <span>{running ? 'Evaluating...' : 'Run Code'}</span>
            </button>
          </div>
        </div>

        {/* Monaco Editor */}
        <div style={{ flex: 1, overflow: 'hidden', minHeight: '180px' }}>
          <Editor
            height="100%"
            language={language === 'cpp' ? 'cpp' : (language === 'java' ? 'java' : (language === 'javascript' ? 'javascript' : 'python'))}
            theme="vs-light"
            value={code}
            onMount={(editor) => {
              editorRef.current = editor;
            }}
            onChange={(value) => {
              setCode(value || '');
              if (saveStatus !== 'idle') setSaveStatus('idle');
            }}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              padding: { top: 16 },
              lineHeight: 24,
              fontFamily: "'JetBrains Mono', monospace",
              scrollBeyondLastLine: false,
              automaticLayout: true
            }}
          />
        </div>

        {/* Adaptive Next-Step Micro-Coach Drawer */}
        {stepOpen && (
          <div
            className="fade-in"
            style={{
              backgroundColor: '#FFFFFF',
              borderTop: '1px solid var(--teal-border)',
              padding: '0.75rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.45rem',
              boxShadow: '0 -4px 16px rgba(23, 140, 142, 0.08)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.3rem',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--teal)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em'
                }}>
                  <Compass size={14} /> Next-Step Coach
                </span>
                {stepHistory[activeStepIdx]?.stage && (
                  <span className="tag-pill tag-teal" style={{ fontSize: '0.68rem', padding: '0.15rem 0.55rem' }}>
                    {stepHistory[activeStepIdx].stage}
                  </span>
                )}
                {stepHistory.length > 0 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginLeft: '0.2rem' }}>
                    {stepHistory.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveStepIdx(idx)}
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          fontSize: '0.68rem',
                          fontWeight: 700,
                          backgroundColor: activeStepIdx === idx ? 'var(--teal)' : '#FAF7F2',
                          color: activeStepIdx === idx ? '#FFFFFF' : 'var(--brown-muted)',
                          border: '1px solid var(--border)'
                        }}
                        title={`Step ${idx + 1}`}
                      >
                        {idx + 1}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <button
                  onClick={handleNextStep}
                  disabled={stepLoading}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.25rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    padding: '0.22rem 0.65rem',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: 'var(--teal-soft)',
                    color: 'var(--teal)',
                    border: '1px solid var(--teal-border)'
                  }}
                >
                  {stepLoading ? 'Thinking...' : 'Another Step'} <ArrowRight size={12} />
                </button>
                <button
                  onClick={() => setStepOpen(false)}
                  title="Close Next-Step Coach"
                  style={{ color: 'var(--brown-muted)', display: 'flex', alignItems: 'center' }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {stepLoading && stepHistory.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: 'var(--teal)', padding: '0.25rem 0' }}>
                <Loader2 size={14} className="animate-spin" /> Reading your code and determining the immediate next line...
              </div>
            ) : (
              stepHistory[activeStepIdx] && (
                <div style={{
                  backgroundColor: '#FAF7F2',
                  borderLeft: '3px solid var(--teal)',
                  borderRadius: '6px',
                  padding: '0.55rem 0.85rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.22rem'
                }}>
                  {stepHistory[activeStepIdx].observation && (
                    <div style={{ fontSize: '0.74rem', color: 'var(--brown-muted)' }}>
                      {stepHistory[activeStepIdx].observation}
                    </div>
                  )}
                  <div style={{ fontSize: '0.83rem', fontWeight: 600, color: 'var(--brown-dark)', lineHeight: 1.45 }}>
                    {stepHistory[activeStepIdx].next_step}
                  </div>
                  {stepHistory[activeStepIdx].why && (
                    <div style={{ fontSize: '0.73rem', color: 'var(--teal)', fontWeight: 500 }}>
                      Why: {stepHistory[activeStepIdx].why}
                    </div>
                  )}
                </div>
              )
            )}
          </div>
        )}

        {/* Execution Output Console */}
        <div style={{ height: stepOpen ? '27%' : '36%', backgroundColor: '#FAF7F2', borderTop: '1px solid var(--border)', display: 'flex', flexDirection: 'column', transition: 'height 0.2s ease' }}>
          <div style={{
            padding: '0.5rem 1.25rem',
            borderBottom: '1px solid var(--border)',
            fontSize: '0.72rem',
            fontWeight: 700,
            color: 'var(--brown-muted)',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: '#FFFFFF'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Terminal size={14} /> Evaluation Console
            </div>
            {qualityInfo && (
              <div style={{ fontSize: '0.72rem', color: 'var(--teal)', fontWeight: 700 }}>
                Code Quality: {qualityInfo.quality_score}/10
              </div>
            )}
          </div>

          <div style={{
            padding: '1rem 1.25rem',
            flex: 1,
            overflowY: 'auto',
            fontFamily: "'JetBrains Mono', monospace",
            color: 'var(--brown-dark)',
            whiteSpace: 'pre-wrap',
            fontSize: '0.84rem',
            lineHeight: 1.5
          }}>
            {output || 'Write your algorithm and click "Run Code" to evaluate against the test suite...'}
          </div>
        </div>

      </div>

    </div>
  );
};

export default ProblemWorkspace;
