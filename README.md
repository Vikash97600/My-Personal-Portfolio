# Vikash R. Chaurasiya | Python Backend Developer

[**Visit the portfolio**](https://vikash-personal-portfolio.netlify.app/) · [Resume (PDF)](Vikash-Chaurasiya-Resume.pdf) · [LinkedIn](https://www.linkedin.com/in/vikash97600/) · [Email](mailto:vikashch97600@gmail.com)

I’m a Python developer based in Mumbai, India, pursuing an MCA at TIMSCDR. I build Django applications, REST APIs and AI-assisted workflows. This repository contains the portfolio website and its integrations. Each project below has a separate source repository.

[![Vikash R. Chaurasiya — Python Backend Developer, specializing in Django, REST APIs, SQL and AI](assets/social.png)](https://vikash-personal-portfolio.netlify.app/)

## Selected projects

| Project | Engineering focus | Explore |
| --- | --- | --- |
| **Panchayat** | Django permissions for four housing society roles, visitor approvals and AI-assisted complaint triage | [Case study](https://vikash-personal-portfolio.netlify.app/projects/panchayat.html) · [Code](https://github.com/Vikash97600/Panchayat-housing-society) |
| **Shiftly** | Server-side location filtering, employer verification and application tracking for part-time jobs | [Case study](https://vikash-personal-portfolio.netlify.app/projects/shiftly.html) · [Code](https://github.com/Vikash97600/SHIFTLY) |
| **LockVault** | Browser-side encryption and offline storage with Web Crypto and IndexedDB | [Case study](https://vikash-personal-portfolio.netlify.app/projects/lockvault.html) · [Code](https://github.com/Vikash97600/LockVault) |
| **AI Blog Generator** | A Django pipeline that transcribes video with AssemblyAI and turns the transcript into an editable article | [Case study](https://vikash-personal-portfolio.netlify.app/projects/ai-blog-generator.html) · [Code](https://github.com/Vikash97600/AI-BLOG-GENERATOR-USING-YOUTUBE-VIDEOS) |

## For recruiters

Open **Recruiter brief** in the site header, or **Brief** on mobile, for a one-page summary of my skills, education and selected work. Choose **Print / PDF** to save a copy.

- **GenAI Ignite 2026** — First place at ICAIM for PrivacyGuard AI, a privacy risk analysis tool.
- **Avishkar Research Convention 2025–26** — District finalist with the TIMSCDR team for MediBuddy, a smart medicine box.

The [achievements section](https://vikash-personal-portfolio.netlify.app/#recognition) includes the Avishkar team, research posters and certificates.

## How the site works

Press **Ctrl+K** or **⌘K** to navigate, search projects or run actions. On mobile, open **Search** in the homepage menu. Hover or focus a project screenshot to preview its workflow. The homepage displays recently viewed case studies from local storage. **Clear history** removes that list.

To update availability, edit the text and `data-status` on the homepage’s `.availability` element. Use `open`, `limited` or `closed`. Keep the contact section, recruiter brief and assistant profile consistent with that status.

Each case study has a public copy link and a 1200 × 630 social card in `assets/web/*-share.png`. Keep the canonical URL, copy link and sharing metadata in sync if changing domains.

The site uses HTML, CSS and vanilla JavaScript. It supports light and dark themes, responsive WebP images, keyboard navigation and reduced motion. The static pages require no build step.

| Component | Implementation |
| --- | --- |
| [Homepage](index.html) and [case studies](projects/) | Static pages with shared [styles](css/main.css) and [interaction logic](js/main.js) |
| [Portfolio assistant](js/chatbot.js) | Sends questions to `/api/chat`. A [Netlify Function](netlify/functions/chat.js) supplies portfolio context and calls Groq. |
| [Contact form](https://vikash-personal-portfolio.netlify.app/#contact) | Sends submissions directly to a [Google Apps Script web app](google-apps-script/Code.gs), which validates the fields and writes to Google Sheets. |
| [Deployment](netlify.toml) | Publishes the repository root, serves functions from `netlify/functions/` and maps the chat endpoint. |

## Run locally

With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/Vikash97600/My-Personal-Portfolio.git
cd My-Personal-Portfolio
python -m http.server 8000 --bind 127.0.0.1
```

Open [http://127.0.0.1:8000](http://127.0.0.1:8000). On Windows, you can use `py` in place of `python`. Press `Ctrl+C` to stop the server.

**The static server does not run the chat function.** The contact form still points to the configured Google Apps Script endpoint, so a valid local submission can write to the live spreadsheet.

## Configure the integrations

### Portfolio assistant

1. Make a Groq API key available to the function through the `GROQ_API_KEY` environment variable. Keep the key out of browser scripts and version control.
2. To test the function locally, run `netlify dev` from the repository root with the Netlify CLI installed. Open the URL it prints.
3. For deployment, configure the same variable in Netlify with access for Functions. The assistant displays a contact fallback when the key is missing.

### AI job description matcher

Select **Match a job** on the homepage or open the matcher from the recruiter brief. Try the example and choose AI analysis or the local keyword check. Each report links to relevant projects and credentials and can be downloaded as a text file.

The [match function](netlify/functions/match.js) uses the existing server-side `GROQ_API_KEY` and the `/api/match` redirect. Use `netlify dev` for the AI path. Groq extracts technical terms from the submitted description. The function checks that terms appear in the text. The browser maps them to curated links in [matcher.js](js/matcher.js). Update those links and aliases when adding skills or projects.

The local check works on a static server and runs automatically if AI analysis fails. It detects a fixed vocabulary and cannot interpret negations or seniority. The comparison counts unique terms with linked evidence. It does not measure proficiency. Closing the dialog clears the input and report.

### Contact form

Follow the [Google Sheets setup guide](google-apps-script/README.md) to deploy your own copy of the script. Replace the `endpoint` constant in [js/main.js](js/main.js) with your web app’s `/exec` URL before testing submissions.

## Deploy and maintain

Connect the repository to Netlify and use the settings in [netlify.toml](netlify.toml). No frontend build command is required. Deploy the Apps Script web app separately.

When updating the portfolio, keep the homepage, recruiter brief, resume and `VIKASH_PROFILE_KNOWLEDGE` in [the chat function](netlify/functions/chat.js) consistent. If the public domain changes, update the sharing metadata, [sitemap](sitemap.xml), [robots.txt](robots.txt) and public links in this README.
