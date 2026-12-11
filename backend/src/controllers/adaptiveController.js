/**
 * adaptiveController.js
 * ──────────────────────
 * Phase 6: Real MongoDB Aggregation & Dynamic Prerequisite Learning Path
 *
 * All dashboard metrics, radar charts, weekly frequency, streaks, and
 * learning path milestones are computed live from database records.
 */

const mongoose = require('mongoose');
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const User = require('../models/User');
const { getZPDDifficulty } = require('../services/eloService');
const { masteryScore, isMastered } = require('../services/bktService');

// @desc    Get aggregated dashboard stats & analytics
// @route   GET /api/adaptive/dashboard
// @access  Private
exports.getDashboardStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.id);
    const user = await User.findById(req.user.id);

    // 1. All user submissions
    const submissions = await Submission.find({ user_id: req.user.id });
    const totalSubmissions = submissions.length;
    const successfulSubmissions = submissions.filter((s) => s.success).length;

    // Solved distinct problems
    const solvedProblemIds = [
      ...new Set(submissions.filter((s) => s.success).map((s) => s.problem_id.toString()))
    ];
    const problemsSolvedCount = solvedProblemIds.length;

    const accuracy = totalSubmissions === 0
      ? 0
      : Math.round((successfulSubmissions / totalSubmissions) * 100);

    // Total problems available
    const totalProblemsInPlatform = await Problem.countDocuments();

    // 2. Real Daily Streak Calculation
    const sortedDates = [...(user.streak_dates || [])].sort((a, b) => new Date(b) - new Date(a));
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    let streak = 0;
    for (let i = 0; i < sortedDates.length; i++) {
      const d = new Date(sortedDates[i]);
      d.setHours(0, 0, 0, 0);
      const diffDays = Math.round((todayStart - d) / (1000 * 60 * 60 * 24));
      if (diffDays === i) {
        streak++;
      } else {
        break;
      }
    }

    // 3. Weekly activity (last 7 days grouped by day name)
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const past7Days = [];
    for (let i = 6; i >= 0; i--) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      day.setHours(0, 0, 0, 0);
      past7Days.push(day);
    }

    const weeklyActivity = past7Days.map((dateObj) => {
      const nextDate = new Date(dateObj);
      nextDate.setDate(nextDate.getDate() + 1);

      const daySubs = submissions.filter((s) => {
        const subDate = new Date(s.createdAt);
        return subDate >= dateObj && subDate < nextDate;
      });

      return {
        name: dayNames[dateObj.getDay()],
        attempted: daySubs.length,
        solved: daySubs.filter((s) => s.success).length
      };
    });

    // 4. Topic Mastery Radar Data (Derived from user.skill_ratings BKT and Elo)
    const defaultTopics = ['arrays', 'strings', 'two pointers', 'hash map', 'dynamic programming', 'binary search'];
    const radarData = defaultTopics.map((topic) => {
      const bkt = user.skill_ratings?.get(`bkt_${topic}`) || 0.30;
      const elo = user.skill_ratings?.get(topic) || 1200;
      return {
        subject: topic.charAt(0).toUpperCase() + topic.slice(1),
        A: Math.round(bkt * 100),
        elo
      };
    });

    // 5. Difficulty distribution of solved problems
    const solvedProblems = await Problem.find({ _id: { $in: solvedProblemIds } });
    const diffBreakdown = [
      { name: 'Easy', value: solvedProblems.filter((p) => p.difficulty === 'easy').length, color: '#178C8E' },
      { name: 'Medium', value: solvedProblems.filter((p) => p.difficulty === 'medium').length, color: '#D97706' },
      { name: 'Hard', value: solvedProblems.filter((p) => p.difficulty === 'hard').length, color: '#DC2626' }
    ];

    // 6. Weak topics (BKT < 0.65)
    const weakTopics = [];
    if (user.skill_ratings) {
      for (const [key, val] of user.skill_ratings) {
        if (key.startsWith('bkt_') && val < 0.65) {
          weakTopics.push(key.replace('bkt_', ''));
        }
      }
    }
    const finalWeakTopics = weakTopics.length > 0 ? weakTopics : (user.weak_topics || []);

    res.status(200).json({
      success: true,
      data: {
        totalSubmissions,
        problemsSolvedCount,
        totalProblemsInPlatform,
        accuracy,
        streak,
        weeklyActivity,
        radarData,
        diffBreakdown,
        weak_topics: finalWeakTopics
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get next recommended challenge within Zone of Proximal Development (ZPD)
// @route   GET /api/adaptive/recommendation
// @access  Private
exports.getRecommendation = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const solvedIds = await Submission.find({
      user_id: req.user.id,
      success: true
    }).distinct('problem_id');

    const targetDifficulty = getZPDDifficulty(user.skill_ratings || new Map());

    const weakTags = [];
    if (user.skill_ratings) {
      for (const [key, val] of user.skill_ratings) {
        if (key.startsWith('bkt_') && val < 0.65) {
          weakTags.push(key.replace('bkt_', ''));
        }
      }
    }

    let recommended = null;

    if (weakTags.length > 0) {
      recommended = await Problem.findOne({
        _id: { $nin: solvedIds },
        concept_tags: { $in: weakTags },
        difficulty: targetDifficulty
      });
    }

    if (!recommended) {
      recommended = await Problem.findOne({
        _id: { $nin: solvedIds },
        difficulty: targetDifficulty
      });
    }

    if (!recommended) {
      recommended = await Problem.findOne({ _id: { $nin: solvedIds } });
    }

    if (!recommended) {
      recommended = await Problem.findOne();
    }

    res.status(200).json({ success: true, data: recommended });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get granular per-topic Elo and BKT mastery state
// @route   GET /api/adaptive/skill-state
// @access  Private
exports.getSkillState = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const skillState = {};

    if (user.skill_ratings) {
      for (const [key, elo] of user.skill_ratings) {
        if (key.startsWith('bkt_')) continue;
        const tag = key;
        const bktProb = user.skill_ratings.get(`bkt_${tag}`) || 0.30;
        skillState[tag] = {
          elo,
          mastery: masteryScore(bktProb),
          mastered: isMastered(bktProb),
          attempts: user.attempt_counts?.get(tag) || 0
        };
      }
    }

    res.status(200).json({ success: true, data: skillState });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get dynamic DAG learning curriculum personalized to user.skill_level
// @route   GET /api/adaptive/learning-path
// @access  Private
exports.getLearningPath = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const solvedIds = await Submission.find({
      user_id: req.user.id,
      success: true
    }).distinct('problem_id');
    const solvedSet = new Set(solvedIds.map((id) => id.toString()));

    const skillLevel = ['beginner', 'intermediate', 'advanced'].includes(user.skill_level)
      ? user.skill_level
      : 'beginner';

    const TRACK_CONFIGS = {
      beginner: {
        meta: {
          level: 'beginner',
          label: 'Beginner Foundations',
          badge: 'BEGINNER TRACK',
          tagline: 'Guided step-by-step mastery starting with Easy warm-ups before unlocking intermediate patterns.',
          difficultyFocus: 'Easy → Medium',
          unlockThreshold: 0.50
        },
        modules: [
          {
            id: 'beg-1',
            title: 'Programming Foundations & Logic',
            description: 'Variables, loops, mathematical reasoning, and clean problem setup.',
            tags: ['math'],
            difficulties: ['easy'],
            prerequisites: [],
            icon: 'check'
          },
          {
            id: 'beg-2',
            title: 'Arrays & Linear Traversal',
            description: 'Indexing, single-pass scans, and foundational array manipulation.',
            tags: ['arrays'],
            difficulties: ['easy'],
            prerequisites: [],
            icon: 'book'
          },
          {
            id: 'beg-3',
            title: 'Strings & Two-Pointer Basics',
            description: 'Character frequency, palindrome checks, and converging pointers.',
            tags: ['strings', 'two pointers'],
            difficulties: ['easy'],
            prerequisites: ['arrays'],
            icon: 'code'
          },
          {
            id: 'beg-4',
            title: 'Hash Maps & Binary Search',
            description: 'O(1) key-value lookup tables and logarithmic search space pruning.',
            tags: ['hash map', 'binary search'],
            difficulties: ['easy', 'medium'],
            prerequisites: ['arrays'],
            icon: 'chart'
          },
          {
            id: 'beg-5',
            title: 'Dynamic Programming Foundations',
            description: 'Introductory recurrence relations, memoization, and state transitions.',
            tags: ['dynamic programming', 'recursion'],
            difficulties: ['easy', 'medium'],
            prerequisites: ['arrays', 'math'],
            icon: 'trophy'
          }
        ]
      },
      intermediate: {
        meta: {
          level: 'intermediate',
          label: 'Intermediate Patterns',
          badge: 'INTERMEDIATE TRACK',
          tagline: 'Accelerated data-structure patterns, sliding windows, and medium interview challenges.',
          difficultyFocus: 'Easy / Medium → Hard',
          unlockThreshold: 0.50
        },
        modules: [
          {
            id: 'int-1',
            title: 'Core Arrays & Hash Map Patterns',
            description: 'Prefix sums, frequency counting, and O(n) lookup optimizations.',
            tags: ['arrays', 'hash map'],
            difficulties: ['easy', 'medium'],
            prerequisites: [],
            icon: 'book'
          },
          {
            id: 'int-2',
            title: 'Sliding Window & Two Pointers',
            description: 'Variable-size windows, 3Sum convergence, and container optimization.',
            tags: ['strings', 'two pointers'],
            difficulties: ['medium'],
            prerequisites: [],
            icon: 'code'
          },
          {
            id: 'int-3',
            title: 'Binary Search & Rotated Arrays',
            description: 'Divide-and-conquer partitioning on sorted and rotated sequences.',
            tags: ['binary search'],
            difficulties: ['medium'],
            prerequisites: ['arrays'],
            icon: 'chart'
          },
          {
            id: 'int-4',
            title: 'Dynamic Programming & State Transitions',
            description: 'Kadane, Jump Game, and House Robber optimal substructure patterns.',
            tags: ['dynamic programming'],
            difficulties: ['medium'],
            prerequisites: ['arrays'],
            icon: 'check'
          },
          {
            id: 'int-5',
            title: 'Hard Algorithm Mastery Capstone',
            description: 'High-difficulty multi-pattern problems combining DP, pointers, and strings.',
            tags: ['dynamic programming', 'arrays', 'strings'],
            difficulties: ['hard'],
            prerequisites: ['dynamic programming', 'binary search'],
            icon: 'trophy'
          }
        ]
      },
      advanced: {
        meta: {
          level: 'advanced',
          label: 'Pro / Advanced Mastery',
          badge: 'PRO / ADVANCED TRACK',
          tagline: 'Skips basic syntax — dives directly into Medium & Hard optimization, DP, and competitive challenges.',
          difficultyFocus: 'Medium → Hard',
          unlockThreshold: 0.55
        },
        modules: [
          {
            id: 'adv-1',
            title: 'High-Speed Hash Maps & Subarray Optimization',
            description: 'Prefix-hash invariants, top-k frequency structures, and cyclic index placement.',
            tags: ['hash map', 'arrays'],
            difficulties: ['medium', 'hard'],
            prerequisites: [],
            icon: 'book'
          },
          {
            id: 'adv-2',
            title: 'Advanced Two Pointers & Windowing',
            description: 'Minimum window substrings, trapping rain water, and multi-pointer sweeps.',
            tags: ['two pointers', 'strings'],
            difficulties: ['medium', 'hard'],
            prerequisites: [],
            icon: 'code'
          },
          {
            id: 'adv-3',
            title: 'Logarithmic Search & Array Partitioning',
            description: 'Binary search on answer spaces, median partitioning, and O(log n) bounds.',
            tags: ['binary search'],
            difficulties: ['medium', 'hard'],
            prerequisites: [],
            icon: 'chart'
          },
          {
            id: 'adv-4',
            title: 'Multi-Dimensional Dynamic Programming',
            description: 'Edit distance, word segmentation, coin change, and LIS optimization.',
            tags: ['dynamic programming'],
            difficulties: ['hard'],
            prerequisites: ['binary search'],
            icon: 'check'
          },
          {
            id: 'adv-5',
            title: 'Grandmaster Hard Gauntlet',
            description: 'Complete all Hard algorithmic benchmarks to prove elite mastery.',
            tags: ['arrays', 'strings', 'dynamic programming'],
            difficulties: ['hard'],
            prerequisites: ['dynamic programming'],
            icon: 'trophy'
          }
        ]
      }
    };

    const selectedTrack = TRACK_CONFIGS[skillLevel];
    const threshold = selectedTrack.meta.unlockThreshold;

    const difficultyOrder = { easy: 1, medium: 2, hard: 3 };
    const trackProblemIds = new Set();
    const trackSolvedIds = new Set();

    const modules = await Promise.all(
      selectedTrack.modules.map(async (mod) => {
        const problems = await Problem.find(
          {
            concept_tags: { $in: mod.tags },
            difficulty: { $in: mod.difficulties }
          },
          '_id title difficulty concept_tags complexity_expected'
        );

        problems.sort(
          (a, b) => (difficultyOrder[a.difficulty] || 9) - (difficultyOrder[b.difficulty] || 9)
        );

        const totalInModule = problems.length;
        const formattedProblems = problems.map((p) => {
          const pid = p._id.toString();
          const isSolved = solvedSet.has(pid);
          trackProblemIds.add(pid);
          if (isSolved) trackSolvedIds.add(pid);
          return {
            _id: p._id,
            title: p.title,
            difficulty: p.difficulty,
            concept_tags: p.concept_tags,
            complexity_expected: p.complexity_expected,
            solved: isSolved
          };
        });

        const solvedInModule = formattedProblems.filter((p) => p.solved).length;
        const progressPercent =
          totalInModule === 0 ? 0 : Math.round((solvedInModule / totalInModule) * 100);

        const prerequisiteDetails = mod.prerequisites.map((prereq) => {
          const prereqBKT = user.skill_ratings?.get(`bkt_${prereq}`) || 0.30;
          return {
            tag: prereq,
            currentMastery: Math.round(prereqBKT * 100),
            requiredMastery: Math.round(threshold * 100),
            met: prereqBKT >= threshold
          };
        });

        const isLocked = prerequisiteDetails.some((pr) => !pr.met);
        const nextProblem = formattedProblems.find((p) => !p.solved) || formattedProblems[0] || null;

        return {
          id: mod.id,
          title: mod.title,
          description: mod.description,
          tags: mod.tags,
          difficulties: mod.difficulties,
          prerequisites: mod.prerequisites,
          prerequisiteDetails,
          totalChallenges: totalInModule,
          solvedChallenges: solvedInModule,
          progressPercent,
          status: progressPercent === 100 && totalInModule > 0 ? 'completed' : isLocked ? 'locked' : 'in_progress',
          icon: mod.icon,
          nextProblem,
          problems: formattedProblems
        };
      })
    );

    const totalProblems = await Problem.countDocuments();
    const overallProgress =
      trackProblemIds.size === 0
        ? 0
        : Math.round((trackSolvedIds.size / trackProblemIds.size) * 100);

    const coreTopics = ['arrays', 'strings', 'two pointers', 'hash map', 'binary search', 'dynamic programming', 'math'];
    const allProblemsMeta = await Problem.find({}, '_id concept_tags');
    const topicProgress = coreTopics.map((topic) => {
      const inTopic = allProblemsMeta.filter((p) => p.concept_tags?.includes(topic));
      const solvedInTopic = inTopic.filter((p) => solvedSet.has(p._id.toString())).length;
      const totalInTopic = inTopic.length;
      return {
        topic: topic.charAt(0).toUpperCase() + topic.slice(1),
        solved: solvedInTopic,
        total: totalInTopic,
        percent: totalInTopic === 0 ? 0 : Math.round((solvedInTopic / totalInTopic) * 100)
      };
    });

    res.status(200).json({
      success: true,
      data: {
        skillLevel,
        trackMeta: selectedTrack.meta,
        overallProgress,
        trackSolved: trackSolvedIds.size,
        trackTotal: trackProblemIds.size,
        totalSolved: solvedIds.length,
        totalAvailable: totalProblems,
        topicProgress,
        modules
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get real dynamically evaluated user achievements
// @route   GET /api/adaptive/achievements
// @access  Private
exports.getAchievements = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const submissions = await Submission.find({ user_id: req.user.id }).sort({ createdAt: 1 });

    // 1. 7-Day Streak Hero: longest consecutive day streak >= 7
    const uniqueDayKeys = Array.from(
      new Set(
        (user.streak_dates || []).map((d) => {
          const dt = new Date(d);
          return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
        })
      )
    ).sort((a, b) => a - b);

    let maxStreak = 0;
    let currentRun = 0;
    for (let i = 0; i < uniqueDayKeys.length; i++) {
      if (i === 0) {
        currentRun = 1;
      } else {
        const diffDays = Math.round((uniqueDayKeys[i] - uniqueDayKeys[i - 1]) / (1000 * 60 * 60 * 24));
        currentRun = diffDays === 1 ? currentRun + 1 : 1;
      }
      if (currentRun > maxStreak) maxStreak = currentRun;
    }

    // 2. First Code Execution: at least 1 Python execution logged
    const firstExecutionUnlocked = submissions.some((s) => (s.language || 'python') === 'python');

    // Distinct solved problem IDs
    const solvedProblemIds = [
      ...new Set(submissions.filter((s) => s.success).map((s) => s.problem_id.toString()))
    ];
    const solvedSet = new Set(solvedProblemIds);

    // 3. Basics Master: solved 100% of Programming Foundations ('math') challenges
    const basicsProblems = await Problem.find({ concept_tags: { $in: ['math'] } }, '_id');
    const basicsMasterUnlocked =
      basicsProblems.length > 0 &&
      basicsProblems.every((p) => solvedSet.has(p._id.toString()));

    // 4. Hash Map Specialist: solved at least 5 problems with 'hash map' tag
    const solvedProblems = await Problem.find({ _id: { $in: solvedProblemIds } }, 'concept_tags');
    const hashMapSolvedCount = solvedProblems.filter((p) =>
      p.concept_tags?.includes('hash map')
    ).length;

    // 5. Algorithm Prodigy: solved >= 25 distinct challenges with >= 90% first-try accuracy
    const firstAttemptByProblem = new Map();
    for (const sub of submissions) {
      const pid = sub.problem_id.toString();
      if (!firstAttemptByProblem.has(pid)) {
        firstAttemptByProblem.set(pid, Boolean(sub.success));
      }
    }
    const attemptedCount = firstAttemptByProblem.size;
    const firstTryPassCount = Array.from(firstAttemptByProblem.values()).filter(Boolean).length;
    const firstTryAccuracy = attemptedCount === 0 ? 0 : (firstTryPassCount / attemptedCount) * 100;
    const algorithmProdigyUnlocked = solvedProblemIds.length >= 25 && firstTryAccuracy >= 90;

    const achievements = [
      {
        title: '7-Day Streak Hero',
        desc: 'Maintained a coding practice streak for 7 consecutive days.',
        icon: '🔥',
        unlocked: maxStreak >= 7
      },
      {
        title: 'First Code Execution',
        desc: 'Ran Python solution through the embedded compiler.',
        icon: '⚡',
        unlocked: firstExecutionUnlocked
      },
      {
        title: 'Basics Master',
        desc: 'Completed 100% of Programming Basics challenges.',
        icon: '🎓',
        unlocked: basicsMasterUnlocked
      },
      {
        title: 'Hash Map Specialist',
        desc: 'Solved 5 problems utilizing key-value lookup strategies.',
        icon: '🗝️',
        unlocked: hashMapSolvedCount >= 5
      },
      {
        title: 'Algorithm Prodigy',
        desc: 'Solve 25 challenges with 90%+ first-try accuracy.',
        icon: '🏆',
        unlocked: algorithmProdigyUnlocked
      }
    ];

    res.status(200).json({ success: true, data: achievements });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
