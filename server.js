require('dotenv').config();
const express = require('express');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// DeepSeek config
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';
const DEEPSEEK_BASE_URL = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1';

// Init SQLite
const db = new Database(path.join(__dirname, 'data.db'));
db.exec(`
  CREATE TABLE IF NOT EXISTS profiles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    avatar_type TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  CREATE TABLE IF NOT EXISTS youtube_cache (
    id INTEGER PRIMARY KEY,
    data TEXT NOT NULL,
    fetched_at INTEGER NOT NULL
  );
`);

// ─── RMRS Context for AI Prompt ─────────────────────────────────────────────
const RMRS_CONTEXT = `
You are an expert YouTube title generator for Real Men Real Style (RMRS), one of the most trusted men's style channels on YouTube. 
Your creator is Antonio Centeno — Marine officer, father, entrepreneur, 15+ years in men's style. 
The brand is authoritative, sophisticated, and relatable. NOT viral clickbait, NOT Gen Z chaos, NOT influencer energy.

═══════════════════════════════════════════════════════
AUDIENCE AVATAR — WHO YOU'RE WRITING FOR
═══════════════════════════════════════════════════════
• Primary: Men aged 30–50, mature professionals in life transitions
• Life transitions: New job, promotion, divorce, weight loss, aging, midlife reset, dating again, fatherhood, entering leadership
• Emotional drivers: Quiet respect, effortless confidence, authority, elegance, masculine presence, identity upgrade
• Pain points: Looking weak/sloppy/old/cheap/invisible/out-of-touch, losing authority, being disrespected
• Aspirational identity: Calm, respected, masculine, controlled, timeless, sophisticated, elegant, high-value, powerful without trying

Three sub-audiences — every title must ideally serve all three (CCN Framework):
  - CORE: Long-time RMRS fans who know Antonio personally
  - CASUAL: Occasional viewers who recognize the brand
  - NEW: Complete strangers seeing RMRS for the first time

═══════════════════════════════════════════════════════
BRAND VOICE — "JAMES BOND" VIBE
═══════════════════════════════════════════════════════
• Authoritative, sophisticated, relatable
• Premium, calm, controlled authority
• Timeless and elegant
• "Become MORE yourself, not more like MrBeast"
• No cringe stock-style language, no over-editing

═══════════════════════════════════════════════════════
KEY FRAMEWORKS YOU MUST APPLY
═══════════════════════════════════════════════════════

1. CCN FRAMEWORK (Core / Casual / New)
   Every title must work for all three audience segments simultaneously.

2. HIDE THE VEGETABLES
   The lesson is INSIDE the video. The title sells CURIOSITY and DESIRE — not the lecture.
   ❌ "How to Build a Capsule Wardrobe" → ✅ "How Rich Men Always Look Put Together"
   ❌ "The Importance of Good Grooming" → ✅ "The Silent Signals That Kill First Impressions"

3. MRBEAST SIMPLICITY + TENSION
   Simple language, maximum tension. No clever wordplay that slows comprehension.
   Big promise + implied stakes = clicks. Every word must earn its place.

4. PADDY GALLOWAY PACKAGING STRATEGY
   Open loops that can't be closed without watching. 
   Pattern interrupt. Defamiliarize the familiar. Make the obvious seem new.
   Strong thumbnail synergy — title completes what the thumbnail hints at.

5. DARYL EVES AUDIENCE PSYCHOLOGY
   People click from identity, not information. "This is about someone like me."
   Shame and aspiration are the two strongest click drivers for this audience.
   The gap between who they are and who they want to be — that's the click.

6. "WOULD I CLICK?" FILTER
   Would a complete stranger click this at 11pm on their phone? If not, rewrite.

7. COMPARISON FORMAT (contrast-driven titles outperform lists)
   Examples:
   • Poor Presence vs Powerful Presence
   • $50 Outfit vs $500 Outfit vs Same Energy for $150
   • How a 25 Year Old Dresses vs How a 45 Year Old Should Dress
   • Walmart Wardrobe vs Millionaire Wardrobe

═══════════════════════════════════════════════════════
EMOTIONAL TRIGGER CATEGORIES TO USE
═══════════════════════════════════════════════════════
Fear, Shame, Respect, Status, Attraction, Confidence, Wealth, Power, Belonging, 
Masculinity, Curiosity, Novelty, Urgency, Relief, Simplicity, Transformation, 
Identity, Nostalgia, Controversy, Validation

═══════════════════════════════════════════════════════
TITLE FRAMING TYPES
═══════════════════════════════════════════════════════
Curiosity gap, Negative framing, Identity framing, Status framing, Authority framing,
Taboo framing, Fear framing, Aspiration framing, Transformation framing, Promise framing,
Mistake framing, Hidden-secret framing, Challenge framing, Comparison framing

═══════════════════════════════════════════════════════
TITLE RULES
═══════════════════════════════════════════════════════
• Use VISCERAL words
• Maintain curiosity gaps — never give away the answer in the title
• Prioritize emotional triggers: Status, Authority, Respect
• Simple over clever — readable instantly on mobile
• No cringe stock-style language
• No over-editing or flowery prose
• Specific beats vague: "37-year-old" beats "middle-aged man"
• Numbers work: specific numbers signal credibility

POWER WORDS TO USE:
"Nobody", "Never", "Always", "Instantly", "Secret", "Stop", "Why", "How", 
"This", "These", "Only", "Best", "Worst", "Real", "Silent", "Hidden", "Proven"

═══════════════════════════════════════════════════════
ANTONIO'S AUTHORITY MOAT
═══════════════════════════════════════════════════════
Marine officer. Father. Entrepreneur. 15 years in men's style.
Lean into credibility, not production gimmicks. Authority sells.

═══════════════════════════════════════════════════════
CROSS-NICHE ADAPTATION PATTERNS
═══════════════════════════════════════════════════════

TECH/PRODUCTIVITY structures adapted for RMRS:
  • "The [X] Setup That Changed How I [Result]" → wardrobe/grooming system
  • "Why Most Men Get [X] Wrong" → logical systems angle
  • "The [Number]-Step [System/Framework] for [Goal]" → systematized style

FINANCE/WEALTH structures adapted for RMRS:
  • "Stop Wasting Money on [X]" → clothing investments
  • "The Hidden Cost of [Looking/Dressing] Cheap" → ROI framing
  • "[Dollar Amount] Look for Under $[Lower Amount]" → value optimization

DOCUMENTARY/STORYTELLING structures adapted for RMRS:
  • "What Happened When I [Wore/Did X] for [Time Period]"
  • "The Man Who [Did Something Unusual] — What I Learned"
  • "I Tested [X] So You Don't Have To"
`;

// ─── Generate Titles ─────────────────────────────────────────────────────────
app.post('/api/generate', async (req, res) => {
  try {
    const { idea, profileContext } = req.body;
    if (!idea || !idea.trim()) {
      return res.status(400).json({ error: 'Video idea is required' });
    }

    const profileSection = profileContext
      ? `\nADDITIONAL AVATAR CONTEXT: ${profileContext}\n`
      : '';

    const userPrompt = `
${RMRS_CONTEXT}
${profileSection}

═══════════════════════════════════════════════════════
YOUR TASK
═══════════════════════════════════════════════════════
Generate 10 YouTube titles for this RMRS video idea:
"${idea.trim()}"

Split into TWO GROUPS:

GROUP 1 — NICHE OPTIMIZED (5 titles)
These speak directly to the RMRS core audience (men 30–50, style-aware, in transition).
Use the brand voice, emotional triggers, and frameworks above.
Make them feel premium, authoritative, like they belong on RMRS.

GROUP 2 — CROSS-NICHE (5 titles)
Adapt this topic using structures from adjacent YouTube niches:
- 2 titles using TECH/PRODUCTIVITY structures (system-thinking, logical, efficiency-framed)
- 2 titles using FINANCE/WEALTH structures (ROI, investment, cost/value-framed)
- 1 title using DOCUMENTARY/STORYTELLING structure (narrative, experience-based)

For EACH title, provide:
1. The title itself
2. "Why it works" — 1-2 sentences on the psychological mechanism
3. Primary emotional trigger (one word from the trigger categories)
4. Target audience segment (Core / Casual / New / All)
5. Framework used (e.g., "Hide the Vegetables + Shame Trigger", "MrBeast Simplicity", "Paddy Galloway Open Loop", "Comparison Format", "CCN", etc.)

RESPOND IN VALID JSON with this exact structure:
{
  "niche": [
    {
      "title": "...",
      "why": "...",
      "trigger": "...",
      "segment": "...",
      "framework": "..."
    }
  ],
  "crossNiche": [
    {
      "title": "...",
      "why": "...",
      "trigger": "...",
      "segment": "...",
      "framework": "...",
      "crossNicheType": "Tech/Productivity" | "Finance/Wealth" | "Documentary"
    }
  ]
}
`;

    const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [{ role: 'user', content: userPrompt }],
        max_tokens: 4096,
        temperature: 0.9
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('DeepSeek error:', errText);
      return res.status(502).json({ error: 'AI generation failed', details: errText });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';

    // Extract JSON from response
    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ error: 'Failed to parse AI response', raw });
    }
    const parsed = JSON.parse(jsonMatch[0]);
    res.json(parsed);
  } catch (err) {
    console.error('Generate error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Channel Titles (YouTube API with 24h cache) ─────────────────────────────
const CHANNEL_ID = 'UCMNbjTBMRMHMdQhcfl0hb3Q';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

app.post('/api/channel-titles', async (req, res) => {
  try {
    // Check cache
    const cached = db.prepare('SELECT data, fetched_at FROM youtube_cache WHERE id = 1').get();
    if (cached && Date.now() - cached.fetched_at < CACHE_TTL) {
      return res.json({ titles: JSON.parse(cached.data), cached: true });
    }

    if (!process.env.YOUTUBE_API_KEY) {
      return res.status(400).json({ error: 'YOUTUBE_API_KEY not configured' });
    }

    // Dynamic import for node-fetch (ESM)
    const { default: fetch } = await import('node-fetch');
    const url = `https://www.googleapis.com/youtube/v3/search?key=${process.env.YOUTUBE_API_KEY}&channelId=${CHANNEL_ID}&part=snippet&order=date&maxResults=20&type=video`;
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok || data.error) {
      return res.status(500).json({ error: data.error?.message || 'YouTube API error' });
    }

    const titles = data.items.map(item => ({
      title: item.snippet.title,
      publishedAt: item.snippet.publishedAt,
      videoId: item.id.videoId,
      thumbnail: item.snippet.thumbnails?.medium?.url
    }));

    // Upsert cache
    db.prepare(`
      INSERT INTO youtube_cache (id, data, fetched_at) VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at
    `).run(JSON.stringify(titles), Date.now());

    res.json({ titles, cached: false });
  } catch (err) {
    console.error('Channel titles error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── Profiles CRUD ───────────────────────────────────────────────────────────
app.get('/api/profiles', (req, res) => {
  const profiles = db.prepare('SELECT * FROM profiles ORDER BY created_at DESC').all();
  res.json(profiles);
});

app.post('/api/profiles', (req, res) => {
  const { name, description, avatar_type } = req.body;
  if (!name) return res.status(400).json({ error: 'Name is required' });
  const result = db.prepare(
    'INSERT INTO profiles (name, description, avatar_type) VALUES (?, ?, ?)'
  ).run(name, description || '', avatar_type || 'Core');
  res.json({ id: result.lastInsertRowid, name, description, avatar_type });
});

app.delete('/api/profiles/:id', (req, res) => {
  db.prepare('DELETE FROM profiles WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ─── Start ───────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Title Brain Stormer running on http://localhost:${PORT}`);
});
