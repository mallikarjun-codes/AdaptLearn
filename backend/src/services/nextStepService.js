/**
 * nextStepService.js — Context-Aware Immediate Next-Line Micro-Coach
 * ───────────────────────────────────────────────────────────────────
 * Inspects the student's live partial code, cursor/line position, problem
 * requirements, and previously revealed micro-steps to generate a single,
 * immediate next-line coaching nudge without leaking the full solution.
 */

const axios = require('axios');

/**
 * Lightweight, instant multi-language structural code analyzer (<1ms).
 * Extracts declared variables, function defs, loops, conditionals, and returns.
 */
const analyzePartialCode = (code = '', language = 'python') => {
  const lines = code.split('\n');
  const nonEmptyLines = lines
    .map((text, i) => ({ line: i + 1, text: text.trim() }))
    .filter((l) => l.text && !l.text.startsWith('#') && !l.text.startsWith('//'));

  const codeOnly = nonEmptyLines.map((l) => l.text).join('\n');

  const hasFunction =
    language === 'python'
      ? /\bdef\s+[a-zA-Z_]\w*\s*\(/.test(codeOnly)
      : /\bfunction\s+[a-zA-Z_]\w*|=>|\b(int|bool|void|string|vector|public)\b.*\(/.test(codeOnly);

  const loopCount = (codeOnly.match(/\b(for|while)\b/g) || []).length;
  const ifCount = (codeOnly.match(/\b(if|else\s+if|elif)\b/g) || []).length;
  const hasReturn = /\breturn\b/.test(codeOnly);

  // Extract variable names assigned so far (excluding function header lines)
  const vars = [];
  for (const l of nonEmptyLines) {
    if (l.text.startsWith('def ') || l.text.startsWith('function ')) continue;
    const pyAssign = l.text.match(/^([a-zA-Z_]\w*(?:\s*,\s*[a-zA-Z_]\w*)*)\s*=(?!=)/);
    const jsAssign = l.text.match(/^(?:let|const|var)\s+([a-zA-Z_]\w*)/);
    if (jsAssign) {
      vars.push(jsAssign[1]);
    } else if (pyAssign && !l.text.startsWith('if ') && !l.text.startsWith('elif ')) {
      pyAssign[1].split(',').forEach((v) => vars.push(v.trim()));
    }
  }

  return {
    totalLines: lines.length,
    meaningfulLineCount: nonEmptyLines.length,
    lastLine: nonEmptyLines.at(-1) || null,
    hasFunction,
    variables: [...new Set(vars)],
    loopCount,
    ifCount,
    hasReturn
  };
};

/**
 * Deterministic smart fallback when external LLM APIs are unavailable.
 */
const buildFallbackNextStep = ({ problem, analysis, previousSteps = [], language = 'python' }) => {
  const tags = problem.concept_tags || [];
  const stepOffset = previousSteps.length;

  // Stage 0: Function definition missing
  if (!analysis.hasFunction && stepOffset === 0) {
    return {
      stage: 'Function Setup',
      observation: 'No function definition detected yet.',
      next_step: `Define the required function signature from the problem description (or click "Stub" to insert the starter header) so the test runner can call your ${language} solution.`,
      why: 'Every test case invokes your named function directly with sample inputs.'
    };
  }

  // Stage 1: State / variable declaration
  if (analysis.variables.length === 0 && analysis.loopCount === 0 && stepOffset <= 1) {
    let varAdvice = 'Declare a variable to store your intermediate state or accumulated result before iterating.';
    if (tags.includes('hash map')) {
      varAdvice = 'Declare an empty dictionary/map (e.g., seen or freq) to keep track of elements or indices you have already visited.';
    } else if (tags.includes('two pointers')) {
      varAdvice = 'Declare two index pointer variables (such as left = 0 and right = length - 1) to track both positions simultaneously.';
    } else if (tags.includes('binary search')) {
      varAdvice = 'Declare your two search boundary variables (low at index 0 and high at the last index) before entering the search loop.';
    } else if (tags.includes('dynamic programming')) {
      varAdvice = 'Initialize your base-case state variable(s) or a dp array sized to store previously solved subproblems.';
    }
    return {
      stage: 'Variable Initialization',
      observation: analysis.hasFunction
        ? 'You set up the function header, ready for initial state.'
        : 'Starting implementation structure.',
      next_step: varAdvice,
      why: 'Setting up the right state container first keeps the upcoming loop clean and efficient.'
    };
  }

  // Stage 2: Loop / traversal missing
  if (analysis.loopCount === 0 && stepOffset <= 2) {
    let loopAdvice = 'Add a for loop to traverse the input elements one step at a time.';
    if (tags.includes('two pointers') || tags.includes('binary search')) {
      loopAdvice = 'Write a while loop comparing your boundary pointers (e.g., while left < right or low <= high) to narrow the range on each iteration.';
    } else if (tags.includes('hash map')) {
      loopAdvice = 'Start a for loop over the input (tracking both index and value if indices are needed) so you can inspect each item in a single pass.';
    }
    return {
      stage: 'Loop Traversal',
      observation: analysis.variables.length > 0
        ? `Initialized variable(s): ${analysis.variables.slice(0, 3).join(', ')}.`
        : 'Ready to process the input elements.',
      next_step: loopAdvice,
      why: 'Iterating systematically lets you inspect or transform elements without redundant nested work.'
    };
  }

  // Stage 3: Inside loop logic / conditional check
  if (analysis.ifCount === 0 && stepOffset <= 3) {
    let condAdvice = 'Inside your loop, add an if-condition to check the core problem rule and update your tracked state variable.';
    if (tags.includes('hash map')) {
      condAdvice = 'Inside the loop, check with an if-statement whether the required target/complement is already stored in your map; otherwise, record the current element.';
    } else if (tags.includes('binary search')) {
      condAdvice = 'Inside the loop, compute the midpoint index, check if it matches target, and move either low or high past the midpoint.';
    } else if (tags.includes('two pointers')) {
      condAdvice = 'Inside the loop, compare/swap or evaluate values at your two pointers, then move the appropriate pointer inward.';
    }
    return {
      stage: 'Core Condition',
      observation: `Detected ${analysis.loopCount} loop(s) in your code.`,
      next_step: condAdvice,
      why: 'Updating state conditionally on each step is where the algorithm converges on the answer.'
    };
  }

  // Stage 4: Return & edge cases
  if (!analysis.hasReturn) {
    return {
      stage: 'Return Result',
      observation: 'Loop and conditional logic are in place, but no return statement was found.',
      next_step: 'Add a return statement after the loop finishes (or for the base/not-found fallback) returning the exact output type expected by the test cases.',
      why: 'Functions must explicitly return the final answer rather than printing it.'
    };
  }

  return {
    stage: 'Edge-Case Verification',
    observation: `Your solution already has ${analysis.meaningfulLineCount} active lines including a return statement.`,
    next_step: 'Verify boundary inputs (empty input, single element, duplicates, or negative values) and click "Run Code" to test against public and hidden cases.',
    why: 'Testing edge cases ensures your logic handles corner inputs without index or type errors.'
  };
};

const SYSTEM_PROMPT = `You are an interactive live IDE Next-Step Coding Coach on AdaptLearn.
The student is mid-way through writing a solution and clicked "Next Step" because they are stuck on what to write on the VERY NEXT line.

STRICT PEDAGOGICAL RULES:
1. NEVER write the complete solution or multi-line working code. Do NOT spoil the problem.
2. Inspect the student's exact lines written so far and give ONLY the single, immediate next micro-step they should write next (e.g. "Declare a variable/dictionary to track X", "Start a for/while loop to traverse Y", "Inside the loop, check condition Z and update pointer/state", or "Return the accumulated result").
3. If they already wrote variables, do NOT tell them to declare them again — advance to the next step (loop, condition, update, or return).
4. If previous_steps were already shown and the code hasn't changed, advance to the logical step right after the last previous_step.
5. Respond strictly as valid JSON with exactly these 4 string keys:
{
  "stage": "2-4 word label (e.g., Variable Setup, Loop Traversal, Condition Check, Return Result)",
  "observation": "Short 1-sentence acknowledgement of what their code currently has",
  "next_step": "Clear, specific 1-2 sentence instruction for what to write on the immediate next line",
  "why": "Brief 1-sentence reason explaining why this step helps solve the problem"
}`;

/**
 * Safely parse JSON from LLM output even if wrapped in markdown fences.
 */
const parseCoachJSON = (rawText) => {
  if (!rawText) return null;
  const cleaned = rawText.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) return null;
  try {
    const parsed = JSON.parse(cleaned.slice(start, end + 1));
    if (parsed && typeof parsed.next_step === 'string' && parsed.next_step.trim()) {
      return {
        stage: (parsed.stage || 'Next Step').trim(),
        observation: (parsed.observation || '').trim(),
        next_step: parsed.next_step.trim(),
        why: (parsed.why || '').trim()
      };
    }
  } catch {
    return null;
  }
  return null;
};

exports.getNextStepGuidance = async ({
  problem,
  code = '',
  language = 'python',
  cursorLine = null,
  previousSteps = [],
  studentName = 'Learner'
}) => {
  const analysis = analyzePartialCode(code, language);

  const numberedCode = code
    .split('\n')
    .map((line, i) => `${i + 1}: ${line}`)
    .join('\n');

  const userPrompt = `Student: ${studentName}
Problem: "${problem.title}" (${problem.difficulty})
Description: ${problem.description}
Concept Tags: ${(problem.concept_tags || []).join(', ')}
Expected Complexity: ${problem.complexity_expected || 'Not specified'}
Language: ${language}
Cursor Line: ${cursorLine || analysis.totalLines}

Student's Current Code:
\`\`\`${language}
${numberedCode || '1: # (empty)'}
\`\`\`

Structural Analysis:
${JSON.stringify(analysis)}

Previous Micro-Steps Already Given in This Session:
${previousSteps.length > 0 ? previousSteps.map((s, i) => `${i + 1}. [${s.stage}] ${s.next_step}`).join('\n') : 'None yet'}

Give ONLY the immediate next line's micro-step as JSON.`;

  // ── 1. Groq API ───────────────────────────────────────────────────────────
  const groqKey = process.env.GROQ_API_KEY;
  if (groqKey && groqKey.trim() !== '' && groqKey !== 'your_groq_api_key_here') {
    const candidateModels = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
    for (const modelName of candidateModels) {
      try {
        const groqRes = await axios.post(
          'https://api.groq.com/openai/v1/chat/completions',
          {
            model: modelName,
            messages: [
              { role: 'system', content: SYSTEM_PROMPT },
              { role: 'user', content: userPrompt }
            ],
            temperature: 0.35,
            max_tokens: 350
          },
          {
            headers: {
              Authorization: `Bearer ${groqKey.trim()}`,
              'Content-Type': 'application/json'
            },
            timeout: 10000
          }
        );

        const raw = groqRes.data?.choices?.[0]?.message?.content;
        const parsed = parseCoachJSON(raw);
        if (parsed) {
          return { ...parsed, analysis, source: 'ai' };
        }
      } catch (err) {
        if (err.response?.data?.error?.code === 'model_not_found') continue;
        console.warn('Groq next-step error:', err.response?.data || err.message);
        break;
      }
    }
  }

  // ── 2. Gemini API Fallback ────────────────────────────────────────────────
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey && geminiKey !== 'your_gemini_api_key_here') {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
      const gemRes = await axios.post(
        url,
        { contents: [{ parts: [{ text: SYSTEM_PROMPT + '\n\n' + userPrompt }] }] },
        { timeout: 8000 }
      );
      const raw = gemRes.data?.candidates?.[0]?.content?.parts?.[0]?.text;
      const parsed = parseCoachJSON(raw);
      if (parsed) {
        return { ...parsed, analysis, source: 'ai' };
      }
    } catch (err) {
      console.warn('Gemini next-step error:', err.message);
    }
  }

  // ── 3. Deterministic AST/Pattern Fallback ─────────────────────────────────
  const fallback = buildFallbackNextStep({ problem, analysis, previousSteps, language });
  return { ...fallback, analysis, source: 'engine' };
};
