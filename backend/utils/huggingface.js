exports.extractSkills = async (text) => {
  return text.split(" ").slice(0, 10);
};