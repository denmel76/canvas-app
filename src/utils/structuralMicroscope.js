export const analyzeClaim = async (claim) => {
  const response = await fetch('http://45.133.210.218:5000/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ claim })
  });
  const data = await response.json();
  return parseXML(data.result);
};

const parseXML = (xml) => {
  const getTag = (tag) => {
    const m = xml.match(new RegExp(`<${tag}>(.*?)</${tag}>`, 's'));
    return m ? m[1].trim() : '';
  };
  return {
    context: getTag('context'),
    hypotheses: getTag('hypotheses'),
    analysis: getTag('analysis'),
    conclusion: getTag('conclusion'),
    confidence: parseInt(getTag('confidence')) || 0
  };
};
