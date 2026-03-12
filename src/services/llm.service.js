const https = require('https');

const MODEL = 'llama-3.1-8b-instant'; // Free Groq model

const SYSTEM_PROMPT = `You are a concise summarization assistant.
When given a text, summarize it in exactly 3-5 bullet points.
Each bullet point must be one clear sentence.
Format your response as plain bullet points starting with "• ".
Do not include any preamble, titles, or closing remarks — only the bullet points.`;

/**
 * Calls Groq API and returns a summary of the given text.
 * @param {string} text - The input text to summarize.
 * @returns {Promise<{ summary: string, model: string }>}
 */
const summarizeText = (text) => {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return reject(new Error('GROQ_API_KEY is not set in environment variables'));
    }

    const body = JSON.stringify({
      model: MODEL,
      max_tokens: 512,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user',   content: `Please summarize the following text:\n\n${text}` },
      ],
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);

          if (res.statusCode !== 200) {
            return reject(
              new Error(parsed?.error?.message || `Groq API error: ${res.statusCode}`)
            );
          }

          const summary = parsed?.choices?.[0]?.message?.content?.trim();
          if (!summary) return reject(new Error('Empty response from LLM'));

          resolve({ summary, model: MODEL });
        } catch {
          reject(new Error('Failed to parse LLM response'));
        }
      });
    });

    req.on('error', (err) => reject(new Error(`Network error: ${err.message}`)));
    req.write(body);
    req.end();
  });
};

module.exports = { summarizeText };