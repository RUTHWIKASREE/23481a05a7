const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Utility function to detect patterns
function detectPatterns(text) {
    return {
        email: text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g),
        phone: text.match(/\b\d{10}\b/g),
        aadhaar: text.match(/\b\d{12}\b/g),
        creditCard: text.match(/\b\d{16}\b/g),
        password: text.match(/\b(pass(word)?|pwd)\s*[:=]?\s*\S+/gi),
        bankAccount: text.match(/\b\d{9,18}\b/g),
        url: text.match(/https?:\/\/[^\s]+/g)
    };
}

// Risk scoring logic
function calculateRisk(data, context) {
    let score = 0;

    if (data.email) score += 20;
    if (data.phone) score += 25;
    if (data.aadhaar) score += 40;
    if (data.creditCard) score += 50;
    if (data.password) score += 60;
    if (data.bankAccount) score += 35;

    // Context adjustment
    if (context === "Job Application") score *= 0.9;
    if (context === "Academic") score *= 0.7;
    if (context === "Social Media") score *= 1.2;

    return Math.min(Math.round(score), 100);
}

// Suggestions generator
function generateSuggestions(data) {
    let suggestions = [];

    if (data.email) suggestions.push("Avoid sharing email publicly");
    if (data.phone) suggestions.push("Remove or mask phone number");
    if (data.aadhaar) suggestions.push("Never share Aadhaar number");
    if (data.creditCard) suggestions.push("Do not expose credit card details");
    if (data.password) suggestions.push("Never share passwords");
    if (data.bankAccount) suggestions.push("Hide bank account numbers");
    if (data.url) suggestions.push("Be careful with external links");

    return suggestions;
}

// API endpoint
app.post("/analyze", (req, res) => {
    const { text, context } = req.body;

    if (!text) {
        return res.status(400).json({ error: "Text is required" });
    }

    const detected = detectPatterns(text);
    const riskScore = calculateRisk(detected, context);
    const suggestions = generateSuggestions(detected);

    let level = "Low";
    if (riskScore > 70) level = "High";
    else if (riskScore > 40) level = "Medium";

    // Flatten detected data
    let sensitiveData = [];
    Object.keys(detected).forEach(key => {
        if (detected[key]) {
            sensitiveData.push({
                type: key,
                values: detected[key]
            });
        }
    });

    res.json({
        success: true,
        context,
        riskScore,
        level,
        sensitiveData,
        suggestions,
        timestamp: new Date()
    });
});

// Health check
app.get("/", (req, res) => {
    res.send("Privacy Risk Analyzer API Running 🚀");
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

