const hf = require("../services/hfService");

const TARGET_ENTITY_GROUPS = new Set(["ORG", "MISC", "B-ORG", "B-MISC", "I-MISC"]);

const cleanToken = (token) => {
  if (!token) return "";
  return token
    .replace(/^##/, "")
    .replace(/\s+/g, " ")
    .replace(/^[^a-zA-Z0-9+.#-]+|[^a-zA-Z0-9+.#-]+$/g, "")
    .trim();
};

exports.extractSkills = async (text) => {
  const nerResult = await hf.tokenClassification({
    model: "dslim/bert-base-NER",
    inputs: text,
  });

  const extracted = Array.isArray(nerResult) ? nerResult : [];
  const seen = new Set();
  const cleanSkills = [];

  for (const entity of extracted) {
    if (!TARGET_ENTITY_GROUPS.has(entity?.entity_group)) continue;

    const skill = cleanToken(entity.word);
    if (!skill) continue;

    const key = skill.toLowerCase();
    if (seen.has(key)) continue;

    seen.add(key);
    cleanSkills.push(skill);
  }

  return { extracted, cleanSkills };
};