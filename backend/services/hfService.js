const { HfInference } = require("@huggingface/inference");

const HF_TOKEN = process.env.HF_TOKEN || process.env.HUGGINGFACE_API_KEY;
const HF_INFERENCE_URL = "https://router.huggingface.co/hf-inference";

const hf = new HfInference(HF_TOKEN, {
  endpointUrl: HF_INFERENCE_URL,
});

module.exports = hf;
