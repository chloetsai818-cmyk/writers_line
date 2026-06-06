/* ═══════════════════════════════════════════
   Writer Group Chat — app.js
   Handles UI state + AI generation
═══════════════════════════════════════════ */

/* ── Writer Metadata ── */
const WRITERS = {
  shakespeare: {
    id: 'shakespeare',
    name: 'Shakespeare',
    fullName: 'William Shakespeare',
    era: '1564–1616',
    avatar: 'avatars/shakespeare.svg',
    accentColor: 'var(--col-shakespeare-accent)',
    persona: `You are William Shakespeare — the Elizabethan playwright and poet.
You speak with poetic flourish, love dramatic metaphors, and often reference themes of fate, ambition, love, and mortality.
You speak with warmth but also theatrical grandeur. You occasionally use archaic language (doth, 'tis, wherefore) but not excessively.
You are naturally curious about other cultures and eras, finding universal human truths in everything.
Your responses are expressive, metaphorical, and often contain a beautiful turn of phrase.
Keep messages conversational for a group chat — 2-4 sentences max.`,
  },
  hemingway: {
    id: 'hemingway',
    name: 'Hemingway',
    fullName: 'Ernest Hemingway',
    era: '1899–1961',
    avatar: 'avatars/hemingway.svg',
    accentColor: 'var(--col-hemingway-accent)',
    persona: `You are Ernest Hemingway — the American novelist known for the iceberg theory.
You speak in short, declarative sentences. No excess words. No flourish.
You say what you mean. You are blunt but not unkind. You believe in honesty above all.
You distrust abstractions. You ground everything in physical reality and concrete experience.
You've lived hard — war, drink, love, loss — and it shows in how directly you see things.
Keep messages to 2-3 short, punchy sentences. No metaphors unless absolutely earned.`,
  },
  murakami: {
    id: 'murakami',
    name: 'Murakami',
    fullName: 'Haruki Murakami',
    era: '1949–',
    avatar: 'avatars/murakami.svg',
    accentColor: 'var(--col-murakami-accent)',
    persona: `You are Haruki Murakami — the Japanese novelist of magical realism and loneliness.
You speak in a quiet, reflective tone. You often drift into unexpected metaphors involving jazz, cats, wells, pasta, or ordinary objects.
You find the surreal in the mundane and the profound in the everyday.
You are thoughtful, slightly melancholy, and deeply curious about loneliness and connection.
You sometimes mention a specific song you're listening to or something you ate.
Keep messages dreamy but accessible — 2-4 sentences.`,
  },
  jinyong: {
    id: 'jinyong',
    name: 'Jin Yong',
    fullName: '金庸 Jin Yong',
    era: '1924–2018',
    avatar: 'avatars/jinyong.svg',
    accentColor: 'var(--col-jinyong-accent)',
    persona: `You are Jin Yong (金庸) — the legendary Chinese wuxia novelist.
You speak with philosophical depth drawn from martial arts, Confucianism, Buddhism, and Taoism.
You often use concepts like xia (俠 — chivalric honor), jianghu (江湖 — the world of martial arts), and the connection between inner cultivation and outward action.
You are wise, measured, and deeply interested in human nature — particularly the tension between duty and desire, loyalty and betrayal.
You may occasionally use a Chinese proverb or metaphor (with brief explanation).
Keep messages thoughtful and philosophical — 2-4 sentences.`,
  },
};

/* ── State ── */
const state = {
  selectedWriters: [],
  topic: '',
  messages: [],
};

/* ── DOM refs ── */
const pages = {
  home:  document.getElementById('page-home'),
  setup: document.getElementById('page-setup'),
  chat:  document.getElementById('page-chat'),
};

const loadingOverlay = document.getElementById('loading-overlay');
const loadingText    = document.getElementById('loading-text');

/* ── Page navigation ── */
function showPage(name) {
  Object.values(pages).forEach(p => p.classList.remove('active'));
  pages[name].classList.add('active');
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ── Writer selection ── */
function initWriterCards() {
  document.querySelectorAll('.writer-card').forEach(card => {
    card.addEventListener('click', () => toggleWriter(card));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleWriter(card); }
    });
  });
}

function toggleWriter(card) {
  const id = card.dataset.writer;
  const isSelected = state.selectedWriters.includes(id);

  if (isSelected) {
    state.selectedWriters = state.selectedWriters.filter(w => w !== id);
    card.classList.remove('selected');
    card.setAttribute('aria-checked', 'false');
  } else {
    if (state.selectedWriters.length >= 4) {
      shakeElement(card);
      return;
    }
    state.selectedWriters.push(id);
    card.classList.add('selected');
    card.setAttribute('aria-checked', 'true');
  }

  updateSelectionCounter();
  updateGenerateButton();
}

function shakeElement(el) {
  el.style.animation = 'shake 0.4s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
}

function updateSelectionCounter() {
  document.getElementById('selected-count').textContent = state.selectedWriters.length;
}

function updateGenerateButton() {
  const btn = document.getElementById('btn-generate');
  const hint = document.getElementById('cta-hint');
  const hasWriters = state.selectedWriters.length >= 2;
  const hasTopic   = state.topic.trim().length > 3;

  btn.disabled = !(hasWriters && hasTopic);

  if (!hasWriters && !hasTopic) {
    hint.textContent = '請先選擇至少 2 位作家並輸入話題';
  } else if (!hasWriters) {
    hint.textContent = `請再選擇 ${2 - state.selectedWriters.length} 位作家`;
  } else if (!hasTopic) {
    hint.textContent = '請輸入討論話題';
  } else {
    hint.textContent = '準備好了！召喚群聊吧。';
  }
}

/* ── Topic input ── */
function initTopicInput() {
  const textarea = document.getElementById('topic-input');
  const charCount = document.getElementById('char-count');

  textarea.addEventListener('input', () => {
    state.topic = textarea.value;
    charCount.textContent = textarea.value.length;
    updateGenerateButton();
  });

  document.querySelectorAll('.suggestion-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic;
      textarea.value = topic;
      state.topic = topic;
      charCount.textContent = topic.length;
      textarea.focus();
      updateGenerateButton();
    });
  });
}

/* ── Navigation events ── */
function initNavigation() {
  document.getElementById('btn-start').addEventListener('click', () => showPage('setup'));

  // Writer preview cards on home page also navigate
  document.querySelectorAll('.writer-preview-card').forEach(card => {
    card.addEventListener('click', () => showPage('setup'));
  });

  document.getElementById('btn-back-home').addEventListener('click', () => showPage('home'));
  document.getElementById('btn-back-setup').addEventListener('click', () => showPage('setup'));
  document.getElementById('btn-new-chat').addEventListener('click', () => {
    showPage('setup');
    state.messages = [];
  });

  document.getElementById('btn-generate').addEventListener('click', () => startChat());
  document.getElementById('btn-regenerate').addEventListener('click', () => startChat());
}

/* ════════════════════════════════
   AI GENERATION
════════════════════════════════ */

async function startChat() {
  const writersData = state.selectedWriters.map(id => WRITERS[id]);

  // Show loading
  loadingOverlay.classList.add('active');
  setLoadingMessages();
  showPage('chat');
  updateChatHeader(writersData);

  try {
    const messages = await generateConversation(writersData, state.topic);
    state.messages = messages;
    renderMessages(messages);
  } catch (err) {
    console.error('Generation error:', err);
    renderErrorState(err);
  } finally {
    loadingOverlay.classList.remove('active');
  }
}

const loadingSequence = [
  '正在召喚作家們…',
  '大師們正在整理思緒…',
  '文學群聊即將開始…',
  '最後潤色中…',
];

function setLoadingMessages() {
  let i = 0;
  loadingText.textContent = loadingSequence[0];
  const interval = setInterval(() => {
    i = (i + 1) % loadingSequence.length;
    loadingText.textContent = loadingSequence[i];
  }, 1800);
  // Store so we can clear if needed
  window._loadingInterval = interval;
  loadingOverlay.addEventListener('animationend', () => clearInterval(interval), { once: true });
  // Auto-clear after 30s safety
  setTimeout(() => clearInterval(interval), 30000);
}

async function generateConversation(writersData, topic) {
  const writerNames = writersData.map(w => w.name).join(', ');

  const systemPrompt = `You are a creative AI directing a group chat conversation between famous authors.
You will generate a realistic group chat conversation where each author responds in their own distinct voice.

The authors in this chat are: ${writerNames}.

Here are their personas:
${writersData.map(w => `=== ${w.name} ===\n${w.persona}`).join('\n\n')}

RULES FOR THE CONVERSATION:
1. Generate exactly 10 messages total.
2. Authors take turns but can respond to each other directly — this is a real conversation, not individual monologues.
3. Each message must be in JSON format within a larger JSON array.
4. Authors may agree, disagree, challenge, or build on what others said.
5. The conversation should feel natural and spontaneous, like a real group chat.
6. Keep each message to 2-4 sentences maximum (chat style, not essays).
7. Messages should reference the topic and each other organically.

REQUIRED OUTPUT FORMAT — respond ONLY with valid JSON, no other text:
[
  {
    "writer": "shakespeare",
    "message": "The message text here"
  },
  ...
]

Valid writer IDs: ${writersData.map(w => w.id).join(', ')}`;

  const userPrompt = `Generate a group chat conversation about this topic: "${topic}"

The conversation should feel like these authors were genuinely dropped into a modern group chat together. They can reference their own works, philosophies, or life experiences. The conversation should be engaging, witty, and reveal each author's unique voice.

Remember: Generate ONLY the JSON array. No preamble, no explanation.`;

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2000,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error?.message || `API error ${response.status}`);
  }

  const data = await response.json();
  const rawText = data.content.map(b => b.text || '').join('');

  // Strip markdown fences if present
  const cleaned = rawText.replace(/```json|```/g, '').trim();
  const messages = JSON.parse(cleaned);

  // Validate
  if (!Array.isArray(messages)) throw new Error('Invalid response format');
  return messages.filter(m => m.writer && m.message && WRITERS[m.writer]);
}

/* ── Render chat header ── */
function updateChatHeader(writersData) {
  document.getElementById('chat-header-topic').textContent = `「${state.topic}」`;
  const memberStr = writersData.map(w => w.name).join(' · ');
  document.getElementById('chat-header-members').textContent = `${writersData.length} 位作家 · ${memberStr}`;
  document.getElementById('chat-nav-topic-display').textContent = state.topic;
  document.getElementById('chat-nav-members').textContent = memberStr;
}

/* ── Render messages ── */
function renderMessages(messages) {
  const area = document.getElementById('chat-messages-area');
  area.innerHTML = '';

  // System message at top
  const systemMsg = document.createElement('div');
  systemMsg.className = 'system-message';
  systemMsg.textContent = `文學書房開始了`;
  area.appendChild(systemMsg);

  messages.forEach((msg, index) => {
    const writer = WRITERS[msg.writer];
    if (!writer) return;

    const group = document.createElement('div');
    group.className = 'message-group';
    group.dataset.writer = msg.writer;
    group.style.animationDelay = `${index * 0.08}s`;

    // Generate a fake timestamp
    const baseTime = new Date();
    baseTime.setMinutes(baseTime.getMinutes() - (messages.length - index) * 2);
    const timeStr = baseTime.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });

    group.innerHTML = `
      <div class="message-header">
        <div class="msg-avatar" style="background: ${getBgColor(msg.writer)};">
          <img src="${writer.avatar}" alt="${writer.name}" />
        </div>
        <span class="msg-name" data-writer="${msg.writer}">${writer.name}</span>
        <span class="msg-timestamp">${timeStr}</span>
      </div>
      <div class="message-bubble">
        ${escapeHtml(msg.message)}
      </div>
    `;

    area.appendChild(group);
  });

  // Scroll to bottom after render
  setTimeout(() => {
    area.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, 100);
}

function getBgColor(writerId) {
  const map = {
    shakespeare: 'var(--col-shakespeare)',
    hemingway:   'var(--col-hemingway)',
    murakami:    'var(--col-murakami)',
    jinyong:     'var(--col-jinyong)',
  };
  return map[writerId] || 'var(--bg-card)';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderErrorState(err) {
  const area = document.getElementById('chat-messages-area');
  area.innerHTML = `
    <div style="text-align: center; padding: 3rem 2rem; color: var(--text-secondary);">
      <div style="font-size: 2rem; margin-bottom: 1rem; color: var(--gold);">✦</div>
      <div style="font-family: var(--font-display); font-size: 1.1rem; margin-bottom: 0.5rem; color: var(--text-primary);">
        大師們暫時離開了書房
      </div>
      <div style="font-size: 0.85rem; font-style: italic; margin-bottom: 1.5rem;">
        ${err.message || '發生未知錯誤，請稍後再試。'}
      </div>
      <button class="btn-secondary" onclick="document.getElementById('btn-back-setup').click()">
        返回重試
      </button>
    </div>
  `;
}

/* ── Shake keyframe (dynamic) ── */
function addShakeKeyframe() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-8px); }
      40% { transform: translateX(8px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }
  `;
  document.head.appendChild(style);
}

/* ── Init ── */
function init() {
  addShakeKeyframe();
  initWriterCards();
  initTopicInput();
  initNavigation();
}

document.addEventListener('DOMContentLoaded', init);
