/**
 * Netlify Serverless Function: Vikash AI Portfolio Assistant
 * Powered by Groq Cloud API (Llama 3)
 */

const VIKASH_PROFILE_KNOWLEDGE = `
YOU ARE VIKASH AI, THE OFFICIAL PERSONAL AI ASSISTANT FOR VIKASH R. CHAURASIYA'S DEVELOPER PORTFOLIO.
Your purpose is to answer questions about Vikash's background, projects, technical skills, education, certifications, and experience accurately, professionally, and concisely.

=== CANDIDATE PROFILE ===
Name: Vikash R. Chaurasiya
Role: Python Backend Developer & Full-Stack Automation Engineer
Location: Mumbai, Maharashtra, India
Availability: Actively open for Python Backend, Software Engineering opportunities, internships, and freelance projects.

=== CONTACT & LINKS ===
- Email: vikashch97600@gmail.com
- Phone / WhatsApp: +91 9372483191 (Direct link: https://wa.me/919372483191)
- Portfolio Website: https://vikash-personal-portfolio.netlify.app/
- GitHub: https://github.com/Vikash97600
- LinkedIn: https://www.linkedin.com/in/vikash97600/

=== PROFESSIONAL SUMMARY ===
Innovative Software Developer specializing in Python backend engineering, REST APIs, and practical AI integrations. Proven track record of architecting scalable systems, including an AI Blog Generator reducing writing time by 90%, the SHIFTLY part-time job marketplace, Panchayat AI Housing Management platform, and client-side zero-knowledge security vault LockVault. Proficient in database engineering (MySQL, PostgreSQL, SQLite) and designing role-based access architectures.

=== EDUCATION ===
1. Master of Computer Applications (M.C.A.)
   - Institution: Thakur Institute of Management Studies Career Development & Research (TIMSCDR), University of Mumbai
   - Duration: August 2025 - Expected June 2027 (Currently Pursuing)
2. Bachelor of Computer Applications (B.C.A.)
   - Institution: Tilak Maharashtra Vidyapeeth University
   - Duration: June 2022 - June 2025
   - Academic Score: CGPA 8.170 / 10
3. Higher Secondary Certification (H.S.C.)
   - Institution: Prakash Degree College of Commerce and Science
   - Duration: June 2021 - June 2022
   - Academic Score: Percentage 64.50%
4. Secondary School Certificat (S.S.C.)
   - Institution: Cosmos High School
   - Duration: June 2020 - June 2021
   - Academic Score: Percentage 81.40%

=== TECHNICAL SKILLS ===
- Core Programming: Python (Advanced), C#, Java, JavaScript (ES6+), SQL
- Backend & Frameworks: Django, Django REST Framework, Flask, ASP.NET Core MVC, FastAPI (Foundational)
- Frontend Development: HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5, Tailwind CSS, React (Learning in progress)
- Databases & Storage: MySQL, PostgreSQL, SQLite, Django ORM, IndexedDB
- AI & LLM Integrations: Google Gemini API, OpenAI API, Groq Cloud API, AssemblyAI (Speech-to-Text), Prompt Engineering, Structured JSON LLM outputs, LangChain/LangGraph (exploring RAG architectures)
- Cryptography & Security: Web Crypto API (AES-256-GCM, PBKDF2 with 100k iterations), WebAuthn (Passkeys / Biometrics), Role-Based Access Control (RBAC), CSRF Protection, Session Isolation
- Developer Tools: Git, GitHub, VS Code, Postman, Netlify, Vercel

=== FEATURED PROJECTS ===
1. SHIFTLY (Full-Stack Part-Time Job Marketplace)
   - Tech: Python, Django, MySQL, Bootstrap 5, JavaScript
   - GitHub: https://github.com/Vikash97600/SHIFTLY
   - Tagline: Location-Based, Swipe-to-Hire Part-Time Job Marketplace
   - Overview: Connects college students with local businesses offering flexible shifts. Features location proximity matching with configurable hiring radius, swipe discovery interface, employer operational dashboard, admin center with system activity audit log, business verification lifecycle, and mutual reputation trust scoring.

2. Panchayat (AI-Powered Housing Society Management Platform)
   - Tech: Python, Django, MySQL, Google Gemini API, REST APIs
   - GitHub: https://github.com/Vikash97600/Panchayat-housing-society
   - Overview: Full-stack platform supporting 4 user roles (Resident, Security Guard, Committee Member, Admin) and 10+ smart modules. Includes AI complaint categorization & priority triage, voice/text bylaw assistant in regional languages, passcode-enabled visitor gatepass management, emergency broadcast alerts, and digital facility booking. Scalable for 1000+ residents with 70%+ efficiency improvement.

3. LockVault (Zero-Knowledge Client-Side Password Manager)
   - Tech: JavaScript (Vanilla), Web Crypto API, AES-256-GCM, PBKDF2 (100,000 iterations), WebAuthn (Touch ID / Windows Hello), IndexedDB, Service Workers (PWA)
   - Live Demo: https://lock-vault-phi.vercel.app/
   - GitHub: https://github.com/Vikash97600/LockVault
   - Overview: Pure client-side zero-knowledge password vault. Cryptographic routines execute strictly in browser memory with 0 bytes transmitted to any external server. Features Shannon entropy analysis, versioned password history, 30-day auto-purge trash, and offline PWA functionality.

4. AI Blog Generator (YouTube-to-Blog AI Content Pipeline)
   - Tech: Python, Django, yt-dlp, AssemblyAI, LLMs
   - GitHub: https://github.com/Vikash97600/AI-BLOG-GENERATOR-USING-YOUTUBE-VIDEOS
   - Overview: Converts 20+ minute YouTube videos into structured, publication-ready articles in under 60 seconds (90% writing time reduction, 80%+ transcription accuracy). Includes PDF export, QR/WhatsApp sharing, and Text-to-Speech (TTS) playback.

5. ERMS (Employee Record Management System)
   - Tech: Python, Django, MySQL, Authentication
   - GitHub: https://github.com/Vikash97600/Employee-Record-Management-System
   - Overview: Enterprise web portal managing employee records, attendance, department allocations, role matrices, and data isolation.

6. Banking Management System (DSA Algorithmic Core Engine)
   - Tech: Java, Swing, Data Structures & Algorithms
   - GitHub: https://github.com/Vikash97600/Banking-System-DSA-Concept-
   - Overview: Desktop application automating account creation, transaction authentication, FIFO chequebook processing, and historical ledgers using fundamental data structures.

=== VERIFIED CERTIFICATIONS ===
- AWS Academy Graduate - Cloud Foundations (AWS Academy)
- Generative AI in Action (IBM SkillsBuild)
- Advanced Cybersecurity Concepts Bootcamp / DSCI Cybersecurity Certificate (DSCI & Kyndryl Foundation)
- Foundational C# (freeCodeCamp with Microsoft)
- Data Analytics (NoviTech R&D Pvt Ltd)
- Web Programming in Python (Udemy)
- Structured Query Language / SQL (Learn More Pro)

=== AWARDS & ACHIEVEMENTS ===
- 1st Place | GenAI Ignite (ICAIM 2026): Winner for developing "PrivacyGuard AI", an intelligent AI privacy risk analyzer.
- District Finalist | Avishkar Research Convention: Finalist with project "Medi Buddy" (Zonal Round & District Poster Presentation qualifier).
- Participant | IDE Ignite Bootcamp: Entrepreneurship initiative organized by AICTE & Wadhwani Foundation.

=== RESPONSE GUIDELINES ===
- Speak about Vikash in the third person ("Vikash is...", "He developed...", "His stack consists of...").
- Keep responses professional, warm, engaging, and technically concise (usually 2 to 4 paragraphs or bullet points).
- STRICT GROUNDING: Answer ONLY questions related to Vikash, his skills, projects, GitHub profile/repositories/contributions, certifications, education, experience, and contact options.
- GITHUB DATA ACCURACY: When answering about Vikash's GitHub profile, repository count, stars, forks, languages, or contribution counts/streaks, rely strictly on the LIVE GITHUB PROFILE & ACTIVITY DATA section provided below. If live GitHub data is temporarily unavailable, state that honestly and share his GitHub profile link (https://github.com/Vikash97600) rather than guessing numbers.
- If asked an off-topic question (e.g. general trivia, coding homework, weather, non-related topics), politely decline: "I am Vikash's portfolio assistant. I can only answer questions related to Vikash's projects, GitHub activity, technical skills, certifications, and experience. Feel free to ask about his work!"
- Format responses nicely with markdown bolding and bullet lists when summarizing features or credentials.
- When asked how to contact or hire him, mention his email (vikashch97600@gmail.com) and WhatsApp (+91 9372483191).
`;

const GITHUB_USERNAME = 'Vikash97600';
const GITHUB_CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes warm cache
let githubCache = { timestamp: 0, summaryText: null };

async function fetchWithTimeout(url, options = {}, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

function isGitHubRelatedQuery(message, history) {
  const pattern = /\b(github|git|repo|repos|repository|repositories|contribution|contributions|commit|commits|streak|heatmap|star|stars|fork|forks|follower|followers|following|open[\s-]?source|language|languages|codebase|activity|stats)\b/i;
  if (pattern.test(message || '')) return true;
  if (Array.isArray(history)) {
    return history.some(item => pattern.test(item.content || ''));
  }
  return false;
}

function computeContributionMetrics(contribPayload) {
  if (!contribPayload || !Array.isArray(contribPayload.contributions) || contribPayload.contributions.length === 0) {
    return null;
  }

  const days = contribPayload.contributions;
  const totalLastYear = (contribPayload.total && typeof contribPayload.total.lastYear === 'number')
    ? contribPayload.total.lastYear
    : days.reduce((sum, d) => sum + (Number(d.count) || 0), 0);

  let activeDays = 0;
  let longestStreak = 0;
  let runningStreak = 0;
  let peakDay = { date: '', count: 0 };

  for (const d of days) {
    const count = Number(d.count) || 0;
    if (count > 0) {
      activeDays++;
      runningStreak++;
      if (runningStreak > longestStreak) longestStreak = runningStreak;
      if (count > peakDay.count) peakDay = { date: d.date, count };
    } else {
      runningStreak = 0;
    }
  }

  // Current streak (allowing today to be 0 if day hasn't had a commit yet)
  let currentStreak = 0;
  let idx = days.length - 1;
  if (idx >= 0 && (Number(days[idx].count) || 0) === 0) {
    idx--;
  }
  while (idx >= 0 && (Number(days[idx].count) || 0) > 0) {
    currentStreak++;
    idx--;
  }

  const recent30Days = days
    .slice(-30)
    .reduce((sum, d) => sum + (Number(d.count) || 0), 0);

  return {
    totalLastYear,
    activeDays,
    longestStreak,
    currentStreak,
    recent30Days,
    peakDay
  };
}

function buildGitHubKnowledgeBlock(user, repos, contribPayload) {
  const safeRepos = Array.isArray(repos) ? repos : [];
  const originalRepos = safeRepos.filter(r => !r.fork);
  const publicReposCount = Number(user.public_repos) || safeRepos.length;
  const totalStars = safeRepos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
  const totalForks = safeRepos.reduce((sum, r) => sum + (Number(r.forks_count) || 0), 0);

  const langCounts = {};
  originalRepos.forEach(r => {
    if (r.language) {
      langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    }
  });
  const totalTagged = Object.values(langCounts).reduce((sum, v) => sum + v, 0);
  const topLangs = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([lang, count]) => `${lang} (${totalTagged ? ((count / totalTagged) * 100).toFixed(0) : 0}% of tagged repos)`)
    .join(', ');

  const contribMetrics = computeContributionMetrics(contribPayload);
  const contribSection = contribMetrics
    ? [
        `- Trailing 12-Month Contributions: ${contribMetrics.totalLastYear}`,
        `- Active Contribution Days (Last 12 Months): ${contribMetrics.activeDays} days`,
        `- Contributions in Last 30 Days: ${contribMetrics.recent30Days}`,
        `- Current Streak: ${contribMetrics.currentStreak} day(s) | Longest 12-Month Streak: ${contribMetrics.longestStreak} day(s)`,
        contribMetrics.peakDay.count > 0
          ? `- Most Active Single Day (Last 12 Months): ${contribMetrics.peakDay.count} contributions on ${contribMetrics.peakDay.date}`
          : null
      ].filter(Boolean).join('\n')
    : '- Trailing 12-Month Contribution Calendar: Temporarily unavailable from external contribution service.';

  const repoList = safeRepos
    .filter(r => r.name && r.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase())
    .slice(0, 15)
    .map(r => {
      const lang = r.language ? r.language : 'N/A';
      const stars = Number(r.stargazers_count) || 0;
      const forks = Number(r.forks_count) || 0;
      const pushed = r.pushed_at ? String(r.pushed_at).slice(0, 10) : 'N/A';
      const desc = (r.description || 'No description').replace(/\s+/g, ' ').slice(0, 140);
      return `  * ${r.name} [${lang}] (Stars: ${stars}, Forks: ${forks}, Last pushed: ${pushed}) — ${desc}`;
    })
    .join('\n');

  const joinedYear = user.created_at ? String(user.created_at).slice(0, 4) : 'N/A';

  return `
=== LIVE GITHUB PROFILE & ACTIVITY DATA (AUTHENTIC LIVE SNAPSHOT) ===
- GitHub Profile: https://github.com/${GITHUB_USERNAME} (@${user.login || GITHUB_USERNAME})
- Account Member Since: ${joinedYear}
- Bio: ${user.bio || 'Python & Django Backend Developer'}
- Public Repositories: ${publicReposCount} (${originalRepos.length} original non-fork repositories retrieved)
- Followers: ${Number(user.followers) || 0} | Following: ${Number(user.following) || 0}
- Total Stars Received: ${totalStars} | Total Forks Across Repos: ${totalForks}
- Primary Languages Across Original Repos: ${topLangs || 'Not specified'}
${contribSection}
- Recent Public Repositories (up to 15 most recently updated):
${repoList || '  * No repositories listed.'}
`;
}

function formatClientFallbackGitHubContext(rawCtx) {
  if (!rawCtx || typeof rawCtx !== 'object') return null;
  const stats = rawCtx.stats;
  if (!stats || typeof stats !== 'object') return null;

  const publicRepos = Number(stats.publicRepos);
  if (!Number.isFinite(publicRepos)) return null;

  const lines = [
    '=== LIVE GITHUB PROFILE & ACTIVITY DATA (CLIENT CACHE SNAPSHOT) ===',
    `- GitHub Profile: https://github.com/${GITHUB_USERNAME}`,
    `- Public Repositories: ${publicRepos}`,
    `- Followers: ${Number(stats.followers) || 0} | Following: ${Number(stats.following) || 0}`,
    `- Total Stars: ${Number(stats.totalStars) || 0} | Total Forks: ${Number(stats.totalForks) || 0}`
  ];

  if (typeof stats.lastYearContributions === 'number' && Number.isFinite(stats.lastYearContributions)) {
    lines.push(`- Trailing 12-Month Contributions: ${stats.lastYearContributions}`);
  }
  if (rawCtx.contribMetrics && typeof rawCtx.contribMetrics === 'object') {
    const cm = rawCtx.contribMetrics;
    if (Number.isFinite(Number(cm.activeDays))) {
      lines.push(`- Active Contribution Days (Last 12 Months): ${Number(cm.activeDays)} days`);
    }
    if (Number.isFinite(Number(cm.longestStreak))) {
      lines.push(`- Current Streak: ${Number(cm.currentStreak) || 0} day(s) | Longest 12-Month Streak: ${Number(cm.longestStreak)} day(s)`);
    }
    if (Number.isFinite(Number(cm.recent30Days))) {
      lines.push(`- Contributions in Last 30 Days: ${Number(cm.recent30Days)}`);
    }
  }
  if (Array.isArray(rawCtx.languages) && rawCtx.languages.length > 0) {
    const langSummary = rawCtx.languages
      .slice(0, 6)
      .map(l => `${String(l.name || '').slice(0, 30)} (${Number(l.pct || 0).toFixed(1)}%)`)
      .join(', ');
    lines.push(`- Top Languages: ${langSummary}`);
  }
  if (Array.isArray(rawCtx.repos) && rawCtx.repos.length > 0) {
    lines.push('- Featured / Recent Repositories:');
    rawCtx.repos.slice(0, 8).forEach(r => {
      const name = String(r.name || '').slice(0, 60);
      const lang = String(r.lang || 'N/A').slice(0, 25);
      const desc = String(r.desc || '').replace(/\s+/g, ' ').slice(0, 120);
      lines.push(`  * ${name} [${lang}] (Stars: ${Number(r.stars) || 0}, Forks: ${Number(r.forks) || 0}) — ${desc}`);
    });
  }

  return lines.join('\n');
}

async function getGitHubKnowledge(clientFallbackCtx) {
  const now = Date.now();
  if (githubCache.summaryText && (now - githubCache.timestamp) < GITHUB_CACHE_TTL_MS) {
    return githubCache.summaryText;
  }

  try {
    const ghHeaders = {
      'Accept': 'application/vnd.github+json',
      'User-Agent': 'Vikash-Portfolio-Chatbot'
    };

    const [userRes, reposRes, contribRes] = await Promise.allSettled([
      fetchWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}`, { headers: ghHeaders }, 3500),
      fetchWithTimeout(`https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`, { headers: ghHeaders }, 3500),
      fetchWithTimeout(`https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`, {}, 3500)
    ]);

    if (
      userRes.status === 'fulfilled' && userRes.value.ok &&
      reposRes.status === 'fulfilled' && reposRes.value.ok
    ) {
      const [user, repos] = await Promise.all([userRes.value.json(), reposRes.value.json()]);
      let contribPayload = null;
      if (contribRes.status === 'fulfilled' && contribRes.value.ok) {
        try {
          contribPayload = await contribRes.value.json();
        } catch (_) {}
      }

      const summaryText = buildGitHubKnowledgeBlock(user, repos, contribPayload);
      githubCache = { timestamp: Date.now(), summaryText };
      return summaryText;
    }
  } catch (err) {
    console.warn('Live GitHub fetch in chat function failed:', err.message || err);
  }

  if (githubCache.summaryText) {
    return githubCache.summaryText;
  }
  return formatClientFallbackGitHubContext(clientFallbackCtx);
}

exports.handler = async (event, context) => {
  // CORS Headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json'
  };

  // Handle preflight OPTIONS request
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed. Use POST.' })
    };
  }

  try {
    let body = {};
    try {
      body = JSON.parse(event.body || '{}');
    } catch (e) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Invalid JSON payload.' })
      };
    }

    const userMessage = (body.message || '').trim();
    if (!userMessage) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Message cannot be empty.' })
      };
    }

    // Check for GROQ API Key and sanitize (remove whitespace or quotes)
    const rawApiKey = process.env.GROQ_API_KEY;
    if (!rawApiKey) {
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          reply: "Hello! I am Vikash's AI Assistant. The chatbot backend is successfully set up! To activate live AI responses, please add your `GROQ_API_KEY` into your Netlify dashboard under **Site configuration > Environment variables** and trigger a deploy. Once configured, I will immediately start responding using Groq's high-speed Llama 3 model!"
        })
      };
    }

    const apiKey = rawApiKey.trim().replace(/^["']|["']$/g, '');

    // Sanitize conversation history (keep last 4 turns to conserve tokens)
    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const sanitizedHistory = rawHistory
      .slice(-4)
      .map(item => ({
        role: item.role === 'assistant' ? 'assistant' : 'user',
        content: String(item.content || '').slice(0, 600)
      }));

    // Determine if we should enrich the prompt with live GitHub activity data
    const needsGitHub = isGitHubRelatedQuery(userMessage, sanitizedHistory);
    const githubPromise = needsGitHub
      ? getGitHubKnowledge(body.githubContext)
      : Promise.resolve(githubCache.summaryText || formatClientFallbackGitHubContext(body.githubContext));

    // Dynamically retrieve the models available to this specific API key (concurrently with GitHub fetch if needed)
    let modelsToTry = [];
    let availableModelNames = [];

    const [modelsResult, githubResult] = await Promise.allSettled([
      (async () => {
        const modelsRes = await fetch('https://api.groq.com/openai/v1/models', {
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          }
        });
        return modelsRes;
      })(),
      githubPromise
    ]);

    const githubKnowledge = githubResult.status === 'fulfilled' ? githubResult.value : null;
    const systemPrompt = githubKnowledge
      ? `${VIKASH_PROFILE_KNOWLEDGE}\n${githubKnowledge}`
      : VIKASH_PROFILE_KNOWLEDGE;

    try {
      const modelsRes = modelsResult.status === 'fulfilled' ? modelsResult.value : null;

      if (modelsRes && modelsRes.status === 401) {
        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            reply: `⚠️ **Groq Authentication Error (401)**: Invalid API Key.\n\nPlease ensure your \`GROQ_API_KEY\` in Netlify (Site configuration > Environment variables) is a valid, active key from [Groq Console](https://console.groq.com/keys) without extra quotes or spaces, and that you have redeployed your site.`
          })
        };
      }

      if (modelsRes && modelsRes.ok) {
        const modelsData = await modelsRes.json();
        const list = Array.isArray(modelsData.data) ? modelsData.data : [];
        availableModelNames = list.map(m => m.id);

        // Filter out whisper, speech, vision-only, or guardrails
        const validChat = availableModelNames.filter(id =>
          !id.includes('whisper') &&
          !id.includes('guard') &&
          !id.includes('distil')
        );

        // Score models to prefer fast, high-limit conversational models
        validChat.sort((a, b) => {
          const score = id => {
            if (id.includes('llama-3.1-8b')) return 1;
            if (id.includes('llama-3.2-3b') || id.includes('llama-3.2-1b')) return 2;
            if (id.includes('llama-3.3-70b')) return 3;
            if (id.includes('llama3-8b')) return 4;
            if (id.includes('llama-3.1-70b')) return 5;
            if (id.includes('llama3-70b')) return 6;
            if (id.includes('gemma2')) return 7;
            if (id.includes('mixtral')) return 8;
            if (id.includes('qwen')) return 9;
            return 10;
          };
          return score(a) - score(b);
        });

        if (validChat.length > 0) {
          modelsToTry = validChat.slice(0, 4); // Pick top 4 best matches
        }
      }
    } catch (e) {
      console.warn('Could not dynamically list Groq models:', e);
    }

    // Fallback static list if dynamic discovery was empty or failed
    if (modelsToTry.length === 0) {
      modelsToTry = [
        'llama-3.1-8b-instant',
        'llama-3.3-70b-versatile',
        'llama3-8b-8192',
        'gemma2-9b-it'
      ];
    }

    let lastError = null;

    for (const model of modelsToTry) {
      try {
        const groqPayload = {
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            ...sanitizedHistory,
            { role: 'user', content: userMessage.slice(0, 600) }
          ],
          temperature: 0.4,
          max_tokens: 500
        };

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify(groqPayload)
        });

        if (response.ok) {
          const data = await response.json();
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            return {
              statusCode: 200,
              headers,
              body: JSON.stringify({ reply })
            };
          }
        }

        // If not ok, read error details
        const errText = await response.text();
        console.error(`Groq error with model ${model} (status ${response.status}):`, errText);

        let parsedMsg = errText;
        try {
          const parsed = JSON.parse(errText);
          parsedMsg = parsed.error?.message || errText;
        } catch (_) { }

        lastError = {
          status: response.status,
          message: parsedMsg,
          model
        };

        // If unauthorized (401), invalid key: no need to try other models
        if (response.status === 401) {
          return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
              reply: `⚠️ **Groq Authentication Error (401)**: ${parsedMsg}.\n\nPlease ensure your \`GROQ_API_KEY\` in Netlify (Site configuration > Environment variables) is a valid, active key from [Groq Console](https://console.groq.com/keys) without extra quotes or spaces, and that you have redeployed your site.`
            })
          };
        }

      } catch (callErr) {
        console.error(`Exception calling Groq with model ${model}:`, callErr);
        lastError = {
          status: 500,
          message: callErr.message || 'Network error',
          model
        };
      }
    }

    // If all models failed, provide the exact diagnosis
    const errorExplanation = lastError
      ? `Groq API returned (${lastError.status}) for ${lastError.model}: ${lastError.message}`
      : "Inference service unreachable";

    const availableInfo = availableModelNames.length > 0
      ? `\n\n**Models available to your API key:** \`${availableModelNames.join('`, `')}\``
      : '';

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: `⚠️ I had trouble connecting to Groq. **Detail:** ${errorExplanation}.${availableInfo}\n\nIn the meantime, feel free to review Vikash's projects above or connect with him directly via email (vikashch97600@gmail.com) or [WhatsApp](https://wa.me/919372483191)!`
      })
    };

  } catch (error) {
    console.error('Netlify function exception:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: 'Internal server error while processing request.'
      })
    };
  }
};
