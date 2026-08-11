const { GoogleGenAI } = require("@google/genai");

let client = null;

const getClient = () => {
    if (client) return client;
    if (!process.env.GEMINI_API_KEY) {
        console.warn("[aiSummary] GEMINI_API_KEY not set — AI summaries will be skipped.");
        return null;
    }
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    return client;
};

// FR-17: plain-language incident summary, generated after an incident resolves.
// Fails silently (returns null) so a missing/invalid API key never breaks the
// core recovery flow — the incident still closes correctly either way.
const generateIncidentSummary = async (monitor, incident) => {
    const ai = getClient();
    if (!ai) return null;

    const durationMin = incident.duration ? Math.round(incident.duration / 60) : null;

    const prompt = `Write a brief, plain-language summary (2-3 sentences max) of this downtime incident, suitable for a public status page. Be factual and calm — do not speculate beyond the facts given, and do not add a greeting or sign-off.

Monitor name: ${monitor.name}
URL: ${monitor.url}
Cause: ${incident.cause}
Duration: ${durationMin !== null ? `${durationMin} minute(s)` : "still ongoing"}
Started at: ${incident.startedAt}
Resolved at: ${incident.resolvedAt || "N/A"}`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-3.5-flash-lite",
            contents: prompt,
        });

        const text = response.text?.trim();
        return text || null;
    } catch (err) {
        console.error("[aiSummary] generation failed:", err.message);
        return null;
    }
};

module.exports = { generateIncidentSummary };