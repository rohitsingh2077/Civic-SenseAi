import { db } from "./sql.js";

export async function checkDbConnection() {
    try {
        await db.query("SELECT 1");
        console.log("SQL database connected successfully");
    } catch (err) {
        console.error("SQL connection failed:", err.message);
        throw err;
    }
}

// so app will start only aftr the sql is connected



/*
POST	/api/auth/login	Email/password sign-in; authenticate citizens and officers and enforce their roles.
POST	/api/auth/google	Google sign-in; accept a Firebase ID token if using Firebase Auth.
POST	/api/auth/register	Create an account if “Sign up” is intended to register rather than log in.
GET	/api/auth/me	Restore the signed-in user and their profile when the app loads.
POST	/api/auth/logout	End the session.
GET	/api/issues	Get issues for dashboard, feed, search, map, and admin views. Support filters such as status, category, q, sort order, and map bounds.
GET	/api/issues/:issueId	Get issue details, including comments, if not returned with the issue list.
POST	/api/issues	Submit an issue with its description, category, severity, location, and image.
PATCH	/api/issues/:issueId	Update issue status or other editable fields. Restrict status changes to authorized officers.
POST	/api/issues/:issueId/votes	Upvote an issue; prevent duplicate votes per user.
POST	/api/issues/:issueId/verifications	Verify an issue; prevent duplicate verifications per user.
POST	/api/issues/:issueId/comments	Add a comment to an issue. Return comments/counts in the issue detail or list response as needed.
GET	/api/analytics/overview	Dashboard and insights totals: open, in-progress, resolved, critical, and category counts.
GET	/api/analytics/trends	Weekly reported-versus-resolved chart data.
GET	/api/analytics/hotspots	Hotspot areas and issue counts for the Insights page.
GET	/api/leaderboard?period=	Leaderboard data for week, month, or all-time views.
GET	/api/forum/messages	Load community forum messages.
POST	/api/forum/messages	Post a forum message.
GET	/api/initiatives	Load community drives and initiatives.
POST	/api/initiatives/:initiativeId/join	Join a drive and record participation/XP.
POST	/api/announcements	Publish an official admin broadcast to the community.

*/