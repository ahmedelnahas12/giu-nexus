const hf = require('./hfService');

const extractSkillsFromBio = async (bio) => {
    try {
        const result = await hf.tokenClassification({
            model: "dslim/bert-base-NER",
            inputs: bio,
        });

        // 1. Extract entities
        let skills = result
            .filter(item =>
                item.entity_group === 'MISC' ||
                item.entity_group === 'ORG'
            )
            .map(item => item.word);

        // 2. Clean tokens
        skills = skills.map(skill =>
            skill.replace(/^##/, '').trim()
        );

        // 3. Remove junk (short words)
        skills = skills.filter(skill =>
            skill.length > 2 &&
            !/^[A-Z]{1,3}$/.test(skill) &&
            !/^[a-z]{1,3}$/.test(skill)
        );

        // 4. REMOVE bad fragments 
        const badFragments = ['Mon', 'goDB', 'zure', 'Dock'];
        skills = skills.filter(skill => !badFragments.includes(skill));

        // 5. MANUAL KEYWORD BOOST 
        const bioLower = bio.toLowerCase();

        if (bioLower.includes('react')) skills.push('React');
        if (bioLower.includes('node')) skills.push('Node.js');
        if (bioLower.includes('mongodb')) skills.push('MongoDB');
        if (bioLower.includes('express')) skills.push('Express');
        if (bioLower.includes('javascript')) skills.push('JavaScript');
        if (bioLower.includes('python')) skills.push('Python');

        // 6. Deduplicate
        const uniqueSkills = [...new Set(skills)];

        return uniqueSkills;

    } catch (error) {
        console.error("Skill extraction error:", error);
        return [];
    }
};

module.exports = extractSkillsFromBio;