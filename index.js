require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

const API_KEY = process.env.GEMINI_API_KEY;

if (!API_KEY) {
  console.warn('Missing GEMINI_API_KEY in environment variables.');
}

async function callGemini(prompt, images = []) {
  if (!API_KEY) {
    throw new Error('Missing GEMINI_API_KEY');
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-image-preview:generateContent?key=${API_KEY}`;

  const parts = [{ text: prompt }];
  images.forEach((img) => {
    parts.push({ inlineData: { mimeType: 'image/png', data: img.split(',')[1] } });
  });

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
    })
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Gemini request failed (${res.status}): ${text}`);
  }

  const data = await res.json();
  const img = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!img) throw new Error('AI failed');

  return `data:image/png;base64,${img.inlineData.data}`;
}

app.post('/generate-views', async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: 'Missing image in request body' });
    }

    const views = ['Front 3/4', 'Rear 3/4', 'Side Profile', 'Top Down'];
    const result = {};

    for (const v of views) {
      result[v] = await callGemini(`Generate same car in ${v} view`, [image]);
    }

    return res.json(result);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.post('/fit-part', async (req, res) => {
  try {
    const { views, part } = req.body;
    if (!views || !part) {
      return res.status(400).json({ error: 'Missing views or part in request body' });
    }

    const result = {};

    for (const key in views) {
      result[key] = await callGemini('Install this part naturally on the car.', [views[key], part]);
    }

    return res.json(result);
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.listen(3001, () => console.log('Backend running on http://localhost:3001'));
