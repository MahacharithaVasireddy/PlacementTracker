/**
 * Mock AI Recommendation Engine based on heuristics.
 * Now includes Company-Specific weights, strict gap analysis,
 * and incorporates streak data & task completions for an advanced score.
 */

// Define weights for different companies
const COMPANY_WEIGHTS = {
    'General': { Coding: 0.40, Aptitude: 0.30, Core: 0.20, SoftSkills: 0.10, Targets: { Coding: 50, Aptitude: 20, Core: 15, SoftSkills: 10 } },
    'TCS': { Coding: 0.30, Aptitude: 0.45, Core: 0.15, SoftSkills: 0.10, Targets: { Coding: 30, Aptitude: 40, Core: 15, SoftSkills: 10 } },
    'Infosys': { Coding: 0.30, Aptitude: 0.40, Core: 0.20, SoftSkills: 0.10, Targets: { Coding: 35, Aptitude: 35, Core: 20, SoftSkills: 10 } },
    'Amazon': { Coding: 0.60, Aptitude: 0.10, Core: 0.20, SoftSkills: 0.10, Targets: { Coding: 100, Aptitude: 10, Core: 20, SoftSkills: 10 } },
    'Accenture': { Coding: 0.25, Aptitude: 0.40, SoftSkills: 0.25, Core: 0.10, Targets: { Coding: 30, Aptitude: 30, Core: 10, SoftSkills: 20 } },
    'Deloitte': { Coding: 0.20, Aptitude: 0.30, Core: 0.20, SoftSkills: 0.30, Targets: { Coding: 20, Aptitude: 25, Core: 20, SoftSkills: 25 } },
};

export const generateAIRecommendations = (activities, targetCompany = 'General', profileData = {}) => {
    // Determine weights and targets based on target company
    const config = COMPANY_WEIGHTS[targetCompany] || COMPANY_WEIGHTS['General'];
    const { Targets, ...Weights } = config;

    if (!activities || activities.length === 0) {
        return {
            readinessScore: 0,
            gapAnalysis: "We don't have enough data yet! Start logging your daily activities to get personalized AI insights.",
            suggestions: [
                "Log your first Coding activity.",
                "Start with Aptitude preparation.",
            ],
            categoryScores: { Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 },
            targetCompany,
            weakestCategory: "None",
            batchComparison: "N/A"
        };
    }

    // Heuristics: Calculate totals per category
    const catTotals = { Coding: 0, Aptitude: 0, Core: 0, SoftSkills: 0 };
    
    // Recent activity check (last 14 days for risk detection)
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
    let recentActivities = 0;

    activities.forEach(act => {
        if (catTotals[act.category] !== undefined) {
            catTotals[act.category] += act.quantity;
        }
        if (new Date(act.date) >= fourteenDaysAgo) {
            recentActivities++;
        }
    });

    // Calculate individual category scores (capped at 100)
    const categoryScores = {
        Coding: Math.min(100, Math.round((catTotals.Coding / Targets.Coding) * 100)),
        Aptitude: Math.min(100, Math.round((catTotals.Aptitude / Targets.Aptitude) * 100)),
        Core: Math.min(100, Math.round((catTotals.Core / Targets.Core) * 100)),
        SoftSkills: Math.min(100, Math.round((catTotals.SoftSkills / Targets.SoftSkills) * 100)),
    };

    // Overall readiness based on company weights
    let baseReadinessScore = Math.round(
        (categoryScores.Coding * Weights.Coding) +
        (categoryScores.Aptitude * Weights.Aptitude) +
        (categoryScores.Core * Weights.Core) +
        (categoryScores.SoftSkills * (Weights.SoftSkills || 0.1))
    );

    // Apply modifiers based on streak consistency (profileData.current_streak)
    const currentStreak = profileData.current_streak || 0;
    if (currentStreak >= 7) baseReadinessScore = Math.min(100, baseReadinessScore + 5);
    else if (currentStreak === 0 && activities.length > 5) baseReadinessScore = Math.max(0, baseReadinessScore - 5);

    // Generate Gap Analysis and Find Weakest Category
    let weakestCategory = 'Coding';
    let lowestScore = categoryScores.Coding;

    for (const [cat, score] of Object.entries(categoryScores)) {
        if (score < lowestScore) {
            lowestScore = score;
            weakestCategory = cat;
        }
    }

    const suggestions = [];
    
    // Predictive Risk Detection Logic
    if (recentActivities === 0 && activities.length > 0) {
        suggestions.push("⚠️ High Risk: You haven't logged any activity in the last 14 days. Your consistency is dropping!");
    }

    if (lowestScore < 40) {
        suggestions.push(`Your ${weakestCategory} score is limiting your readiness for ${targetCompany}. Consider dedicating your next 3 sessions to it.`);
    }

    // Company specific tailored suggestions
    if (targetCompany === 'Amazon' && categoryScores.Coding < 70) {
        suggestions.push(`To match Amazon-level readiness, increase DSA medium/hard problems by at least ${Math.round(Targets.Coding * 0.3)} problems.`);
    } else if (targetCompany === 'TCS' && categoryScores.Aptitude < 70) {
        suggestions.push(`TCS focuses heavily on Aptitude. Try to complete ${Math.round(Targets.Aptitude * 0.3)} more hours of quantitative practice.`);
    }

    if (categoryScores.Coding < 50 && targetCompany !== 'Amazon') {
        suggestions.push("Try solving 2-3 array or string problems on LeetCode this week.");
    }
    
    if (suggestions.length < 3 && currentStreak < 3) {
         suggestions.push("Try to build a 3-day learning streak to trigger consistency points.");
    }

    if (suggestions.length === 0) {
        suggestions.push(`Great job! You are maintaining a balanced preparation strategy for ${targetCompany}. Keep up the momentum.`);
    }

    // Mock Peer Comparison
    const mockBatchAverages = { Coding: 45, Aptitude: 50, Core: 40, SoftSkills: 30 };
    let batchComparison = "";
    if (categoryScores[weakestCategory] < mockBatchAverages[weakestCategory]) {
        const diff = mockBatchAverages[weakestCategory] - categoryScores[weakestCategory];
        batchComparison = `Your ${weakestCategory} practice is ${diff}% lower than the batch average.`;
    } else {
        batchComparison = `You are performing above the batch average in your weakest area (${weakestCategory})!`;
    }

    let gapAnalysis = "";
    if (baseReadinessScore > 80) {
        gapAnalysis = `You are highly prepared for ${targetCompany} placements! Your consistency is excellent.`;
    } else if (baseReadinessScore > 50) {
        gapAnalysis = `You are on the right track, but your ${weakestCategory} needs more attention to become fully ${targetCompany}-ready.`;
    } else {
        gapAnalysis = "Your preparation for this company is just starting. Follow the tailored suggestions to improve.";
    }

    return {
        readinessScore: baseReadinessScore,
        gapAnalysis,
        suggestions: suggestions.slice(0, 4), 
        categoryScores,
        targetCompany,
        weakestCategory,
        batchComparison
    };
};
