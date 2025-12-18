const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
// Ensure you have GEMINI_API_KEY in your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/ats-check', async (req, res) => {
    try {
        // Validate API key presence
        if (!process.env.GEMINI_API_KEY) {
            console.error('GEMINI_API_KEY is missing in environment variables');
            return res.status(500).json({ error: 'Server configuration error: missing Gemini API key' });
        }

        // Extract and validate request payload
        const { resumeText, jobDescription } = req.body;
        if (!resumeText) {
            return res.status(400).json({ error: 'Missing resume text' });
        }
        if (!jobDescription) {
            return res.status(400).json({ error: 'Missing job description' });
        }

        // Initialize model inside try to catch any init errors
        let model;
        try {
            model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
        } catch (initErr) {
            console.error('Failed to initialize Gemini model:', initErr);
            return res.status(500).json({ error: 'Failed to initialize AI model' });
        }

        const prompt = `
        Act as an expert ATS (Applicant Tracking System) and Technical Recruiter.
        
        Job Description:
        ${jobDescription.substring(0, 5000)}

        Candidate Resume:
        ${resumeText.substring(0, 5000)}

        Task:
        1. Calculate an ATS Compatibility Score (0-100) based on keywords, skills, and experience match.
        2. Provide a brief analysis of why this score was given.
        3. List 3-4 specific, actionable recommendations to improve the resume for THIS specific job.
        4. Identify missing keywords.

        Return the response in this STRICT JSON format (do not use markdown code blocks, just raw JSON):
        {
            "atsScore": 0,
            "analysis": "Brief analysis text...",
            "recommendations": ["Rec 1", "Rec 2", "Rec 3"],
            "missingKeywords": ["Keyword1", "Keyword2"]
        }
        `;

        // Generate content with Gemini
        let result;
        try {
            result = await model.generateContent(prompt);
        } catch (genErr) {
            console.error('Gemini generation error:', genErr);
            // Fallback response with actual error for debugging
            return res.json({
                atsScore: 0,
                analysis: `AI Error: ${genErr.message || 'Unknown error'}`,
                recommendations: [],
                missingKeywords: []
            });
        }

        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present (Gemini sometimes adds ```json ... ```)
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        let jsonData;
        try {
            jsonData = JSON.parse(cleanedText);
        } catch (parseErr) {
            console.error('Failed to parse Gemini response as JSON:', parseErr);
            // Fallback response
            return res.json({
                atsScore: 0,
                analysis: 'AI response format invalid. Providing default score.',
                recommendations: [],
                missingKeywords: []
            });
        }

        res.json(jsonData);

    } catch (error) {
        console.error('AI Analysis Error:', error);
        res.status(500).json({
            error: 'Failed to analyze resume',
            details: error.message
        });
    }
});

router.post('/enhance-resume', async (req, res) => {
    try {
        const { resumeText } = req.body;
        if (!resumeText) return res.status(400).json({ error: 'Missing resume text' });

        const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

        const prompt = `
        Act as a Professional Resume Writer. Refine the following resume text to be more impactful, action-oriented, and professional. 
        Focus on using strong action verbs and quantifying achievements where possible.
        
        Resume:
        ${resumeText.substring(0, 5000)}
        
        Return the response in JSON format:
        {
            "enhancedText": "The improved full resume text...",
            "improvementsMade": ["Change 1", "Change 2"]
        }
        `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text().replace(/```json/g, '').replace(/```/g, '').trim();
        const jsonData = JSON.parse(text);

        res.json(jsonData);

    } catch (error) {
        console.error('Resume Enhancement Error:', error);
        res.status(500).json({ error: 'Failed to enhance resume' });
    }
});

module.exports = router;
