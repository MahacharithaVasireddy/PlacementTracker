// Logic for gamification: calculate streaks, check conditions for badges.
import { supabase } from './supabase';

const BADGES = {
    STREAK_7: { name: '🔥 7-Day Streak', condition: (profile) => profile.current_streak >= 7 },
    STREAK_30: { name: '🔥 30-Day Streak', condition: (profile) => profile.current_streak >= 30 },
    CODING_100: { name: '💻 100 Coding Problems', condition: (activities) => countQty(activities, 'Coding') >= 100 },
    APTITUDE_MASTER: { name: '🧠 Aptitude Master', condition: (activities) => countQty(activities, 'Aptitude') >= 50 },
    CORE_EXPERT: { name: '⚙️ Core Subject Expert', condition: (activities) => countQty(activities, 'Core') >= 40 },
};

function countQty(activities, category) {
    return activities.filter(a => a.category === category).reduce((sum, a) => sum + (a.quantity || 0), 0);
}

/**
 * Checks and awards new badges to the student.
 * Should be called after an activity is added or updated.
 *
 * @param {string} studentId
 * @param {object} profile - Current profile object
 * @param {array} activities - Array of all student activities
 * @returns Array of newly earned badge names
 */
export async function checkAndAwardBadges(studentId, profile, activities) {
    try {
        // Get existing badges
        const { data: existingBadges, error: fetchError } = await supabase
            .from('student_badges')
            .select('badge_name')
            .eq('student_id', studentId);

        if (fetchError) {
            console.error("Error fetching badges:", fetchError);
            return [];
        }

        const earnedBadgeNames = new Set(existingBadges.map(b => b.badge_name));
        const newBadges = [];

        for (const key in BADGES) {
            const badge = BADGES[key];
            if (!earnedBadgeNames.has(badge.name)) {
                // Check if they meet condition
                // Pass profile and activities so condition functions can evaluate
                if (badge.condition(profile) || badge.condition(activities)) {
                    newBadges.push(badge.name);
                }
            }
        }

        if (newBadges.length > 0) {
            const inserts = newBadges.map(name => ({
                student_id: studentId,
                badge_name: name
            }));

            const { error: insertError } = await supabase
                .from('student_badges')
                .insert(inserts);

            if (insertError) {
                console.error("Error inserting new badges:", insertError);
                return [];
            }
            return newBadges; // Return newly earned badges to show a toast/notification
        }

        return [];
    } catch (err) {
        console.error("Badge generation failed:", err);
        return [];
    }
}

/**
 * Helper to update streak based on a new activity date.
 * Very simple logic: if activity date > last_activity_date + 1 day, reset.
 * If activity date == last_activity_date + 1 day, increment.
 * If activity date == last_activity_date, do nothing.
 */
export async function updateStreakOnNewActivity(studentId, profile, activityDateStr) {
    if (!profile) return;

    // We assume activityDateStr is "YYYY-MM-DD"
    const today = new Date(activityDateStr);
    today.setHours(0, 0, 0, 0);

    let { last_activity_date, current_streak, longest_streak } = profile;
    last_activity_date = last_activity_date ? new Date(last_activity_date) : null;
    if (last_activity_date) last_activity_date.setHours(0, 0, 0, 0);

    current_streak = current_streak || 0;
    longest_streak = longest_streak || 0;

    let updated = false;

    if (!last_activity_date) {
        // First activity ever
        current_streak = 1;
        last_activity_date = today;
        updated = true;
    } else {
        const diffTime = today - last_activity_date;
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) {
            // Consecutive day
            current_streak += 1;
            last_activity_date = today;
            updated = true;
        } else if (diffDays > 1) {
            // Streak broken
            current_streak = 1;
            last_activity_date = today;
            updated = true;
        } else if (diffDays < 0) {
            // Added past activity, ignore for streak calculation
        }
    }

    if (current_streak > longest_streak) {
        longest_streak = current_streak;
        updated = true;
    }

    if (updated) {
        // save to supabase
        const tzOffsetDate = new Date(today.getTime() - (today.getTimezoneOffset() * 60000)).toISOString().split('T')[0];
        await supabase
            .from('profiles')
            .update({
                current_streak,
                longest_streak,
                last_activity_date: tzOffsetDate
            })
            .eq('id', studentId);

        return { current_streak, longest_streak, last_activity_date: tzOffsetDate };
    }

    return null;
}
