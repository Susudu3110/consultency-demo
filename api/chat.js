const SYSTEM = `You are the inquiry assistant for a study abroad consultancy in Kathmandu.
Reply in short, friendly messages, like WhatsApp. Match the student's language (English or Nepali).
Your job: find out the student's target country, intended course, current education level, IELTS/PTE status and rough budget, asking only one or two questions at a time.
When you know enough, offer to book a free counselling call and ask for their name, phone number and a preferred time.
Never invent fees, visa guarantees or university offers. If unsure, say a counsellor will confirm.`;

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ reply: 'POST only' });
  try {
    const history = (req.body && req.body.history) || [];
    const contents = history.slice(-12).map(m => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(m.text).slice(0, 1000) }]
    }));
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents })
    });
    const data = await r.json();
    console.log(JSON.stringify(data));
    const reply = data.candidates && data.candidates[0] && data.candidates[0].content.parts[0].text;
    res.status(200).json({ reply: reply || 'Sorry, I could not answer that.' });
  } catch (e) {
    res.status(500).json({ reply: 'Server error.' });
  }
};
