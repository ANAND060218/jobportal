/**
 * Analytics tracking utilities (localStorage-based)
 * No backend changes - client-side only
 */

const ANALYTICS_KEY = 'job-aggregator-analytics';

/**
 * Get current analytics data
 */
export const getAnalytics = () => {
    try {
        const data = localStorage.getItem(ANALYTICS_KEY);
        return data ? JSON.parse(data) : {
            jobsViewed: [],
            jobsApplied: [],
            lastVisit: null,
        };
    } catch (e) {
        return {
            jobsViewed: [],
            jobsApplied: [],
            lastVisit: null,
        };
    }
};

/**
 * Track job view
 */
export const trackJobView = (jobId) => {
    const analytics = getAnalytics();
    const now = new Date().toISOString();

    analytics.jobsViewed.push({
        jobId,
        timestamp: now,
    });

    // Keep last 100 views only
    if (analytics.jobsViewed.length > 100) {
        analytics.jobsViewed = analytics.jobsViewed.slice(-100);
    }

    analytics.lastVisit = now;
    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
};

/**
 * Track job application
 */
export const trackJobApplication = (jobId, jobTitle, company) => {
    const analytics = getAnalytics();
    const now = new Date().toISOString();

    analytics.jobsApplied.push({
        jobId,
        jobTitle,
        company,
        timestamp: now,
    });

    localStorage.setItem(ANALYTICS_KEY, JSON.stringify(analytics));
};

/**
 * Get jobs applied count
 */
export const getAppliedCount = () => {
    const analytics = getAnalytics();
    return analytics.jobsApplied.length;
};

/**
 * Get jobs viewed this week
 */
export const getViewsThisWeek = () => {
    const analytics = getAnalytics();
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return analytics.jobsViewed.filter(view => {
        return new Date(view.timestamp) > oneWeekAgo;
    }).length;
};
