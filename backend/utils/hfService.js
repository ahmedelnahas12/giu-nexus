const axios = require('axios');

exports.extractSkills = async (bio) => {
    try {
    
        const response = await axios({
            method: 'post',
            url: 'https://api-inference.huggingface.co/models/facebook/bart-large-mnli',
            data: {
                inputs: bio,
                parameters: { 
                    candidate_labels: ["Python", "Data Science", "MongoDB", "Node.js", "Machine Learning"] 
                }
            },
            headers: { 
                'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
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