/**
 * Resume-Job Matching Algorithm (Frontend Intelligence)
 * No backend changes - pure client-side scoring
 */

/**
 * Extract and normalize keywords from text
 */
export const extractKeywords = (text) => {
    if (!text) return [];

    const commonWords = new Set([
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'up', 'about', 'into', 'through', 'during',
        'including', 'until', 'against', 'among', 'throughout', 'despite', 'towards',
        'upon', 'concerning', 'will', 'can', 'should', 'must', 'may', 'could',
    ]);

    // Clean and tokenize
    const normalized = text.toLowerCase()
        .replace(/<[^>]*>/g, ' ') // Remove HTML
        .replace(/[^\w\s+#.-]/g, ' ') // Keep alphanumeric, +, #, ., -
        .split(/\s+/)
        .filter(word => word.length > 2 && !commonWords.has(word));

    return [...new Set(normalized)]; // Unique only
};

/**
 * Calculate skill overlap percentage
 */
export const calculateSkillMatch = (userSkills, jobSkills) => {
    if (!userSkills.length || !jobSkills.length) return 0;

    const userSet = new Set(userSkills.map(s => s.toLowerCase()));
    const jobSet = new Set(jobSkills.map(s => s.toLowerCase()));

    let matches = 0;
    jobSet.forEach(skill => {
        if (userSet.has(skill)) matches++;
    });

    // Weight by job requirements
    return (matches / jobSet.size) * 100;
};

/**
 * Calculate title similarity using keyword overlap
 */
export const calculateTitleMatch = (userCareer, jobTitle) => {
    if (!userCareer || !jobTitle) return 0;

    const userWords = new Set(extractKeywords(userCareer));
    const jobWords = new Set(extractKeywords(jobTitle));

    if (jobWords.size === 0) return 0;

    let matches = 0;
    jobWords.forEach(word => {
        if (userWords.has(word)) matches++;
    });

    return (matches / jobWords.size) * 100;
};

/**
 * Calculate education level match
 */
export const calculateEducationMatch = (userEducation, jobDescription) => {
    if (!userEducation) return 50; // Neutral if no user education

    const userEd = userEducation.toLowerCase();
    const jobDesc = jobDescription ? jobDescription.toLowerCase() : '';

    const educationLevels = {
        'phd': 5,
        'doctorate': 5,
        'masters': 4,
        'master': 4,
        'mba': 4,
        'bachelors': 3,
        'bachelor': 3,
        'degree': 3,
        'diploma': 2,
        'certificate': 1,
    };

    // Get user's level
    let userLevel = 0;
    for (const [key, level] of Object.entries(educationLevels)) {
        if (userEd.includes(key)) {
            userLevel = Math.max(userLevel, level);
        }
    }

    // Get job's required level
    let jobLevel = 0;
    for (const [key, level] of Object.entries(educationLevels)) {
        if (jobDesc.includes(key)) {
            jobLevel = Math.max(jobLevel, level);
        }
    }

    if (jobLevel === 0) return 100; // No requirement mentioned
    if (userLevel >= jobLevel) return 100; // Meets or exceeds
    if (userLevel === jobLevel - 1) return 70; // Close match
    return 40; // Under-qualified
};

/**
 * Calculate experience level match
 */
export const calculateExperienceMatch = (userCareer, jobExperience) => {
    if (!jobExperience) return 100; // No requirement

    const jobExp = jobExperience.toLowerCase();
    const userCar = userCareer ? userCareer.toLowerCase() : '';

    // Extract years from job requirement
    const yearMatch = jobExp.match(/(\d+)\s*[-+]/);
    const requiredYears = yearMatch ? parseInt(yearMatch[1]) : null;

    // Detect level keywords
    const isEntry = jobExp.includes('entry') || jobExp.includes('junior') || jobExp.includes('0-2');
    const isMid = jobExp.includes('mid') || jobExp.includes('2-5') || jobExp.includes('3-5');
    const isSenior = jobExp.includes('senior') || jobExp.includes('5+') || jobExp.includes('lead');

    // Check if user mentions similar level
    const userIsEntry = userCar.includes('entry') || userCar.includes('junior') || userCar.includes('fresher');
    const userIsMid = userCar.includes('mid') || userCar.includes('intermediate');
    const userIsSenior = userCar.includes('senior') || userCar.includes('lead') || userCar.includes('architect');

    if (isEntry && userIsEntry) return 100;
    if (isMid && (userIsMid || userIsSenior)) return 100;
    if (isSenior && userIsSenior) return 100;
    if (isMid && userIsEntry) return 60; // Stretch role
    if (isEntry && (userIsMid || userIsSenior)) return 90; // Overqualified

    return 70; // Neutral
};

/**
 * Calculate location preference match
 */
export const calculateLocationMatch = (userLocation, jobLocation) => {
    if (!jobLocation) return 100; // No preference
    if (!userLocation) return 50; // Neutral

    const userLoc = userLocation.toLowerCase();
    const jobLoc = typeof jobLocation === 'string'
        ? jobLocation.toLowerCase()
        : (jobLocation.city || jobLocation.region || '').toLowerCase();

    // Remote work preference
    if (jobLoc.includes('remote') || jobLoc.includes('anywhere')) return 100;
    if (userLoc.includes('remote') && jobLoc.includes('remote')) return 100;

    // City/region match
    const userWords = new Set(userLoc.split(/\s+/));
    const jobWords = new Set(jobLoc.split(/\s+/));

    let matches = 0;
    jobWords.forEach(word => {
        if (userWords.has(word) && word.length > 2) matches++;
    });

    if (matches > 0) return 100;
    return 30; // Different location
};

/**
 * Main matching function - calculates overall score
 */
export const calculateJobMatch = (userProfile, job) => {
    if (!userProfile || !job) {
        return {
            score: 0,
            breakdown: {},
            matchedSkills: [],
            confidence: 'low',
        };
    }

    // Extract skills
    const userSkills = extractKeywords([
        userProfile.career || '',
        userProfile.education || '',
        userProfile.resumeText || '',
    ].join(' '));

    const jobSkills = extractKeywords([
        job.title || '',
        job.description || '',
        job.experience || '',
    ].join(' '));

    // Find matched skills
    const userSet = new Set(userSkills.map(s => s.toLowerCase()));
    const matchedSkills = jobSkills.filter(skill => userSet.has(skill.toLowerCase()));

    // Calculate component scores
    const skillScore = calculateSkillMatch(userSkills, jobSkills);
    const titleScore = calculateTitleMatch(userProfile.career, job.title);
    const educationScore = calculateEducationMatch(userProfile.education, job.description);
    const experienceScore = calculateExperienceMatch(userProfile.career, job.experience);
    const locationScore = calculateLocationMatch(userProfile.resumeText, job.location);

    // Weighted total (must sum to 100)
    const totalScore = Math.round(
        skillScore * 0.40 +        // 40%
        titleScore * 0.20 +        // 20%
        educationScore * 0.15 +    // 15%
        experienceScore * 0.15 +   // 15%
        locationScore * 0.10       // 10%
    );

    // Determine confidence level
    let confidence = 'low';
    if (totalScore >= 70) confidence = 'strong';
    else if (totalScore >= 40) confidence = 'medium';

    return {
        score: Math.min(100, Math.max(0, totalScore)),
        breakdown: {
            skills: Math.round(skillScore),
            title: Math.round(titleScore),
            education: Math.round(educationScore),
            experience: Math.round(experienceScore),
            location: Math.round(locationScore),
        },
        matchedSkills: matchedSkills.slice(0, 8), // Top 8
        confidence,
    };
};

/**
 * Get color for match score
 */
export const getMatchColor = (score) => {
    if (score >= 70) return { bg: 'bg-emerald-500', text: 'text-emerald-600', ring: 'ring-emerald-500' };
    if (score >= 40) return { bg: 'bg-amber-500', text: 'text-amber-600', ring: 'ring-amber-500' };
    return { bg: 'bg-red-500', text: 'text-red-600', ring: 'ring-red-500' };
};

/**
 * Get match label
 */
export const getMatchLabel = (confidence) => {
    const labels = {
        strong: 'Strong Match',
        medium: 'Medium Match',
        low: 'Low Match',
    };
    return labels[confidence] || 'Unknown';
};
