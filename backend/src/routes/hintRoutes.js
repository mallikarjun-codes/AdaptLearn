/**
 * hintRoutes.js  —  Phase 5: Socratic AI Hint API
 * ───────────────────────────────────────────────
 */

const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const Problem = require('../models/Problem');
const User = require('../models/User');
const { getSocraticHint } = require('../services/socraticHintService');
const { extractAST } = require('../services/astService');
const { getNextStepGuidance } = require('../services/nextStepService');

// @route   POST /api/hints
// @desc    Request Socratic scaffolding hint (Tier 1: Concept, Tier 2: Edge Case, Tier 3: Pseudocode)
// @access  Private
router.post('/', protect, async (req, res) => {
  try {
    const { problem_id, code, execution_error, hint_level = 1 } = req.body;

    const problem = await Problem.findById(problem_id);
    if (!problem) {
      return res.status(404).json({ success: false, error: 'Problem not found' });
    }

    const user = await User.findById(req.user.id);

    // Build skill state for problem tags
    const skillState = {};
    for (const tag of problem.concept_tags) {
      const elo = user.skill_ratings?.get(tag) || 1200;
      const bkt = user.skill_ratings?.get(`bkt_${tag}`) || 0.30;
      skillState[tag] = {
        elo,
        mastery_percent: Math.round(bkt * 100)
      };
    }

    const astSummary = await extractAST(code || '');

    const hint = await getSocraticHint({
      problem,
      code,
      executionError: execution_error,
      astSummary,
      skillState,
      hintLevel: parseInt(hint_level, 10) || 1,
      studentName: user.name || 'Learner'
    });

    res.status(200).json({
      success: true,
      data: {
        hint,
        hint_level: parseInt(hint_level, 10) || 1,
        ast_summary: astSummary
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   POST /api/hints/chat
// @desc    Freeform Socratic dialogue with the AI Tutor
// @access  Private
router.post('/chat', protect, async (req, res) => {
  try {
    const { message } = req.body;
    const user = await User.findById(req.user.id);
    const axios = require('axios');

    // ── 1. Groq API ─────────────────────────────────────────────
    const groqKey = process.env.GROQ_API_KEY;
    if (groqKey && groqKey.trim() !== '' && groqKey !== 'your_groq_api_key_here') {
      const candidateModels = [
        'openai/gpt-oss-120b',
        'qwen/qwen3.8-27b',
        'openai/gpt-oss-20b',
        'llama-3.1-8b-instant'
      ];

      for (const modelName of candidateModels) {
        try {
          const groqRes = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
              model: modelName,
              messages: [
                {
                  role: 'system',
                  content: `You are the AdaptLearn Socratic AI Tutor assisting student ${user.name || 'Learner'}.
Respond supportively, accurately, and naturally to their questions about programming, data structures, algorithms, or computer science.
Keep answers concise, clear, and pedagogical (under 150 words). If they ask for direct solutions to algorithm challenges, guide them with Socratic conceptual nudges and pseudocode rather than copy-paste code.`
                },
                {
                  role: 'user',
                  content: message
                }
              ],
              temperature: 0.6,
              max_tokens: 600
            },
            {
              headers: {
                'Authorization': `Bearer ${groqKey.trim()}`,
                'Content-Type': 'application/json'
              },
              timeout: 10000
            }
          );

          const reply = groqRes.data?.choices?.[0]?.message?.content;
          if (reply && reply.trim()) {
            return res.status(200).json({ success: true, data: { reply: reply.trim() } });
          }
        } catch (groqErr) {
          // If model not found, loop to next candidate model
          if (groqErr.response?.data?.error?.code === 'model_not_found') {
            continue;
          }
          console.error('Groq Chat API Error:', groqErr.response?.data || groqErr.message);
          break;
        }
      }
    }

    // ── 2. Gemini API Fallback ──────────────────────────────────
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey && geminiKey !== 'your_gemini_api_key_here') {
      try {
        const prompt = `You are the AdaptLearn Socratic AI Tutor assisting student ${user.name || 'Learner'}.
The student asks: "${message}".
Give a supportive, concise (under 120 words), pedagogical explanation of the algorithm or concept without writing complete problem answers. Encourage them toward mastery.`;

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
        const geminiRes = await axios.post(url, {
          contents: [{ parts: [{ text: prompt }] }]
        }, { timeout: 8000 });

        const reply = geminiRes.data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (reply) {
          return res.status(200).json({ success: true, data: { reply: reply.trim() } });
        }
      } catch (err) {
        console.warn('Chat Gemini API call failed:', err.message);
      }
    }

    // ── 3. Rule-based Fallback ──────────────────────────────────
    let reply = `That is a great conceptual question! In algorithmic problem solving, always start by identifying the bottleneck (e.g. searching time in O(n) vs O(1)). What invariants does your problem maintain?`;
    const q = (message || '').toLowerCase();
    if (q.includes('two sum')) {
      reply = `For Two Sum: Instead of comparing every pair in O(n²), consider storing each number's complement (target - num) in a hash map as you iterate. That yields O(1) lookup and O(n) time!`;
    } else if (q.includes('binary search')) {
      reply = `In Binary Search: The list must be sorted. You test the middle element; if it's smaller than the target, you discard the entire left half. That logarithmic pruning is why it runs in O(log n).`;
    } else if (q.includes('streak') || q.includes('progress')) {
      reply = `Consistent daily practice reinforces memory patterns and builds intuition for common data structures far more effectively than cramming. Keep up your active streak!`;
    } else if (q.includes('dynamic programming') || q.includes('dp')) {
      reply = `Dynamic Programming is essentially recursion without repetition. Check if subproblems overlap and have optimal substructure. What base cases can you identify first?`;
    }

    res.status(200).json({ success: true, data: { reply } });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// @route   POST /api/hints/next-step
// @desc    Context-aware immediate next-line coding micro-coach
// @access  Private
router.post('/next-step', protect, async (req, res) => {
  try {
    const { problem_id, code = '', language = 'python', cursor_line = null, previous_steps = [] } = req.body;

    const problem = await Problem.findById(problem_id);
    if (!problem) {
      return res.status(404).json({ success: false, error: 'Problem not found' });
    }

    const user = await User.findById(req.user.id);
    const guidance = await getNextStepGuidance({
      problem,
      code,
      language,
      cursorLine: cursor_line,
      previousSteps: Array.isArray(previous_steps) ? previous_steps : [],
      studentName: user?.name || 'Learner'
    });

    res.status(200).json({ success: true, data: guidance });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
