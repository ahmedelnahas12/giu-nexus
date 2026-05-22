const axios = require('axios');

const HF_TOKEN = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;
const HF_INFERENCE_URL = "https://router.huggingface.co/hf-inference";

exports.extractSkills = async (bio) => {
    try {
    
        const response = await axios({
            method: 'post',
            url: `${HF_INFERENCE_URL}/models/facebook/bart-large-mnli`,
            data: {
                inputs: bio,
                parameters: { 
                    candidate_labels: ["Python", "Data Science", "MongoDB", "Node.js", "Machine Learning"] 
                }
            },
            headers: { 
                'Authorization': `Bearer ${HF_TOKEN}`,
                'Content-Type': 'application/json'
            }
        });

        const labels = response.data.labels || [];
        const scores = response.data.scores || [];
        return labels.filter((_, i) => scores[i] > 0.4);

    } catch (error) {
        
        console.error("HF API Detail:", error.response ? error.response.data : error.message);
        return ["Python", "Backend Development"]; 
    }
};

const JOB_CATEGORIES = [
    "Frontend",
    "Backend",
    "AI/ML",
    "DevOps",
    "Data Engineering",
    "Other",
];

exports.classifyJobCategory = async (description) => {
    const text = (description || "").trim();
    if (!text) return "Other";

    try {
        const response = await axios({
            method: "post",
            url: `${HF_INFERENCE_URL}/models/facebook/bart-large-mnli`,
            data: {
                inputs: text.slice(0, 2000),
                parameters: { candidate_labels: JOB_CATEGORIES },
            },
            headers: {
                Authorization: `Bearer ${HF_TOKEN}`,
                "Content-Type": "application/json",
            },
        });

        const label = response.data?.labels?.[0];
        return JOB_CATEGORIES.includes(label) ? label : "Other";
    } catch (error) {
        console.error("HF category error:", error.response ? error.response.data : error.message);
        return "Other";
    }
};
