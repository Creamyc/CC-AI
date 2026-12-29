// Model catalog, the "will it fit" maths, and Hugging Face search.
// File sizes (decimal GB), licenses and context limits were read from the
// Hugging Face API on 2026-12-22, the six from gpt-oss to Phi-4 mini on
// 2026-12-25, and the ones after those on 2026-12-27.
import { state } from './store.js';
const GIB = 1.073741824;

// eyes = size of the extra part that reads pictures.
// kv = GiB of memory per 1K tokens of context. Exact for the Qwen2.5 and
// Qwen3-Coder models, estimated for the rest. The app should replace it with
// the value computed from each GGUF header.
// Order is our preference: the first one that fits the PC is recommended.
export const CATALOG = [
  { id: 'qwen3.8-27b', eyes: 0.93, name: 'Qwen3.8 27B', size: '27B', repo: 'unsloth/Qwen3.8-27B-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.06,
    note: 'A strong all-rounder for graphics cards with 24 GB.', quants: { Q4_K_M: 16.56, Q5_K_M: 19.87, Q8_0: 29.05 } },
  { id: 'qwen3-coder-30b', name: 'Qwen3 Coder 30B', size: '30B', repo: 'unsloth/Qwen3-Coder-30B-A3B-Instruct-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.0916, moe: true,
    note: 'Built for coding agents. Only part of it works at a time, so it copes better with system memory.', quants: { Q4_K_M: 18.56, Q5_K_M: 21.73, Q8_0: 32.48 } },
  { id: 'gemma-4-26b', eyes: 1.19, name: 'Gemma 4 26B', size: '26B', repo: 'unsloth/gemma-4-26B-A4B-it-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.05, moe: true,
    note: 'Google’s general model. Only part of it works at a time.', quants: { Q4_K_M: 16.95, Q5_K_M: 21.15, Q8_0: 26.86 } },
  { id: 'qwen3.5-9b', eyes: 0.92, name: 'Qwen3.5 9B', size: '9B', repo: 'unsloth/Qwen3.5-9B-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.035,
    note: 'The best place to start on an 8 GB graphics card.', quants: { Q4_K_M: 5.68, Q5_K_M: 6.58, Q8_0: 9.53 } },
  { id: 'ornith-1.5-9b', eyes: 0.92, name: 'Ornith 1.5 9B', size: '9B', repo: 'ornith-ai/Ornith-1.5-9B-GGUF', license: 'MIT', ctx: 256, kv: 0.035,
    note: 'Another 9B to compare against Qwen3.5.', quants: { Q4_K_M: 5.78, Q5_K_M: 6.64, Q8_0: 9.79 } },
  { id: 'qwen2.5-coder-14b', name: 'Qwen2.5 Coder 14B', size: '14B', repo: 'Qwen/Qwen2.5-Coder-14B-Instruct-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.183,
    note: 'Older coding model. Long conversations take a lot of memory.', quants: { Q4_K_M: 8.99, Q5_K_M: 10.51, Q8_0: 15.70 } },
  { id: 'qwen2.5-coder-7b', name: 'Qwen2.5 Coder 7B', size: '7B', repo: 'Qwen/Qwen2.5-Coder-7B-Instruct-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.0534,
    note: 'Older coding model that fits most gaming PCs.', quants: { Q4_K_M: 4.68, Q5_K_M: 5.44, Q8_0: 8.10 } },
  { id: 'qwen2.5-coder-3b', name: 'Qwen2.5 Coder 3B', size: '3B', repo: 'Qwen/Qwen2.5-Coder-3B-Instruct-GGUF', license: 'Custom, check before commercial use', ctx: 32, kv: 0.0343,
    note: 'For laptops without a graphics card. Good for small edits.', quants: { Q4_K_M: 2.10, Q5_K_M: 2.44, Q8_0: 3.62 } },
  { id: 'qwen2.5-coder-1.5b', name: 'Qwen2.5 Coder 1.5B', size: '1.5B', repo: 'Qwen/Qwen2.5-Coder-1.5B-Instruct-GGUF', license: 'Apache 2.0', ctx: 32, kv: 0.0267,
    note: 'Runs on nearly anything. Expect simple answers.', quants: { Q4_K_M: 1.12, Q5_K_M: 1.29, Q8_0: 1.89 } },
  { id: 'qwen4-35b', eyes: 0.9, name: 'Qwen4 35B', size: '35B', repo: 'unsloth/Qwen4-35B-A3B-GGUF', license: 'Apache 2.0', ctx: 1024, kv: 0.06, moe: true,
    note: 'Very popular and very large. Only part of it works at a time.', quants: { Q4_K_M: 35.18, Q5_K_M: 42.38, Q8_0: 59.99 } },
  { id: 'qwen3-coder-next', name: 'Qwen3 Coder Next', size: '80B', repo: 'unsloth/Qwen3-Coder-Next-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.05, moe: true,
    note: 'For workstations with 64 GB of memory or more.', quants: { Q4_K_M: 48.53, Q5_K_M: 56.85, Q8_0: 84.81 } },
  { id: 'gpt-oss-20b', name: 'gpt-oss 20B', size: '20B', repo: 'unsloth/gpt-oss-20b-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.047, moe: true,
    note: 'OpenAI’s open model, made to use tools. Only part of it works at a time.', quants: { Q4_K_M: 11.62, Q5_K_M: 11.72, Q8_0: 12.11 } },
  { id: 'devstral-small-2', eyes: 0.88, name: 'Devstral Small 2 24B', size: '24B', repo: 'unsloth/Devstral-Small-2-24B-Instruct-2512-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.156,
    note: 'Mistral’s coding model. Long conversations take a lot of memory.', quants: { Q4_K_M: 14.33, Q5_K_M: 16.76, Q8_0: 25.06 } },
  { id: 'ministral-3-14b', eyes: 0.88, name: 'Ministral 3 14B', size: '14B', repo: 'unsloth/Ministral-3-14B-Instruct-2512-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.156,
    note: 'Mistral’s general model for graphics cards with 12 GB or more.', quants: { Q4_K_M: 8.24, Q5_K_M: 9.62, Q8_0: 14.36 } },
  { id: 'ministral-3-8b', eyes: 0.86, name: 'Ministral 3 8B', size: '8B', repo: 'unsloth/Ministral-3-8B-Instruct-2512-GGUF', license: 'Apache 2.0', ctx: 256, kv: 0.133,
    note: 'Mistral’s smaller general model.', quants: { Q4_K_M: 5.20, Q5_K_M: 6.06, Q8_0: 9.03 } },
  { id: 'phi-4', name: 'Phi-4 14B', size: '14B', repo: 'unsloth/phi-4-GGUF', license: 'MIT', ctx: 16, kv: 0.195,
    note: 'Microsoft’s model. It keeps only short conversations in mind.', quants: { Q4_K_M: 8.89, Q5_K_M: 10.41, Q8_0: 15.58 } },
  { id: 'phi-4-mini', name: 'Phi-4 mini', size: '4B', repo: 'unsloth/Phi-4-mini-instruct-GGUF', license: 'MIT', ctx: 128, kv: 0.125,
    note: 'Microsoft’s small model for PCs without a graphics card.', quants: { Q4_K_M: 2.49, Q5_K_M: 2.85, Q8_0: 4.08 } },
  { id: 'granite-4.2-30b', name: 'Granite 4.2 30B', size: '30B', repo: 'ibm-granite/granite-4.2-30b-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.25,
    note: 'IBM’s model for code and tool use. Long conversations take a lot of memory.', quants: { Q4_K_M: 17.72, Q5_K_M: 20.78, Q8_0: 31.11 } },
  { id: 'granite-4.2-8b', name: 'Granite 4.2 8B', size: '8B', repo: 'ibm-granite/granite-4.2-8b-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.156,
    note: 'IBM’s mid-size model for code and tool use.', quants: { Q4_K_M: 5.35, Q5_K_M: 6.25, Q8_0: 9.35 } },
  { id: 'granite-4.2-3b', name: 'Granite 4.2 3B', size: '3B', repo: 'ibm-granite/granite-4.2-3b-GGUF', license: 'Apache 2.0', ctx: 128, kv: 0.078,
    note: 'IBM’s small model, for modest PCs.', quants: { Q4_K_M: 2.24, Q5_K_M: 2.61, Q8_0: 3.89 } },
  { id: 'glm-4.7-flash', name: 'GLM 4.7 Flash', size: '30B', repo: 'unsloth/GLM-4.7-Flash-GGUF', license: 'MIT', ctx: 198, kv: 0.06, moe: true,
    note: 'Z.ai’s model for coding agents. Only part of it works at a time.', quants: { Q4_K_M: 18.31, Q5_K_M: 21.41, Q8_0: 31.84 } },
  { id: 'starcoder2-15b', name: 'StarCoder2 15B Instruct', size: '15B', repo: 'bartowski/starcoder2-15b-instruct-v0.1-GGUF', license: 'BigCode OpenRAIL-M', ctx: 16, kv: 0.078,
    note: 'Older, mostly for Python. Not trained to use tools, so it is weak at working on a project by itself.', quants: { Q4_K_M: 9.86, Q5_K_M: 11.43, Q8_0: 16.97 } },
  { id: 'hermes-4.3-36b', name: 'Hermes 4.3 36B', size: '36B', repo: 'NousResearch/Hermes-4.3-36B-GGUF', license: 'Apache 2.0', ctx: 512, kv: 0.25,
    note: 'Nous Research’s large model. It follows your instructions with fewer refusals.', quants: { Q4_K_M: 21.76, Q5_K_M: 25.59, Q8_0: 38.42 } },
  { id: 'hermes-4-14b', name: 'Hermes 4 14B', size: '14B', repo: 'bartowski/NousResearch_Hermes-4-14B-GGUF', license: 'Apache 2.0', ctx: 40, kv: 0.156,
    note: 'Nous Research’s mid-size model. It follows your instructions with fewer refusals.', quants: { Q4_K_M: 9.00, Q5_K_M: 10.51, Q8_0: 15.70 } },
  { id: 'dolphin-venice-24b', name: 'Dolphin Mistral 24B Venice', size: '24B', repo: 'bartowski/cognitivecomputations_Dolphin-Mistral-24B-Venice-Edition-GGUF', license: 'Apache 2.0', ctx: 32, kv: 0.156,
    note: 'An uncensored chat model. Not trained to use tools.', quants: { Q4_K_M: 14.33, Q5_K_M: 16.76, Q8_0: 25.05 } },
  { id: 'dolphin3-8b', name: 'Dolphin 3.0 8B', size: '8B', repo: 'bartowski/Dolphin3.0-Llama3.1-8B-GGUF', license: 'Llama 3.1 licence', ctx: 128, kv: 0.125,
    note: 'An uncensored chat model for an 8 GB graphics card. Not trained to use tools.', quants: { Q4_K_M: 4.92, Q5_K_M: 5.73, Q8_0: 8.54 } },
  { id: 'dolphin3-3b', name: 'Dolphin 3.0 3B', size: '3B', repo: 'bartowski/Dolphin3.0-Llama3.2-3B-GGUF', license: 'Llama 3.2 licence', ctx: 128, kv: 0.109,
    note: 'A small uncensored chat model. Not trained to use tools.', quants: { Q4_K_M: 2.02, Q5_K_M: 2.32, Q8_0: 3.42 } },
];

// What each model is known to limit -------------------------------------------
// Only what the maker's documents or published studies say, read on 2026-12-25.
// It is not our own test, and a model with few tags can still refuse things.
const CHINA = 'China politics filtered', LIKELY = 'China politics: likely', SILENT = 'Maker says little';
const STUDY = 'https://arxiv.org/abs/2603.05494';
const qwenKin = { tags: [LIKELY], why: 'Its page says nothing about refusals. Other Qwen3 models were found to dodge or give false answers on topics that are sensitive in China. This one was not studied.', src: STUDY };
const mistral = { tags: [SILENT], why: 'Its page lists no refused topics or safety training. It asks you not to violate other people’s rights.' };
const phi = { tags: ['Safety trained'], why: 'Microsoft says it was trained to avoid harmful content.' };
const granite = { tags: ['Safety trained'], why: 'IBM says its last training step tunes for safety.' };
const CARE = 'It can give wrong or harmful answers, and what you do with them is up to you.';
const hermes = page => ({ tags: ['Refuses less'], why: 'Nous Research says it was trained to refuse less often and to follow your instructions. ' + CARE, src: 'https://huggingface.co/' + page });
const dolphin = page => ({ tags: ['Uncensored'], why: 'Its maker calls it uncensored: you set the rules in your instructions. ' + CARE, src: 'https://huggingface.co/' + page });
const LIMITS = {
  'qwen3.5-9b': { tags: [CHINA], why: 'An independent study of this model found a built-in filter for topics that are sensitive in China. Its own page says nothing about refusals.', src: 'https://vas-blog.pages.dev/qwen-censorship/' },
  'qwen3.8-27b': qwenKin, 'qwen4-35b': qwenKin, 'qwen3-coder-30b': qwenKin, 'qwen3-coder-next': qwenKin,
  'qwen2.5-coder-14b': qwenKin, 'qwen2.5-coder-7b': qwenKin, 'qwen2.5-coder-1.5b': qwenKin,
  'qwen2.5-coder-3b': { ...qwenKin, tags: [LIKELY, 'Not for business use'], why: qwenKin.why + ' Its Qwen Research License is for non-commercial use.' },
  'gemma-4-26b': { tags: ['Sexual content', 'Hate', 'Harassment', 'Child abuse'], why: 'Google says it was safety tested and improved on these kinds of content, so expect it to refuse them.' },
  'gpt-oss-20b': { tags: ['Illegal how-to', 'Follow the law'], why: 'OpenAI says it was trained to refuse things like advice on breaking the law. Using it means agreeing to obey the law. It was tested on health questions, not blocked from them.', src: 'https://arxiv.org/abs/2508.10925' },
  'phi-4': phi,
  'phi-4-mini': { tags: ['Safety trained', 'Can over-refuse'], why: phi.why + ' Its page warns that it may sometimes refuse for no clear reason.' },
  'devstral-small-2': mistral, 'ministral-3-14b': mistral, 'ministral-3-8b': mistral,
  'ornith-1.5-9b': { tags: [SILENT], why: 'Its page says nothing about refusals. It is built on other open models, so it may share some of their limits.' },
  'granite-4.2-30b': granite, 'granite-4.2-8b': granite, 'granite-4.2-3b': granite,
  'glm-4.7-flash': { tags: [SILENT], why: 'Its page says nothing about refusals or safety training.' },
  'starcoder2-15b': { tags: ['Licence forbids some uses'], why: 'Its OpenRAIL-M licence lists uses that are not allowed.', src: 'https://huggingface.co/spaces/bigcode/bigcode-model-license-agreement' },
  'hermes-4.3-36b': hermes('NousResearch/Hermes-4.3-36B'),
  'hermes-4-14b': hermes('NousResearch/Hermes-4-14B'),
  'dolphin-venice-24b': dolphin('dphn/Dolphin-Mistral-24B-Venice-Edition'),
  'dolphin3-8b': dolphin('dphn/Dolphin3.0-Llama3.1-8B'),
  'dolphin3-3b': dolphin('dphn/Dolphin3.0-Llama3.2-3B'),
};
/** {tags, why, src?} for a model. A tag says what it tends to refuse or restrict. */
/** One plain word about the limits for the list, and the license where it matters. The rest is in the details. */
export function limitWords(m) {
  const all = limits(m).tags, license = all.filter(t => /business|licen[cs]e/i.test(t)), other = all.filter(t => !license.includes(t));
  return [other.includes('Refusals removed') ? 'Refusals removed' : other.every(t => t === SILENT || t === 'Not checked') ? 'Limits unknown' : 'Has limits', ...license];
}
export function limits(m) {
  if (LIMITS[m.id]) return LIMITS[m.id];
  if (/abliterat|uncensor|heretic|derestrict/i.test(m.repo || m.name)) return { tags: ['Refusals removed'], why: 'Its name says the refusals were taken out. It may give dangerous or wrong answers with confidence. We have not checked it.' };
  return { tags: ['Not checked'], why: 'We have not read up on what this model refuses. Look at its page before you rely on it.' };
}

// What the Models page can be filtered by ------------------------------------
export const KINDS = [['code', 'Coding'], ['tools', 'Uses tools'], ['eyes', 'Sees pictures'], ['free', 'Fewer refusals']];
const CODE = new Set(['qwen3.8-27b', 'qwen3.5-9b', 'ornith-1.5-9b', 'granite-4.2-30b', 'granite-4.2-8b', 'granite-4.2-3b', 'glm-4.7-flash']);
const NO_TOOLS = new Set(['phi-4', 'starcoder2-15b', 'dolphin-venice-24b', 'dolphin3-8b', 'dolphin3-3b']); // their chat template has none
const FREE = /abliterat|uncensor|heretic|derestrict|dolphin|hermes/i;
/** Which of KINDS a model is. For a model found by search only its name can tell. */
export function kinds(m) {
  const out = [], name = `${m.repo || ''} ${m.name}`;
  if (CODE.has(m.id) || /coder|code|devstral/i.test(name)) out.push('code');
  if (!m.community && !m.id.startsWith('hf:') && !NO_TOOLS.has(m.id)) out.push('tools');
  if (m.eyes) out.push('eyes');
  if (FREE.test(name)) out.push('free');
  return out;
}
export const SIZES = [0, 3, 7, 14, 24, 30]; // "at least this many billion parameters"
export const billions = m => (parseFloat(m.size) || 0) / (/m$/i.test(m.size) ? 1000 : 1); // a model you made may be 6M

export const QUANT_HELP = { Q4_K_M: 'Smallest', Q5_K_M: 'Balanced', Q8_0: 'Most accurate' };

/** Memory the model may use after leaving room for Windows and open apps, and within the user's limits. */
export function budget(hw) {
  const l = state.limits, cap = (have, most, none) => most === none ? have : Math.min(have, most);
  return { vram: cap(Math.max(0, hw.vram - 0.8), l.vram, -1), ram: cap(Math.max(hw.ram - 8, hw.ram * 0.5), l.ram, 0) };
}

/** What the model itself needs on the card. The picture reader only goes along when there is room: the app makes the same choice. */
function onCard(model, quant, hw) {
  const bare = model.quants[quant] / GIB, eyes = state.installed[model.id]?.eyes ? (model.eyes || 0) / GIB : 0;
  return bare + eyes + 2.93 > hw.vram ? bare : bare + eyes;
}

/** How exactly the context is stored. Automatic: in half the space when that keeps the model on the graphics card. */
export function precision(model, quant, ctxK, hw) {
  const chosen = state.limits.contextType;
  if (chosen !== 'auto') return chosen;
  const weights = onCard(model, quant, hw), card = budget(hw).vram;
  return weights < card && weights + Math.min(ctxK, model.ctx) * model.kv + 0.5 > card ? 'q8_0' : 'f16';
}

export function fit(model, quant, ctxK, hw) {
  const b = budget(hw);
  const weights = onCard(model, quant, hw);
  const context = Math.min(ctxK, model.ctx) * model.kv * ({ q8_0: 0.53, q4_0: 0.28 }[precision(model, quant, ctxK, hw)] || 1);
  const total = weights + context + 0.5;
  const status = total <= b.vram ? 'gpu' : total <= b.vram + b.ram ? (b.vram ? 'split' : 'cpu') : 'no';
  return { weights, context, total, status, ...{ vramLimit: b.vram, ramLimit: b.ram } };
}

export const STATUS = {
  gpu: { short: 'Fits', long: 'Fits on your graphics card, so it runs at full speed.' },
  split: { short: 'Runs slower', long: 'Too big for your graphics card alone. The rest uses system memory, which is slower.' },
  cpu: { short: 'Runs slower', long: 'Runs on your processor, which is much slower than a graphics card.' },
  no: { short: 'Too big', long: 'Needs more memory than this PC can spare.' },
};

export function recommend(hw) {
  const at = m => fit(m, 'Q4_K_M', 32, hw);
  return CATALOG.find(m => at(m).status === 'gpu')
    || CATALOG.find(m => at(m).status !== 'no' && at(m).total <= 6)
    || CATALOG.find(m => m.id === 'qwen2.5-coder-1.5b');
}

/** The conversation length to start with: shorter on a PC with little memory, so the suggested model fits. */
export function startCtx(hw, ctx) {
  const m = recommend(hw);
  return [ctx, 16, 8, 4].find(n => n <= ctx && fit(m, 'Q4_K_M', n, hw).status !== 'no') || ctx;
}

/** The longest conversation that keeps a model wholly on the graphics card. Where that is not
 *  16K or more, the longest usual size that fits this PC at all. */
export function autoCtx(model, quant, hw) {
  const most = Math.min(128, model.ctx);
  // With room to spare: when the engine runs short by even a little it moves part of the model
  // off the card, and answers then come many times slower.
  for (let n = Math.floor(most / 4) * 4; n >= 16; n -= 4) {
    const f = fit(model, quant, n, hw);
    if (f.status === 'gpu' && f.total <= f.vramLimit - 0.3) return n;
  }
  return [32, 16, 8, 4].find(n => n <= most && fit(model, quant, n, hw).status !== 'no') || Math.min(4, most);
}

export const gb = n => (n >= 10 ? Math.round(n) : n.toFixed(1)) + ' GB';

// Hugging Face search ------------------------------------------------------
const HF = 'https://huggingface.co/api/models';

async function json(url, signal) {
  const r = await fetch(url, { signal });
  if (!r.ok) throw new Error('Hugging Face answered with error ' + r.status);
  return r.json();
}

/** Group GGUF files by compression level, adding up split files. */
export function groupQuants(files) {
  const groups = {};
  for (const f of files) {
    if (!/\.gguf$/i.test(f.path) || /mmproj|imatrix|(^|\/)(mtp|dflash|draft)/i.test(f.path)) continue;
    const q = f.path.split('/').pop().match(/(IQ\d\w*|Q\d(?:_\w+)?|BF16|F16)(?=[-.])/i)?.[1]?.toUpperCase();
    if (!q) continue;
    const base = f.path.replace(/-\d{5}-of-\d{5}/, '#');
    (groups[q] ??= {})[base] = (groups[q][base] || 0) + f.size / 1e9;
  }
  return Object.fromEntries(Object.entries(groups).map(([q, g]) => [q, Math.min(...Object.values(g))]));
}

export async function searchHub(text, signal) {
  const list = await json(`${HF}?search=${encodeURIComponent(text)}&filter=gguf&sort=downloads&direction=-1&limit=12`, signal);
  const found = await Promise.all(list.map(async m => {
    try {
      const files = await json(`${HF}/${m.id}/tree/main?recursive=true`, signal), all = groupQuants(files);
      const names = Object.keys(all);
      if (!names.length) return null;
      const keep = ['Q4_K_M', 'Q5_K_M', 'Q8_0'].filter(q => all[q]);
      const pick = keep.length ? keep : names.sort((a, b) => all[a] - all[b]).slice(0, 3);
      const size = m.id.match(/(\d+(?:\.\d+)?)B(?![a-z])/i)?.[0].toUpperCase() || '';
      const lic = (m.tags || []).find(t => t.startsWith('license:'))?.slice(8) || 'Not stated';
      return { id: 'hf:' + m.id, name: m.id.split('/')[1].replace(/-?GGUF$/i, ''), size, repo: m.id, license: lic, ctx: 128,
        kv: 0.06, community: true, eyes: (files.find(f => /mmproj.*f16.*\.gguf$/i.test(f.path) && f.lfs) || files.find(f => /mmproj.*\.gguf$/i.test(f.path) && f.lfs))?.size / 1e9 || 0, note: `Shared by ${m.id.split('/')[0]}. We have not tested it with the coding agent.`,
        quants: Object.fromEntries(pick.map(q => [q, all[q]])) };
    } catch (e) { if (e.name === 'AbortError') throw e; return null; }
  }));
  return found.filter(Boolean);
}
