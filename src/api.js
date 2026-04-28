export const generateViewsAPI = async (image) => {
  const res = await fetch('http://localhost:3001/generate-views', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image })
  });
  return res.json();
};

export const fitPartAPI = async (views, part) => {
  const res = await fetch('http://localhost:3001/fit-part', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ views, part })
  });
  return res.json();
};
