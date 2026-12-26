// app.js — all interaction logic for Inside Your Head

/* ── State ───────────────────────────────────────────────── */
const responses = {};
let activeId = CHARS[0].id;
let isLoading = false;

/* ── Init ────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  buildParticles();
  buildTabs();

  document.getElementById('idea-input').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runEmotions();
    }
  });
});

/* ── Floating particles ──────────────────────────────────── */
function buildParticles() {
  const container = document.getElementById('particles');
  const colors = CHARS.map(ch => ch.color);

  for (let i = 0; i < 22; i++) {
    const el = document.createElement('div');
    el.className = 'particle';
    const color = colors[i % colors.length];
    const size  = 10 + Math.random() * 30;
    el.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      top: ${20 + Math.random() * 70}%;
      left: ${Math.random() * 100}%;
      --d: ${10 + Math.random() * 12}s;
      --delay: ${Math.random() * 8}s;
    `;
    container.appendChild(el);
  }
}

/* ── Build character tabs ────────────────────────────────── */
function buildTabs() {
  const row = document.getElementById('tabs-row');
  row.innerHTML = '';

  CHARS.forEach(ch => {
    const tab = document.createElement('div');
    tab.className = `tab${ch.id === activeId ? ' active' : ''}`;
    tab.id = `tab-${ch.id}`;
    tab.style.setProperty('--tc', ch.color);
    tab.onclick = () => switchTab(ch.id);
    tab.innerHTML = `
      <div class="tab-dot"></div>
      <div class="tab-avatar">${ch.svg}</div>
      <div class="tab-name">${ch.name}</div>
    `;
    row.appendChild(tab);
  });
}

/* ── Switch active tab ───────────────────────────────────── */
function switchTab(id) {
  activeId = id;

  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById(`tab-${id}`).classList.add('active');

  const ch = CHARS.find(c => c.id === id);
  updatePanel(ch, responses[id]);
  updatePanelTheme(ch);

  document.documentElement.style.setProperty('--active', ch.color);
}

/* ── Update panel glow / border ─────────────────────────── */
function updatePanelTheme(ch) {
  const panel = document.getElementById('panel');
  panel.style.borderColor = `${ch.color}44`;
  panel.style.boxShadow   = `0 0 40px ${ch.color}22, inset 0 0 60px ${ch.color}08`;

  document.getElementById('panel-glow').style.background =
    `radial-gradient(ellipse at 10% 50%, ${ch.color}18 0%, transparent 60%)`;
}

/* ── Render panel content ────────────────────────────────── */
function updatePanel(ch, resp) {
  let responseHtml;

  if (!resp) {
    responseHtml = `<div class="panel-response idle">click "Feel it" to hear what ${ch.name} thinks…</div>`;
  } else if (resp === 'loading') {
    responseHtml = `<div class="panel-response"><div class="ldots"><span></span><span></span><span></span></div></div>`;
  } else {
    responseHtml = `<div class="panel-response">${escHtml(resp)}</div>`;
  }

  document.getElementById('panel-inner').innerHTML = `
    <div class="panel-big-avatar ${ch.id}" style="filter:drop-shadow(0 8px 24px ${ch.color}66)">
      ${ch.svg}
    </div>
    <div class="panel-text-col">
      <div class="panel-char-name" style="color:${ch.color}">${ch.name}</div>
      <div class="panel-char-emotion">${ch.emotion}</div>
      ${responseHtml}
    </div>
  `;
}

/* ── Main: fetch all emotion responses ───────────────────── */
async function runEmotions() {
  const idea = document.getElementById('idea-input').value.trim();
  if (!idea || isLoading) return;

  isLoading = true;
  document.getElementById('go-btn').disabled = true;
  document.getElementById('reset-btn').classList.remove('show');

  Object.keys(responses).forEach(k => delete responses[k]);
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('loaded'));

  CHARS.forEach(ch => { responses[ch.id] = 'loading'; });

  document.getElementById('hq').classList.add('visible');
  const activeCh = CHARS.find(c => c.id === activeId);
  updatePanel(activeCh, 'loading');
  updatePanelTheme(activeCh);

  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: buildPrompt(idea) }),
    });

    const data = await res.json().catch(() => null);

    if (!data) {
      throw new Error(`The /api/chat backend isn't running (status ${res.status}). Use the Vercel site or "npm run dev", not Live Server.`);
    }
    if (!res.ok) throw new Error(data.error || `Server error ${res.status}`);

    const parsed = parseResponse(data.text);
    if (!parsed) throw new Error('Gemini sent an answer that could not be read.');

    CHARS.forEach((ch, i) => {
      setTimeout(() => {
        responses[ch.id] = String(parsed[ch.id] || '...');
        document.getElementById(`tab-${ch.id}`).classList.add('loaded');
        if (ch.id === activeId) updatePanel(ch, responses[ch.id]);
      }, i * 80);
    });

    setTimeout(() => {
      document.getElementById('reset-btn').classList.add('show');
      document.getElementById('go-btn').disabled = false;
      isLoading = false;
    }, CHARS.length * 80 + 300);

  } catch (err) {
    console.error('API error:', err);
    CHARS.forEach(ch => { responses[ch.id] = `Something went wrong: ${err.message}`; });
    const ac = CHARS.find(c => c.id === activeId);
    updatePanel(ac, responses[activeId]);
    document.getElementById('go-btn').disabled = false;
    isLoading = false;
  }
}

/* ── Build the prompt ────────────────────────────────────── */
function buildPrompt(idea) {
  return `The user has an idea or thought: "${idea}"

You are ALL 9 Inside Out 2 emotions responding at once. Each has a completely distinct voice.
Respond ONLY as a raw JSON object — no markdown, no backticks, no extra text:
{
  "joy": "...",
  "sadness": "...",
  "anger": "...",
  "fear": "...",
  "disgust": "...",
  "anxiety": "...",
  "envy": "...",
  "ennui": "...",
  "embarrass": "..."
}

- joy: excited, warm, over the top, 2-3 sentences
- sadness: soft, melancholic, trailing off, 2-3 sentences
- anger: direct, one word in CAPS, 2-3 sentences
- fear: stammers with "...", catastrophizes, 2-3 sentences
- disgust: sarcastic, high standards, 2 sentences
- anxiety: starts reasonable, spirals fast, 2-3 sentences
- envy: compares to something better, bitter, 1-2 sentences
- ennui: maximum flatness, possibly French, 1-2 sentences
- embarrass: gentle, mumbling, sweet, 2 sentences`;
}

/* ── Parse JSON ─────────────────────────────────────────── */
function parseResponse(raw) {
  if (!raw) return null;
  let cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) cleaned = match[0];

  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/* ── Reset ─────────────────────────────────────────────── */
function resetAll() {
  CHARS.forEach(ch => { delete responses[ch.id]; });
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('loaded'));
  document.getElementById('go-btn').disabled = false;
  document.getElementById('idea-input').value = '';
  document.getElementById('reset-btn').classList.remove('show');
  document.getElementById('hq').classList.remove('visible');
  isLoading = false;
}

/* ── Utility ───────────────────────────────────────────── */
function escHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
