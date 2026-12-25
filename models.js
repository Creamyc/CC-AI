// Model catalog, the "will it fit" maths, and Hugging Face search.
// File sizes (decimal GB), licenses and context limits were read from the
// Hugging Face API on 2026-12-22.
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
];

export const QUANT_HELP = { Q4_K_M: 'Smallest', Q5_K_M: 'Balanced', Q8_0: 'Most accurate' };

/** Memory the model may use after leaving room for Windows and open apps, and within the user's limits. */
export function budget(hw) {
  const l = state.limits, cap = (have, most, none) => most === none ? have : Math.min(have, most);
  return { vram: cap(Math.max(0, hw.vram - 0.8), l.vram, -1), ram: cap(Math.max(hw.ram - 8, hw.ram * 0.5), l.ram, 0) };
}

export function fit(model, quant, ctxK, hw) {
  const b = budget(hw);
  const weights = (model.quants[quant] + (state.installed[model.id]?.eyes ? model.eyes || 0 : 0)) / GIB;
  const context = Math.min(ctxK, model.ctx) * model.kv * ({ q8_0: 0.53, q4_0: 0.28 }[state.limits.contextType] || 1);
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
