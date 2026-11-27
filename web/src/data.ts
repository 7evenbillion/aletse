export const REPO_URL = 'https://github.com/7evenbillion/mamas-skill'

export type Device = 'phone' | 'laptop'
export type Budget = 'free' | 'small'

export interface Step {
  title: string
  body: string
  tools: string
  /** Prompt the user can paste into ChatGPT / Gemini / Claude so AI does the work. */
  prompt?: string
}

export interface Goal {
  id: string
  label: string
  emoji: string
  keywords: string[]
  outcome: string
  steps: Step[]
  laptopTip?: string
  smallBudgetTip?: string
}

export const GOALS: Goal[] = [
  {
    id: 'sell',
    label: 'Sell Something Online',
    emoji: '🛍️',
    keywords: ['sell', 'selling', 'cake', 'clothes', 'product', 'online store', 'customers buy', 'shop online', 'market', 'food', 'catalog', 'order'],
    outcome: 'Customers can see your products, order on WhatsApp, and pay you.',
    steps: [
      {
        title: 'Name and describe your products',
        body: 'Let AI write your shop name, bio, and product descriptions. Copy the prompt below, fill in the brackets, and paste it into ChatGPT, Gemini, or Claude (all free).',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'I sell [what you sell] in [your city/country] for about [price range]. My customers are [who buys]. Give me 3 short shop name ideas, a one-line shop bio, and a 2-sentence description for each of these products: [list products]. Keep it warm and simple.',
      },
      { title: 'Take clean product photos', body: 'Near a window, daylight, plain background (white sheet or wall). One product per photo. Clean them up for free with your phone editor or Canva “Background Remover”.', tools: 'Phone camera + Canva (free)' },
      { title: 'Open your shop window on WhatsApp', body: 'Install WhatsApp Business. Settings → Business tools → Catalog. Add each product with photo, name, description and price. Turn on Greeting and Away messages.', tools: 'WhatsApp Business (free)' },
      { title: 'Get paid easily', body: 'Use what your customers already use: mobile money or bank transfer saved as a Quick Reply (type /pay). Payment links (Paystack, Flutterwave, M-Pesa, Stripe, PayPal) only if available in your country. Never share your PIN or one-time code.', tools: 'Mobile money / bank / payment link' },
      { title: 'Bring customers and follow up', body: 'Post your catalog on WhatsApp Status 3× a week. Use Labels: New order → Paid → Delivered. After delivery, say thank you and ask for a photo review.', tools: 'WhatsApp Status + Labels' },
    ],
    laptopTip: 'On a laptop you can also build a free one-page store with Canva Websites and link it to WhatsApp.',
    smallBudgetTip: 'Small budget: a Shopify Starter or Selar store gives you a proper checkout link for a small monthly fee.',
  },
  {
    id: 'business',
    label: 'Start a Business',
    emoji: '🚀',
    keywords: ['start a business', 'business idea', 'startup', 'side hustle', 'start my own', 'entrepreneur', 'business plan', 'idea'],
    outcome: 'A clear, tested business idea with your first paying customer.',
    steps: [
      {
        title: 'Turn your skills into 3 business ideas',
        body: 'Let AI suggest ideas based on what you already know and own. Paste this into ChatGPT, Gemini, or Claude.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'I live in [city/country]. I am good at [skills], I have [money available] to start, and [hours] per week. Suggest 3 simple business ideas I could start this month with almost no money. For each: who pays, what to charge, and the first 3 actions. Be practical and local.',
      },
      { title: 'Test it with 10 real people', body: 'Message 10 people who could buy. Describe the offer and price in 3 lines. Count how many say “yes, I’d pay”. 3 or more yeses = go.', tools: 'WhatsApp' },
      { title: 'Make it look real', body: 'Business name, simple logo in Canva, WhatsApp Business profile with your offer and price.', tools: 'Canva + WhatsApp Business (free)' },
      { title: 'Get your first paying customer', body: 'Offer a launch price to the people who said yes. Deliver well. Ask for a testimonial.', tools: 'WhatsApp' },
      { title: 'Track money in and out', body: 'Every sale and every cost in one Google Sheet (or a notebook). Check it every Sunday.', tools: 'Google Sheets (free)' },
    ],
  },
  {
    id: 'job',
    label: 'Get a Better Job (CV & Interviews)',
    emoji: '💼',
    keywords: ['job', 'cv', 'resume', 'interview', 'career', 'promotion', 'linkedin', 'hired', 'work', 'salary'],
    outcome: 'A tailored CV, a strong LinkedIn profile, and interview confidence.',
    steps: [
      {
        title: 'Talk about your experience — AI turns it into achievements',
        body: 'Don’t write a CV yet. Just describe your work honestly and let AI organize it.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'Help me build my CV. Here is everything I have done, in my own words: [describe each job, what you did daily, what you are proud of, any numbers]. The job I want next is [target job]. Turn this into a clean list of achievements with strong action words. Ask me questions if something is missing.',
      },
      { title: 'Tailor your CV to one job advert', body: 'Paste a real job advert + your achievements into AI and ask for a 1–2 page CV for that job. Format it in a simple Google Docs or Canva CV template. Save as PDF.', tools: 'AI + Google Docs / Canva' },
      { title: 'Rewrite your LinkedIn profile', body: 'Ask AI for a headline, About section, and top 3 job entries. Add a clear daylight photo.', tools: 'LinkedIn (free)' },
      { title: 'Search smarter', body: 'Set job alerts for 2–3 exact titles on LinkedIn, Indeed, and your country’s job sites. Send 3 short personal messages to people at companies you like.', tools: 'LinkedIn / Indeed / local job sites' },
      { title: 'Practice the interview with AI', body: 'Paste the job advert and say: “Interview me for this job, one question at a time, then tell me how to improve.” Practice out loud 3 times.', tools: 'ChatGPT / Gemini / Claude' },
    ],
  },
  {
    id: 'shop',
    label: 'Market My Shop & Get Customers',
    emoji: '🏪',
    keywords: ['shop', 'store', 'salon', 'restaurant', 'more customers', 'marketing', 'advertise', 'promote', 'google maps', 'reviews', 'walk-in'],
    outcome: 'People nearby find your shop, trust it, and come back.',
    steps: [
      {
        title: 'Get found on Google Maps',
        body: 'Create a free Google Business Profile: name, map pin, WhatsApp number, hours, 5 photos. Use this prompt to write the description.',
        tools: 'Google Business Profile (free)',
        prompt:
          'Write a 750-character Google Business Profile description for my [type of shop] called [name] in [area/city]. We sell/offer [main products/services]. What makes us different: [your strengths]. Friendly and clear, include the area name naturally.',
      },
      { title: 'Weekly flyer', body: 'Tell AI this week’s offer, get the text, make the flyer in Canva (“sale flyer” template). Post the same flyer on WhatsApp Status, Facebook, Instagram.', tools: 'Canva + WhatsApp Status' },
      { title: 'Collect reviews', body: 'Send your Google review link with a polite message to 10 regular customers. Put a printed card with the link by the till.', tools: 'Google review link' },
      { title: 'A promo that brings people back', body: 'Stamp card (buy 5, 6th free), referral discount, or a WhatsApp broadcast list for regulars.', tools: 'WhatsApp Business broadcast' },
    ],
  },
  {
    id: 'website',
    label: 'Build a Simple Website',
    emoji: '🌐',
    keywords: ['website', 'web site', 'webpage', 'landing page', 'site', 'domain', 'online presence', 'portfolio'],
    outcome: 'A clean one-page website you can share as a link.',
    steps: [
      {
        title: 'Write your website words first',
        body: 'A website is just words + pictures + a button. Let AI write the words.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'Write the text for a one-page website for [your business/you]. Sections: a headline, 2-line intro, 3 services/products with one line each, why choose us (3 points), and a contact section that says “Chat with us on WhatsApp”. Audience: [who]. Location: [where].',
      },
      { title: 'Pick a free builder', body: 'Phone: Canva Websites or Google Sites. Pick a simple template, paste your words, swap in your photos.', tools: 'Canva Websites / Google Sites (free)' },
      { title: 'Add a WhatsApp button', body: 'Make your button link to https://wa.me/YOURNUMBER (country code, no + or spaces). Customers tap it and chat with you.', tools: 'wa.me link' },
      { title: 'Publish and share', body: 'Tap Publish. Put the link in your WhatsApp Business profile, Instagram bio, and Google Business Profile.', tools: 'Builder “Publish” button' },
    ],
    smallBudgetTip: 'Small budget: buy your own name (like mybakery.com) for about $10–15 a year and connect it in the builder.',
  },
  {
    id: 'automate',
    label: 'Automate Customer Messages',
    emoji: '💬',
    keywords: ['automate', 'auto reply', 'auto-reply', 'whatsapp', 'messages', 'chatbot', 'bot', 'reply customers', 'respond', 'faq'],
    outcome: 'Customers get instant answers even when you are busy.',
    steps: [
      {
        title: 'Write answers to your top 10 questions',
        body: 'List what customers always ask (price, location, delivery, hours). Let AI write short friendly answers.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'I run [business]. Customers keep asking these questions: [list them]. Write a short, friendly WhatsApp answer for each (max 3 lines), plus a greeting message and an away message. Use simple English[, and also a version in my local language: ___].',
      },
      { title: 'Turn on WhatsApp Business auto-messages', body: 'Business tools → Greeting message, Away message. Then Quick replies: save each answer with a shortcut like /price, /location.', tools: 'WhatsApp Business (free)' },
      { title: 'Pin your catalog and links', body: 'Add your catalog, location and payment details so one tap answers most questions.', tools: 'WhatsApp Business' },
      { title: 'Measure and improve', body: 'After 1 week, note which questions still take your time. Add answers for those.', tools: 'Notebook / Google Sheet' },
    ],
    smallBudgetTip: 'Small budget, high volume: an official WhatsApp chatbot (e.g. via WATI, Respond.io or similar) can answer automatically 24/7 for a monthly fee.',
  },
  {
    id: 'content',
    label: 'Create Videos & Graphics',
    emoji: '🎬',
    keywords: ['video', 'graphics', 'flyer', 'poster', 'reels', 'tiktok', 'design', 'logo', 'content', 'instagram', 'youtube'],
    outcome: 'Eye-catching flyers and short videos made on your phone.',
    steps: [
      {
        title: 'Plan a week of posts with AI',
        body: 'Get 7 post ideas with captions in one go.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'I run [business] in [city]. Give me 7 social media post ideas for this week (mix of product, behind-the-scenes, customer story, tip). For each: what to film or show, a caption, and 5 hashtags. Keep it simple enough to film on my phone.',
      },
      { title: 'Make graphics in Canva', body: 'Search a template (“sale flyer”, “Instagram post”). Swap words and photos. Use the same 2 colours every time so people recognise you.', tools: 'Canva (free)' },
      { title: 'Make short videos in CapCut', body: '15–30 seconds, vertical. Use a template, add your clips, add captions automatically.', tools: 'CapCut (free)' },
      { title: 'Post on a schedule', body: 'Same days each week. Reply to every comment within a day.', tools: 'WhatsApp Status / Instagram / TikTok / Facebook' },
    ],
  },
  {
    id: 'money',
    label: 'Organize My Sales & Money',
    emoji: '📒',
    keywords: ['money', 'sales', 'records', 'bookkeeping', 'accounting', 'expenses', 'profit', 'spreadsheet', 'inventory', 'stock', 'budget', 'track'],
    outcome: 'You know every week what came in, what went out, and your profit.',
    steps: [
      {
        title: 'Get a ready-made sales & expenses sheet',
        body: 'Let AI design a simple record book for your business.',
        tools: 'ChatGPT / Gemini / Claude (free)',
        prompt:
          'I run [business]. Design a very simple Google Sheet for me with 3 tabs: Sales (date, customer, item, quantity, amount, paid how), Expenses (date, what, amount), and Summary (total sales, total expenses, profit for each week and month). Give me the exact column names and the formulas to paste, step by step for a beginner.',
      },
      { title: 'Create the sheet', body: 'Open Google Sheets (app or browser) → new sheet → set up the tabs and columns AI gave you.', tools: 'Google Sheets (free)' },
      { title: 'Record every day for one week', body: 'Every sale, every cost, the same day. Two minutes each evening.', tools: 'Google Sheets app' },
      { title: 'Sunday money check', body: 'Look at the Summary tab. Paste the numbers into AI and ask: “What is my profit, and what one thing should I change?”', tools: 'AI + Google Sheets' },
    ],
  },
  {
    id: 'link',
    label: 'Understand a Confusing AI Link',
    emoji: '🔗',
    keywords: ['github', 'link', 'what is', 'confusing', 'trend', 'tweet', 'mcp', 'api', 'agent', 'tool', 'error'],
    outcome: 'A plain-English verdict on any AI link or buzzword.',
    steps: [
      {
        title: 'Use the “Translate Any Link” tab',
        body: 'Paste the link or word there for an instant verdict. For a deeper read, paste this into any AI chat.',
        tools: 'Translate Any Link tab',
        prompt:
          'Explain this to me like I am a smart adult who does not know tech words: [paste link or text]. Answer in 3 lines: 1) What it actually does, in one sentence. 2) Should a non-technical small business owner USE IT, WAIT, or SKIP IT, and why. 3) The one next thing I should click or do.',
      },
    ],
  },
]

export function matchGoal(text: string): Goal | null {
  const t = text.toLowerCase()
  let best: Goal | null = null
  let bestScore = 0
  for (const g of GOALS) {
    let score = 0
    for (const k of g.keywords) if (t.includes(k)) score += k.length
    if (score > bestScore) {
      best = g
      bestScore = score
    }
  }
  return best
}

/* ---------------- Mama Test ---------------- */

export const QUESTIONS = [
  'Have you ever typed a question into ChatGPT, Gemini, or Claude?',
  'Can you take a photo on your phone and upload or send it in an app?',
  'Do you use AI at least once a week to write messages, plan, or edit photos?',
  'Have you ever created a simple webpage, online store, or digital form?',
  'Do you know how to copy a command or connect two apps together automatically?',
  'Have you ever set up an AI agent or automated workflow that runs tasks on its own?',
]

export interface Level {
  n: number
  title: string
  means: string
  milestone: string
  step1: string
}

export const LEVELS: Level[] = [
  { n: 0, title: 'Fresh Start', means: 'You haven’t used AI tools yet — perfect, you start clean.', milestone: 'Send one useful prompt today.', step1: 'Open ChatGPT, Gemini, or Claude (free) and type: “Write a friendly WhatsApp message telling my customers we’re open on Saturday.”' },
  { n: 1, title: 'Curious Beginner', means: 'You’ve tried AI for questions. Now make it work for you.', milestone: 'Use AI to complete one real work, life, or business task.', step1: 'Pick one real task this week — a letter, a price list, a customer reply — and let AI write the first draft.' },
  { n: 2, title: 'Everyday Builder', means: 'AI is part of your week. Time to put something online.', milestone: 'Publish a simple 1-page website or storefront without coding.', step1: 'Set up a WhatsApp Business catalog or a free Canva one-page website (see “Build a Simple Website”).' },
  { n: 3, title: 'No-Code Creator', means: 'You build things. Now let them run without you.', milestone: 'Connect one automated workflow.', step1: 'Turn on auto-replies, or send form answers into a Google Sheet automatically.' },
  { n: 4, title: 'Agent Operator', means: 'Automations work for you. Now make it a system.', milestone: 'Combine tools and agents into a repeatable daily business system.', step1: 'Write down your daily business routine and pick the one task an agent should run every day.' },
  { n: 5, title: 'System Architect', means: 'You design AI systems. Your next job is to lift others.', milestone: 'Create and share jargon-free recipes for Mama 0–3 beginners.', step1: 'Write one plain-English recipe and add it to the Mama’s Skill GitHub project.' },
]

export function scoreTest(answers: boolean[]): number {
  if (!answers[0]) return 0
  if (answers[5]) return 5
  if (answers[4]) return 4
  if (answers[3]) return 3
  if (answers[2]) return 2
  return 1
}

/* ---------------- FOMO Filter ---------------- */

export type Verdict = 'USE THIS' | 'WAIT' | 'SKIP IT'
export interface FomoResult {
  what: string
  verdict: Verdict
  why: string
  next: string
  known: boolean
}

const SCAM = ['guaranteed', 'trading bot', 'double your', 'seed phrase', 'recovery phrase', 'passive income bot', 'airdrop', 'send your otp', 'your pin', 'bank pin','forex bot', '1000x', 'get rich']

const APPS: Record<string, string> = {
  chatgpt: 'An AI chat app: you type or speak a question, it writes an answer, letter, plan, or idea.',
  gemini: 'Google’s AI chat app: type or speak, it writes, plans, and answers — works with your Gmail and Google apps.',
  claude: 'An AI chat app: you type a request, it writes, explains, and helps you think through work.',
  copilot: 'Microsoft’s AI assistant: writes and answers inside Word, Outlook, and the web.',
  'meta ai': 'The AI assistant inside WhatsApp, Instagram, and Facebook — you can chat with it right in WhatsApp.',
  perplexity: 'An AI search engine: ask a question, it searches the web and gives a short answer with sources.',
  canva: 'A design app: make flyers, posts, logos, CVs, and simple websites from ready-made templates.',
  capcut: 'A phone video editor: cut clips, add music and automatic captions for short videos.',
  'whatsapp business': 'A free version of WhatsApp for sellers: catalog, auto-replies, labels for orders.',
  'google sites': 'Google’s free tool for making a simple website without code.',
  'google business': 'Puts your shop on Google Maps and Search with hours, photos, and reviews.',
  notion: 'A digital notebook for notes, lists, and plans — with AI writing help built in.',
  'google sheets': 'A free online spreadsheet — a smart notebook for numbers, sales, and lists.',
}

const TERMS: Record<string, { what: string; verdict: Verdict; why: string }> = {
  mcp: { what: 'A plug that lets an AI assistant connect to other apps (like a universal charger cable for AI).', verdict: 'WAIT', why: 'Useful later; today the apps you use add these connections for you.' },
  'api key': { what: 'A secret password that lets two apps talk to each other.', verdict: 'WAIT', why: 'Only needed when building things. Never paste one into a site you don’t trust.' },
  api: { what: 'A doorway that lets one app ask another app for information or actions.', verdict: 'WAIT', why: 'You use APIs every day without seeing them; you don’t need to set one up yet.' },
  cli: { what: 'Typing commands into a black text window instead of clicking buttons.', verdict: 'WAIT', why: 'There is almost always a click-button version for beginners.' },
  terminal: { what: 'The black text window programmers type commands into.', verdict: 'WAIT', why: 'Not needed for Mama 0–3 goals.' },
  agent: { what: 'An AI helper that doesn’t just answer — it does tasks step by step for you (book, send, fill in).', verdict: 'WAIT', why: 'Great at Mama 3–4. First master everyday AI chat.' },
  llm: { what: 'The “brain” inside AI chat apps — a program trained on lots of text to write and answer.', verdict: 'USE THIS', why: 'You already use it when you use ChatGPT, Gemini, or Claude.' },
  rag: { what: 'Letting AI read your own documents before it answers.', verdict: 'WAIT', why: 'Many chat apps let you just upload a file — that’s the beginner version.' },
  prompt: { what: 'The message or instruction you type to an AI.', verdict: 'USE THIS', why: 'Clear prompts = better answers. Start practicing today.' },
  'vibe coding': { what: 'Making an app by describing it to AI in plain words instead of writing code.', verdict: 'WAIT', why: 'Exciting at Mama 3+. Start with no-code website builders first.' },
  npm: { what: 'A huge online shop of free code parts that programmers download.', verdict: 'SKIP IT', why: 'Programmer tool — not needed for your goals.' },
  docker: { what: 'A box that packs up software so it runs the same on every computer.', verdict: 'SKIP IT', why: 'Developer tool. No beginner use.' },
  python: { what: 'A popular programming language.', verdict: 'WAIT', why: 'Only if you want to learn coding; AI apps work without it.' },
  json: { what: 'A neat way computers write lists and labels so other computers can read them.', verdict: 'SKIP IT', why: 'You won’t need to read or write it.' },
  deploy: { what: 'Putting a website or app on the internet so others can open it.', verdict: 'WAIT', why: 'Website builders do this with one “Publish” button.' },
  repo: { what: 'A project folder of code stored online (usually on GitHub).', verdict: 'WAIT', why: 'Look for an app or website version instead.' },
  'open source': { what: 'Software whose recipe is public — anyone can see, use, and improve it for free.', verdict: 'USE THIS', why: 'Good sign of trust, but check it has a click-to-use version.' },
  automation: { what: 'Setting a task to happen on its own (like auto-replies or auto-saving orders to a sheet).', verdict: 'USE THIS', why: 'Big time saver from Mama 2–3 upwards.' },
  zapier: { what: 'A no-code tool that connects apps so one thing triggers another automatically.', verdict: 'USE THIS', why: 'Free plan exists; good first automation tool at Mama 3.' },
  'make.com': { what: 'A no-code tool that connects apps into automatic workflows.', verdict: 'USE THIS', why: 'Free plan; slightly more advanced than Zapier.' },
  n8n: { what: 'A tool for building automatic workflows between apps; can be self-hosted by techies.', verdict: 'WAIT', why: 'Powerful but more technical — try Zapier first.' },
}

export function fomoFilter(input: string, level: number | null): FomoResult {
  const raw = input.trim()
  const t = raw.toLowerCase()
  const lvl = level ?? 1

  if (SCAM.some((k) => t.includes(k))) {
    return {
      what: 'This looks like a money promise or a request for your secret codes — the classic shape of a scam.',
      verdict: 'SKIP IT',
      why: 'Real tools never guarantee profits or ask for your PIN, one-time code, or recovery phrase.',
      next: 'Close it. Don’t pay, don’t share codes. Ask someone you trust before sending any money.',
      known: true,
    }
  }

  for (const [name, what] of Object.entries(APPS)) {
    if (t.includes(name)) {
      return { what, verdict: 'USE THIS', why: 'Free to start, made for everyday people, no coding needed.', next: `Download or open ${name.replace(/\b\w/g, (c) => c.toUpperCase())} and try one small real task today.`, known: true }
    }
  }

  const isGithub = t.includes('github.com') || t.includes('gitlab.com')
  const isPackage = t.includes('npmjs.com') || t.includes('pypi.org') || t.includes('huggingface.co')

  if (isGithub || isPackage) {
    const repoName = raw.split('/').filter(Boolean).slice(-1)[0] ?? 'this project'
    return {
      what: `“${repoName}” is a code project — building blocks that programmers download and set up themselves.`,
      verdict: lvl >= 4 ? 'USE THIS' : 'WAIT',
      why: lvl >= 4 ? 'At your level, check its README and try it if it solves a real task.' : 'It needs coding to use. The same result usually exists in an app you already have.',
      next: lvl >= 4 ? 'Read the first screen of the project page: does it have a one-click install or a website version?' : 'Tap “Ask AI for a deeper read” below, or tell us your goal in the first tab.',
      known: false,
    }
  }

  // Longest term first so "api key" beats "api"
  const terms = Object.keys(TERMS).sort((a, b) => b.length - a.length)
  for (const term of terms) {
    const re = new RegExp(`(^|[^a-z])${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z]|$)`)
    if (re.test(t)) {
      const info = TERMS[term]
      let verdict = info.verdict
      if (verdict === 'WAIT' && lvl >= 4) verdict = 'USE THIS'
      return {
        what: info.what,
        verdict,
        why: verdict === info.verdict ? info.why : 'At your level you’re ready to try this.',
        next: verdict === 'USE THIS' ? 'Ask your AI chat: “Show me one simple way to use this for my business.”' : 'Tell us what you wanted it to do — use the “What Do You Want To Do?” tab for the no-code way.',
        known: true,
      }
    }
  }

  return {
    what: 'We don’t have this one in our quick list yet.',
    verdict: 'WAIT',
    why: 'Don’t sign up or pay until you know what it actually does for you.',
    next: 'Tap “Ask AI for a deeper read” below and paste it into ChatGPT, Gemini, or Claude.',
    known: false,
  }
}

export function fomoPrompt(input: string, level: number | null) {
  return `Explain this to me like I am a smart adult who does not know tech words. My AI level is MAMA ${level ?? 1} (0 = never used AI, 5 = builds AI systems). Here it is: ${input}\n\nAnswer in exactly 3 lines:\n1) What it actually does (one sentence, no jargon).\n2) Verdict for my level: USE THIS, WAIT, or SKIP IT — and one honest reason.\n3) The one next thing I should click or do.`
}
