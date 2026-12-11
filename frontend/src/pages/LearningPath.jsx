import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import {
  Check,
  BookOpen,
  Code2,
  BarChart3,
  Trophy,
  Lock,
  Play,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Target,
  ArrowRight,
  Sparkles,
  Flame,
  Compass,
  Layers
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../store/AuthContext';

const TRACK_OPTIONS = [
  { id: 'beginner', label: 'Beginner', icon: <Compass size={14} /> },
  { id: 'intermediate', label: 'Intermediate', icon: <Layers size={14} /> },
  { id: 'advanced', label: 'Pro / Advanced', icon: <Flame size={14} /> }
];

const TRACK_THEMES = {
  beginner: {
    gradient: 'linear-gradient(135deg, rgba(23, 140, 142, 0.11) 0%, rgba(255, 255, 255, 0.96) 65%)',
    badgeBg: 'var(--teal-soft)',
    badgeColor: 'var(--teal)',
    accent: 'var(--teal)'
  },
  intermediate: {
    gradient: 'linear-gradient(135deg, rgba(217, 119, 6, 0.11) 0%, rgba(255, 255, 255, 0.96) 65%)',
    badgeBg: 'var(--beige-soft)',
    badgeColor: 'var(--beige-text)',
    accent: '#D97706'
  },
  advanced: {
    gradient: 'linear-gradient(135deg, rgba(220, 38, 38, 0.10) 0%, rgba(255, 255, 255, 0.96) 65%)',
    badgeBg: '#FEE2E2',
    badgeColor: '#DC2626',
    accent: '#DC2626'
  }
};

const LearningPath = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [learningData, setLearningData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [switchingTrack, setSwitchingTrack] = useState(false);
  const [expandedModuleId, setExpandedModuleId] = useState(null);
  const [animateBars, setAnimateBars] = useState(false);
  const [animKey, setAnimKey] = useState(0);

  const fetchLearningPath = async () => {
    setAnimateBars(false);
    try {
      const lpRes = await axios.get('/adaptive/learning-path');
      const payload = lpRes.data.data;
      setLearningData(payload);

      // Auto-expand the first active unlocked module for instant clarity
      const firstActive = (payload?.modules || []).find((m) => m.status === 'in_progress');
      setExpandedModuleId(firstActive ? firstActive.id : null);
      setAnimKey((k) => k + 1);
      setTimeout(() => setAnimateBars(true), 90);
    } catch (error) {
      console.error('Error fetching learning path:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLearningPath();
  }, []);

  const handleSwitchTrack = async (newLevel) => {
    if (switchingTrack || newLevel === learningData?.skillLevel) return;
    setSwitchingTrack(true);
    try {
      await axios.put('/auth/skill-level', { skill_level: newLevel });
      if (user) user.skill_level = newLevel;
      await fetchLearningPath();
    } catch (error) {
      console.error('Error updating learning track:', error);
    } finally {
      setSwitchingTrack(false);
    }
  };

  const getModuleIcon = (iconName) => {
    switch (iconName) {
      case 'check': return <Check size={20} strokeWidth={2.6} />;
      case 'book': return <BookOpen size={20} strokeWidth={2.2} />;
      case 'code': return <Code2 size={20} strokeWidth={2.2} />;
      case 'chart': return <BarChart3 size={20} strokeWidth={2.2} />;
      case 'trophy': return <Trophy size={20} strokeWidth={2.2} />;
      default: return <BookOpen size={20} strokeWidth={2.2} />;
    }
  };

  const scrollToModule = (modId) => {
    setExpandedModuleId(modId);
    const el = document.getElementById(`lp-module-${modId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  if (loading) {
    return (
      <div className="fade-in" style={{ padding: '2.5rem 1rem', color: 'var(--brown-muted)' }}>
        Personalizing your adaptive DAG learning curriculum...
      </div>
    );
  }

  const modules = learningData?.modules || [];
  const skillLevel = learningData?.skillLevel || user?.skill_level || 'beginner';
  const trackMeta = learningData?.trackMeta || {
    label: 'Beginner Foundations',
    badge: 'BEGINNER TRACK',
    tagline: 'Guided step-by-step mastery tailored to your selected experience level.',
    difficultyFocus: 'Easy → Medium'
  };
  const theme = TRACK_THEMES[skillLevel] || TRACK_THEMES.beginner;

  const overallProgress = learningData?.overallProgress || 0;
  const trackSolved = learningData?.trackSolved ?? learningData?.totalSolved ?? 0;
  const trackTotal = learningData?.trackTotal ?? learningData?.totalAvailable ?? 0;
  const totalSolved = learningData?.totalSolved || 0;
  const totalAvailable = learningData?.totalAvailable || 37;

  // Next unsolved challenge across unlocked active modules
  const activeNextProblem = modules.find((m) => m.status === 'in_progress' && m.nextProblem && !m.nextProblem.solved)?.nextProblem
    || modules.find((m) => m.status === 'in_progress' && m.nextProblem)?.nextProblem
    || null;

  const nextLevel = skillLevel === 'beginner' ? 'intermediate' : (skillLevel === 'intermediate' ? 'advanced' : null);
  const showLevelUpPrompt = Boolean(nextLevel && overallProgress >= 60);

  return (
    <div key={animKey} className="fade-in">
      {/* Top Header & Dynamic DAG Progression Roadmap */}
      <div className="learning-path-header lp-banner-anim">
        <div>
          <h1 className="learning-title">
            <span className="text-brown">Your </span>
            <span className="text-teal">Learning Path</span>
          </h1>
          <p className="learning-subtitle">
            Adaptive curriculum calibrated to your experience level, governed by prerequisite DAGs & BKT mastery.
          </p>
        </div>

        {/* Animated Interactive DAG Roadmap Nodes */}
        <div className="roadmap-container">
          <svg className="roadmap-svg-line" width="280" height="40" viewBox="0 0 280 40" fill="none">
            <path
              className="lp-svg-draw"
              d="M 15 20 Q 55 5, 80 20 T 145 20 T 210 20 T 265 20"
              stroke="#C9BCB0"
              strokeWidth="2"
              strokeDasharray="5 4"
            />
          </svg>

          <div className="roadmap-nodes">
            {modules.map((m, idx) => {
              const nodeClass = m.status === 'completed' ? 'teal' : (m.status === 'in_progress' ? 'beige' : 'mint');
              const activeCls = m.status === 'in_progress' ? 'lp-node-active' : 'lp-node-anim';
              return (
                <div
                  key={m.id || idx}
                  className={`roadmap-node ${nodeClass} ${activeCls}`}
                  style={{ animationDelay: `${idx * 100}ms` }}
                  title={`${m.title} (${m.progressPercent}%)`}
                  onClick={() => scrollToModule(m.id)}
                >
                  {m.status === 'completed' ? <Check size={16} strokeWidth={2.5} /> : (m.status === 'locked' ? <Lock size={15} /> : getModuleIcon(m.icon))}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personalized Track Calibration Hero Banner */}
      <div
        className="card lp-banner-anim"
        style={{
          marginBottom: '1.35rem',
          padding: '1.25rem 1.5rem',
          background: theme.gradient,
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          animationDelay: '60ms'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div style={{ flex: 1, minWidth: '260px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
              <span
                className="badge-new"
                style={{ backgroundColor: theme.badgeBg, color: theme.badgeColor, fontWeight: 700 }}
              >
                {trackMeta.badge}
              </span>
              <span className="tag-pill tag-gray" style={{ fontSize: '0.72rem' }}>
                Focus: {trackMeta.difficultyFocus}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--teal)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Sparkles size={13} /> Personalized for {user?.name || 'Learner'}
              </span>
            </div>
            <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
              {trackMeta.label} Track
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--brown-muted)', margin: '0.2rem 0 0 0' }}>
              {trackMeta.tagline}
            </p>
          </div>

          {/* Live Track Switcher + Resume Next CTA */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.55rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--brown-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Adaptive Level Track
              </span>
              <div style={{
                display: 'flex',
                gap: '0.3rem',
                backgroundColor: '#FFFFFF',
                padding: '0.3rem',
                borderRadius: 'var(--radius-pill)',
                border: '1px solid var(--border)'
              }}>
                {TRACK_OPTIONS.map((opt) => {
                  const active = skillLevel === opt.id;
                  return (
                    <button
                      key={opt.id}
                      disabled={switchingTrack}
                      onClick={() => handleSwitchTrack(opt.id)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.35rem',
                        padding: '0.35rem 0.78rem',
                        borderRadius: 'var(--radius-pill)',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        backgroundColor: active ? theme.accent : 'transparent',
                        color: active ? '#FFFFFF' : 'var(--brown-muted)',
                        transition: 'all 0.2s ease',
                        opacity: switchingTrack ? 0.6 : 1
                      }}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {showLevelUpPrompt && (
                <button
                  onClick={() => handleSwitchTrack(nextLevel)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.35rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    backgroundColor: '#DCFCE7',
                    color: '#15803D',
                    border: '1px solid #BBF7D0',
                    fontSize: '0.74rem',
                    fontWeight: 700
                  }}
                >
                  <Sparkles size={13} /> Ready for {nextLevel === 'intermediate' ? 'Intermediate' : 'Pro'}? Upgrade <ArrowRight size={12} />
                </button>
              )}

              {activeNextProblem && (
                <button
                  className="btn-continue"
                  style={{ padding: '0.4rem 0.95rem', fontSize: '0.78rem' }}
                  onClick={() => navigate(`/problems/${activeNextProblem._id}`)}
                >
                  <Play size={12} fill="#FFFFFF" strokeWidth={0} />
                  <span>Resume: {activeNextProblem.title}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Live Topic Progress Telemetry Strip (Real Solved Counts from DB) */}
        {(learningData?.topicProgress || []).length > 0 && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            flexWrap: 'wrap',
            paddingTop: '0.75rem',
            borderTop: '1px solid rgba(226, 217, 208, 0.7)'
          }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--brown-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginRight: '0.25rem' }}>
              Live Topic Progress:
            </span>
            {learningData.topicProgress.map((t) => {
              const hasProgress = t.solved > 0;
              return (
                <span
                  key={t.topic}
                  className="tag-pill"
                  style={{
                    fontSize: '0.7rem',
                    backgroundColor: hasProgress ? '#DCFCE7' : '#FFFFFF',
                    color: hasProgress ? '#15803D' : 'var(--brown-muted)',
                    border: `1px solid ${hasProgress ? '#BBF7D0' : 'var(--border)'}`
                  }}
                >
                  {t.topic}: <strong style={{ marginLeft: '0.25rem' }}>{t.solved}/{t.total}</strong>
                  <span style={{ marginLeft: '0.25rem', opacity: 0.85 }}>({t.percent}%)</span>
                </span>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Learning Module Cards (Staggered Entrance + Expandable Challenge List) */}
      <div className="learning-modules-list">
        {modules.map((mod, idx) => {
          const isCompleted = mod.status === 'completed';
          const isLocked = mod.status === 'locked';
          const isInProgress = mod.status === 'in_progress';
          const isExpanded = expandedModuleId === mod.id;

          return (
            <div
              key={mod.id}
              id={`lp-module-${mod.id}`}
              className={`module-card lp-module-anim ${isLocked ? 'locked' : ''}`}
              style={{
                animationDelay: `${120 + idx * 85}ms`,
                flexDirection: 'column',
                gap: 0,
                cursor: 'pointer'
              }}
              onClick={() => setExpandedModuleId(isExpanded ? null : mod.id)}
            >
              <div style={{ display: 'flex', alignItems: 'stretch', gap: '1.5rem', width: '100%' }}>
                <div
                  className="module-chevron-icon"
                  title={isExpanded ? 'Collapse challenges' : 'View module challenges'}
                >
                  {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>

                <div className="module-left-indicator">
                  <div className={`module-icon-circle ${mod.status}`}>
                    {isCompleted ? <Check size={22} strokeWidth={2.6} /> : (isLocked ? <Lock size={18} strokeWidth={2.2} /> : getModuleIcon(mod.icon))}
                  </div>
                  <div className={`module-vertical-line ${mod.status}`}></div>
                </div>

                <div className="module-center-content">
                  <div>
                    <div className="module-title-row">
                      <h3 className="module-title">{mod.title}</h3>
                    </div>
                    <p className="module-desc">{mod.description}</p>

                    <div className="module-tags-row">
                      {mod.difficulties?.map((d) => (
                        <span
                          key={d}
                          className="tag-pill"
                          style={{
                            backgroundColor: d === 'easy' ? 'var(--teal-soft)' : (d === 'medium' ? 'var(--beige-soft)' : '#FEE2E2'),
                            color: d === 'easy' ? 'var(--teal)' : (d === 'medium' ? 'var(--beige-text)' : '#DC2626'),
                            textTransform: 'uppercase',
                            fontWeight: 700,
                            fontSize: '0.68rem'
                          }}
                        >
                          {d}
                        </span>
                      ))}
                      {mod.tags?.map((t) => (
                        <span key={t} className={`tag-pill ${isCompleted ? 'tag-teal' : 'tag-beige'}`}>
                          {t}
                        </span>
                      ))}
                      {(mod.prerequisiteDetails || []).map((pr) => (
                        <span
                          key={pr.tag}
                          className="tag-pill"
                          style={{
                            backgroundColor: pr.met ? '#DCFCE7' : '#FEE2E2',
                            color: pr.met ? '#15803D' : '#DC2626',
                            fontSize: '0.7rem'
                          }}
                        >
                          {pr.met ? '✓ ' : 'Requires: '}
                          {pr.tag} ({pr.currentMastery}%/{pr.requiredMastery}%)
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="module-challenges-count">
                    {mod.solvedChallenges} / {mod.totalChallenges} CHALLENGES SOLVED • CLICK TO {isExpanded ? 'HIDE' : 'VIEW'}
                  </div>
                </div>

                <div className="module-right-status" onClick={(e) => e.stopPropagation()}>
                  <div className="progress-header">
                    <span className="progress-pct-text">{mod.progressPercent}%</span>
                    <div className="progress-bar-track">
                      <div
                        className="progress-bar-fill"
                        style={{
                          width: animateBars ? `${mod.progressPercent}%` : '0%',
                          transition: 'width 0.8s cubic-bezier(0.16, 1, 0.3, 1)'
                        }}
                      ></div>
                    </div>
                  </div>

                  {isCompleted && (
                    <div className="status-completed-label">
                      <CheckCircle2 size={16} strokeWidth={2.4} />
                      <span>Mastered</span>
                    </div>
                  )}

                  {isInProgress && (
                    <button
                      className="btn-continue"
                      onClick={() => navigate(mod.nextProblem ? `/problems/${mod.nextProblem._id}` : '/problems')}
                    >
                      <Play size={13} fill="#FFFFFF" strokeWidth={0} />
                      <span>Practice</span>
                    </button>
                  )}

                  {isLocked && (
                    <div className="locked-status-box">
                      <Lock size={18} strokeWidth={2} color="var(--brown-muted)" />
                      <div className="locked-title">Locked</div>
                      <div className="locked-subtitle">Master prerequisites to unlock</div>
                    </div>
                  )}
                </div>
              </div>

              {/* Expandable Module Challenges Drawer */}
              {isExpanded && mod.problems && mod.problems.length > 0 && (
                <div
                  className="lp-drawer-anim"
                  onClick={(e) => e.stopPropagation()}
                  style={{
                    marginTop: '1.1rem',
                    marginLeft: '4rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem'
                  }}
                >
                  {mod.problems.map((prob) => (
                    <div
                      key={prob._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '0.6rem 0.9rem',
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: prob.solved ? '#F0FDF4' : '#FAF7F2',
                        border: `1px solid ${prob.solved ? '#BBF7D0' : 'var(--border)'}`,
                        gap: '0.75rem'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                        {prob.solved ? (
                          <CheckCircle2 size={16} color="#15803D" />
                        ) : (
                          <Code2 size={16} color="var(--teal)" />
                        )}
                        <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--brown-dark)' }}>
                          {prob.title}
                        </span>
                        <span
                          className="tag-pill"
                          style={{
                            backgroundColor: prob.difficulty === 'easy' ? 'var(--teal-soft)' : (prob.difficulty === 'medium' ? 'var(--beige-soft)' : '#FEE2E2'),
                            color: prob.difficulty === 'easy' ? 'var(--teal)' : (prob.difficulty === 'medium' ? 'var(--beige-text)' : '#DC2626'),
                            textTransform: 'uppercase',
                            fontSize: '0.65rem',
                            fontWeight: 700
                          }}
                        >
                          {prob.difficulty}
                        </span>
                        {prob.complexity_expected && (
                          <span style={{ fontSize: '0.72rem', color: 'var(--brown-muted)' }}>
                            Target: {prob.complexity_expected}
                          </span>
                        )}
                      </div>

                      <button
                        disabled={isLocked}
                        onClick={() => navigate(`/problems/${prob._id}`)}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                          padding: '0.3rem 0.75rem',
                          borderRadius: 'var(--radius-pill)',
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          backgroundColor: isLocked ? '#E5E7EB' : (prob.solved ? '#FFFFFF' : 'var(--teal)'),
                          color: isLocked ? '#9CA3AF' : (prob.solved ? 'var(--brown-dark)' : '#FFFFFF'),
                          border: prob.solved ? '1px solid var(--border)' : 'none',
                          cursor: isLocked ? 'not-allowed' : 'pointer'
                        }}
                      >
                        {isLocked ? 'Locked' : (prob.solved ? 'Review' : 'Solve')}
                        {!isLocked && <ArrowRight size={12} />}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Progress Dashboard */}
      <div className="bottom-dashboard-panel lp-banner-anim" style={{ animationDelay: '480ms' }}>
        {/* Overall Track Progress */}
        <div className="stat-item">
          <div className="stat-label-row">Track Completion</div>
          <div className="stat-value">{overallProgress}%</div>
          <div className="mini-progress-bar">
            <div
              className="mini-progress-fill"
              style={{
                width: animateBars ? `${overallProgress}%` : '0%',
                transition: 'width 0.9s cubic-bezier(0.16, 1, 0.3, 1)'
              }}
            ></div>
          </div>
        </div>

        {/* Track Challenges Solved */}
        <div className="stat-item">
          <div className="stat-label-row">
            <Check size={14} color="var(--teal)" strokeWidth={2.5} />
            <span>Track Challenges Solved</span>
          </div>
          <div className="stat-value">
            {trackSolved} <span className="stat-value-sub">/ {trackTotal}</span>
          </div>
        </div>

        {/* Platform Solved */}
        <div className="stat-item">
          <div className="stat-label-row">
            <Target size={14} color="var(--teal)" strokeWidth={2.2} />
            <span>Platform Solved</span>
          </div>
          <div className="stat-value">
            {totalSolved} <span className="stat-value-sub">/ {totalAvailable}</span>
          </div>
        </div>

        {/* Active Track Card */}
        <div className="motivational-card">
          <div className="motivational-icon-circle">
            <Target size={18} strokeWidth={2.3} />
          </div>
          <div>
            <div className="motivational-title">{trackMeta.label} Active 🚀</div>
            <div className="motivational-desc">BKT + Elo adapt unlocks as your mastery grows.</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPath;
