/**
 * instructorController.js  —  Phase B: Instructor Analytics & Cohort Management
 * ─────────────────────────────────────────────────────────────────────────────
 * Powers the instructor portal:
 *  - Cohort weakness heatmaps (class-wide struggle rate per topic)
 *  - At-risk learner detection (flags students with low BKT mastery or consecutive failures)
 *  - Assignment & contest creation with deadlines
 */

const User = require('../models/User');
const Submission = require('../models/Submission');
const Problem = require('../models/Problem');
const Assignment = require('../models/Assignment');

// @desc    Get cohort-wide analytics, heatmaps, and at-risk student roster
// @route   GET /api/instructor/cohort-analytics
// @access  Private (Instructor / Admin only)
exports.getCohortAnalytics = async (req, res) => {
  try {
    // 1. Fetch all students
    const students = await User.find({ role: { $ne: 'instructor' } }).select('-password');
    const totalStudents = students.length;

    // 2. Fetch all submissions across cohort
    const allSubmissions = await Submission.find();
    const totalSubmissions = allSubmissions.length;
    const successfulSubmissions = allSubmissions.filter((s) => s.success).length;
    const classAvgAccuracy = totalSubmissions === 0
      ? 0
      : Math.round((successfulSubmissions / totalSubmissions) * 100);

    // 3. Compute Class-wide Topic Weakness Heatmap
    const coreTopics = ['arrays', 'hash map', 'strings', 'two pointers', 'binary search', 'dynamic programming', 'math'];

    const topicHeatmap = coreTopics.map((topic) => {
      let totalBKT = 0;
      let ratedCount = 0;
      let strugglingCount = 0;

      students.forEach((student) => {
        const bkt = student.skill_ratings?.get(`bkt_${topic}`);
        if (bkt !== undefined) {
          totalBKT += bkt;
          ratedCount++;
          if (bkt < 0.50) {
            strugglingCount++;
          }
        } else {
          // Default unattempted
          totalBKT += 0.30;
          ratedCount++;
        }
      });

      const avgMastery = ratedCount === 0 ? 30 : Math.round((totalBKT / ratedCount) * 100);
      const struggleRate = totalStudents === 0 ? 0 : Math.round((strugglingCount / totalStudents) * 100);

      let urgency = 'low';
      if (struggleRate >= 40) urgency = 'high';
      else if (struggleRate >= 20) urgency = 'medium';

      return {
        topic,
        avgMastery,
        strugglingCount,
        struggleRate,
        urgency
      };
    });

    // 4. Identify At-Risk Students
    const atRiskStudents = [];
    const studentRoster = [];
    let totalEloSum = 0;
    let studentsWithElo = 0;

    students.forEach((student) => {
      // Find student submissions
      const userSubs = allSubmissions.filter((s) => s.user_id.toString() === student._id.toString());
      const userPasses = userSubs.filter((s) => s.success).length;
      const userAcc = userSubs.length === 0 ? 0 : Math.round((userPasses / userSubs.length) * 100);

      // Student average Elo
      let eloSum = 0;
      let eloCount = 0;
      let lowestTopic = null;
      let lowestBKT = 1.0;
      let maxFails = 0;

      if (student.skill_ratings) {
        for (const [key, val] of student.skill_ratings) {
          if (!key.startsWith('bkt_')) {
            eloSum += val;
            eloCount++;
          } else {
            const topic = key.replace('bkt_', '');
            if (val < lowestBKT) {
              lowestBKT = val;
              lowestTopic = topic;
            }
          }
        }
      }

      if (student.attempt_counts) {
        for (const [, fails] of student.attempt_counts) {
          if (fails > maxFails) maxFails = fails;
        }
      }

      const avgElo = eloCount === 0 ? 1200 : Math.round(eloSum / eloCount);
      totalEloSum += avgElo;
      studentsWithElo++;

      const studentSummary = {
        _id: student._id,
        name: student.name,
        email: student.email,
        avgElo,
        accuracy: userAcc,
        totalSubmissions: userSubs.length,
        weakestTopic: lowestTopic || (student.weak_topics?.[0] || 'None'),
        masteryScore: Math.round(lowestBKT * 100),
        consecutiveFails: maxFails
      };

      studentRoster.push(studentSummary);

      // Criteria for At-Risk intervention:
      // - 3+ consecutive fails on a topic, OR
      // - Submissions > 3 with accuracy < 50%, OR
      // - Lowest BKT mastery < 45% with attempts
      if (maxFails >= 2 || (userSubs.length >= 3 && userAcc < 50) || (userSubs.length >= 2 && lowestBKT < 0.45)) {
        atRiskStudents.push({
          ...studentSummary,
          riskReason: maxFails >= 2 
            ? `${maxFails} consecutive failures on ${lowestTopic || 'topic'}`
            : (userAcc < 50 ? `Low accuracy (${userAcc}%) across ${userSubs.length} attempts` : `Low concept mastery (${Math.round(lowestBKT * 100)}%) on ${lowestTopic}`)
        });
      }
    });

    const classAvgElo = studentsWithElo === 0 ? 1200 : Math.round(totalEloSum / studentsWithElo);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalSubmissions,
        classAvgAccuracy,
        classAvgElo,
        topicHeatmap,
        atRiskCount: atRiskStudents.length,
        atRiskStudents,
        studentRoster
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Create a new assignment for the student cohort
// @route   POST /api/instructor/assignments
// @access  Private (Instructor / Admin only)
exports.createAssignment = async (req, res) => {
  try {
    const { title, description, cohort, problem_ids, deadline } = req.body;

    if (!title || !problem_ids || problem_ids.length === 0 || !deadline) {
      return res.status(400).json({
        success: false,
        error: 'Please provide title, at least one problem, and a submission deadline'
      });
    }

    const assignment = await Assignment.create({
      title,
      description,
      cohort: cohort || 'CS 401 - Advanced Algorithms',
      problem_ids,
      deadline,
      instructor_id: req.user.id
    });

    const populated = await Assignment.findById(assignment._id).populate('problem_ids', 'title difficulty concept_tags');

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Get all cohort assignments
// @route   GET /api/instructor/assignments
// @access  Private (Instructor / Admin only)
exports.getAssignments = async (req, res) => {
  try {
    const assignments = await Assignment.find()
      .populate('problem_ids', 'title difficulty concept_tags')
      .sort({ createdAt: -1 });

    // Enriched with submission count metrics
    const enriched = await Promise.all(
      assignments.map(async (assign) => {
        const problemIds = assign.problem_ids.map((p) => p._id);
        const submissionCount = await Submission.countDocuments({
          problem_id: { $in: problemIds },
          success: true
        });

        const isPastDeadline = new Date() > new Date(assign.deadline);

        return {
          ...assign.toObject(),
          solvedCount: submissionCount,
          isPastDeadline
        };
      })
    );

    res.status(200).json({ success: true, count: enriched.length, data: enriched });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// @desc    Delete assignment
// @route   DELETE /api/instructor/assignments/:id
// @access  Private (Instructor / Admin only)
exports.deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) {
      return res.status(404).json({ success: false, error: 'Assignment not found' });
    }
    await assignment.deleteOne();
    res.status(200).json({ success: true, message: 'Assignment deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};
