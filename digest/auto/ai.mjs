// Calls whichever AI is available, in order, so the weekly issue never depends on one company.
// 0. Command centre AI: josephtdnarnor.com runs it with the providers set there (no key needed here)
// 1. ANTHROPIC_API_KEY (Claude API, paid per use, separate from a Claude.ai plan)
// 2. GEMINI_API_KEY (Google AI Studio, has a free tier)
// 3. OPENAI_API_KEY
// 4. GitHub Models through the workflow's own GITHUB_TOKEN (free, no key to add, smaller limits)
// Every key is optional. The command centre is tried first.

import { centre } from './oidc.mjs'

const env = process.env
const T = (ms) => AbortSignal.timeout(ms)

async function post(url, headers, body) {
  const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...headers }, body: JSON.stringify(body), signal: T(240000) })
  const text = await r.text()
  if (!r.ok) throw new Error(`${r.status} ${text.slice(0, 300).replace(/\s+/g, ' ')}`)
  try { return JSON.parse(text) } catch { throw new Error(`${r.status} not JSON: ${text.slice(0, 200).replace(/\s+/g, ' ')}`) }
}

const chatCompletions = (url, key, model, extra = {}) => async (system, user, max) => {
  const j = await post(url, { Authorization: `Bearer ${key}`, ...extra }, {
    model, max_tokens: max, temperature: 0.4,
    messages: [{ role: 'system', content: system }, { role: 'user', content: user }],
  })
  return j.choices?.[0]?.message?.content ?? ''
}

export function providers() {
  const list = []
  if (env.ACTIONS_ID_TOKEN_REQUEST_URL && env.ALETSE_NO_CENTRE !== '1') list.push({
    name: 'Command centre AI', big: true,
    call: async (system, user, max) => (await centre('/api/jobs/ai', { work: 'writing', system, prompt: user, maxTokens: max })).text,
  })
  if (env.ANTHROPIC_API_KEY) list.push({
    name: 'Claude API', big: true,
    call: async (system, user, max) => {
      const j = await post('https://api.anthropic.com/v1/messages', { 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
        { model: env.ALETSE_ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: max, system, messages: [{ role: 'user', content: user }] })
      return (j.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('\n')
    },
  })
  if (env.GEMINI_API_KEY) list.push({
    name: 'Gemini API', big: true,
    call: async (system, user, max) => {
      const model = env.ALETSE_GEMINI_MODEL || 'gemini-flash-latest'
      const j = await post(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': env.GEMINI_API_KEY }, {
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: { maxOutputTokens: max, temperature: 0.4 },
      })
      return (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
    },
  })
  if (env.OPENAI_API_KEY) list.push({ name: 'OpenAI API', big: true, call: chatCompletions('https://api.openai.com/v1/chat/completions', env.OPENAI_API_KEY, env.ALETSE_OPENAI_MODEL || 'gpt-4.1') })
  if (env.GITHUB_TOKEN && env.ALETSE_GITHUB_MODELS) {
    for (const model of env.ALETSE_GITHUB_MODELS.split(',')) {
      list.push({ name: `GitHub Models (${model})`, big: false, call: chatCompletions('https://models.github.ai/inference/chat/completions', env.GITHUB_TOKEN, model, { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' }) })
    }
  }
  return list
}

// Pull the first JSON object out of a model answer.
export function parseJson(text) {
  const m = String(text).match(/```(?:json)?\s*([\s\S]*?)```/)
  const raw = (m ? m[1] : String(text)).trim()
  const s = raw.indexOf('{'), e = raw.lastIndexOf('}')
  if (s < 0 || e < s) throw new Error('No JSON in the answer')
  const body = raw.slice(s, e + 1)
  try { return JSON.parse(body) } catch (err) {
    // Common model slips: trailing commas and smart quotes.
    try { return JSON.parse(body.replace(/,\s*([\]}])/g, '$1').replace(/[\u201c\u201d]/g, '"')) } catch { throw err }
  }
}
