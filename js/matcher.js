(() => {
    // The model extracts requirements. Only these curated sources can support a match.
    const sources = [
        {
            title: 'Panchayat', path: 'projects/panchayat.html',
            detail: 'Django permissions separate four roles. Gemini suggests complaint categories and priorities.',
            skills: ['Python', 'Django', 'MySQL', 'REST APIs', 'Gemini', 'Role-based access control', 'Structured JSON', 'AI integration']
        },
        {
            title: 'Shiftly', path: 'projects/shiftly.html',
            detail: 'Django filters nearby shifts and tracks employer verification and moderation history.',
            skills: ['Python', 'Django', 'MySQL', 'JavaScript', 'Bootstrap', 'Role-based access control', 'Audit logging']
        },
        {
            title: 'LockVault', path: 'projects/lockvault.html',
            detail: 'Web Crypto encrypts records before IndexedDB stores them for offline use.',
            skills: ['JavaScript', 'Web Crypto', 'IndexedDB', 'WebAuthn', 'PBKDF2', 'AES-GCM', 'Encryption', 'Service workers']
        },
        {
            title: 'AI Blog Generator', path: 'projects/ai-blog-generator.html',
            detail: 'Django coordinates audio extraction, speech recognition and article drafting.',
            skills: ['Python', 'Django', 'AssemblyAI', 'OpenRouter', 'Speech-to-text', 'AI integration', 'LLMs', 'yt-dlp']
        },
        { title: 'SQL certificate', path: 'assets/images/SQL Certificate.pdf', skills: ['SQL'] },
        { title: 'AWS Cloud Foundations', path: 'assets/images/AWS Cloud_Foundations Training Certificate.pdf', skills: ['AWS'] },
        { title: 'Foundational C#', path: 'assets/images/Csharp Microsoft certificate.png', skills: ['C#'] },
        { title: 'Generative AI in Action', path: 'assets/images/IBM Generative Ai.pdf', skills: ['Generative AI'] }
    ];
    // Prefer a project or certificate when it already documents a listed skill.
    const documented = new Set(sources.flatMap(source => source.skills.map(skill => skill.toLowerCase())));
    const listed = [...document.querySelectorAll('#expertise .skill small')]
        .flatMap(row => row.textContent.split(',').map(skill => skill.trim()))
        .filter(skill => skill && !documented.has(skill.toLowerCase()));
    sources.push({ title: 'Technical expertise', path: '#expertise', skills: listed });

    const aliases = {
        'REST APIs': ['REST', 'REST API', 'RESTful', 'RESTful API', 'RESTful APIs'],
        'Role-based access control': ['RBAC', 'role based access control'],
        'Django REST Framework': ['DRF'],
        'AI integration': ['AI integrations', 'AI workflows'],
        'Speech-to-text': ['speech to text', 'transcription'],
        'LLMs': ['LLM', 'large language models'],
        'Generative AI': ['GenAI'],
        'Service workers': ['service worker'],
        'Web Crypto': ['Web Crypto API'],
        'VS Code': ['Visual Studio Code'],
        'AWS': ['Amazon Web Services'],
        'C#': ['C sharp'],
        HTML: ['HTML5'], CSS: ['CSS3'], Bootstrap: ['Bootstrap 5'],
        React: ['React.js', 'ReactJS'], Vue: ['Vue.js', 'VueJS'],
        'Next.js': ['NextJS', 'Next JS'], 'Node.js': ['NodeJS', 'Node JS'],
        'Tailwind CSS': ['Tailwind', 'TailwindCSS'], TypeScript: ['TS'],
        PostgreSQL: ['Postgres'], JavaScript: ['JS'], Gemini: ['Google Gemini', 'Gemini API']
    };
    const keywords = new Map();
    const extra = ['Kubernetes', 'Redis', 'Celery', 'FastAPI', 'Flask', 'Java', 'Spring Boot',
        'GraphQL', 'Go', 'Rust', 'Azure', 'GCP', 'CI/CD',
        'Terraform', 'Linux', 'Pytest', 'Pandas', 'NumPy', 'Kafka', 'Microservices', 'Angular'];
    for (const name of [...sources.flatMap(source => source.skills), ...extra]) {
        for (const term of [name, ...aliases[name] || []]) keywords.set(term.toLowerCase(), name);
    }
    const patterns = [...keywords.keys()].sort((a, b) => b.length - a.length)
        .map(term => term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const pattern = new RegExp('(?<!\\w)(' + patterns.join('|') + ')(?!\\w)', 'gi');

    const dialog = document.querySelector('#matcher');
    const form = dialog.querySelector('form');
    const input = form.querySelector('textarea');
    const report = dialog.querySelector('#match-report');
    const summary = dialog.querySelector('#match-summary');
    const evidence = dialog.querySelector('#match-evidence');
    const status = dialog.querySelector('#match-status');
    const download = dialog.querySelector('#match-download');
    let request;

    function edit() {
        request?.abort();
        request = null;
        status.textContent = '';
        form.hidden = false;
        report.hidden = true;
        form.querySelectorAll('[type=submit]').forEach(button => button.disabled = false);
        input.setCustomValidity('');
        dialog.querySelector('#match-count').textContent = input.value.length.toLocaleString('en-US') + ' / 10,000';
    }
    document.querySelectorAll('.match-trigger').forEach(button => {
        button.onclick = () => {
            dialog.showModal();
            input.focus();
        };
    });
    input.oninput = edit;
    dialog.querySelector('#match-example').onclick = () => {
        input.value = 'Python backend developer\nBuild REST APIs with Django and MySQL. Implement role-based access control. Experience with Docker is required. Redis and AWS are preferred.';
        edit();
        input.focus();
    };
    function clear() {
        input.value = '';
        edit();
        evidence.replaceChildren();
        summary.textContent = '';
        download.onclick = null;
    }
    dialog.onclose = clear;
    dialog.querySelector('#match-clear').onclick = () => { clear(); input.focus(); };
    dialog.querySelector('#match-edit').onclick = () => { edit(); input.focus(); };

    function add(tag, text) {
        const node = document.createElement(tag);
        node.textContent = text;
        evidence.append(node);
        return node;
    }

    function render(terms, mode) {
        const skills = new Map();
        for (const { name, preferred } of terms) {
            const label = keywords.get(name.toLowerCase()) || name;
            if (!skills.has(label) || !preferred) skills.set(label, label + (preferred ? ' (preferred)' : ''));
        }
        if (!skills.size) {
            edit();
            status.textContent = mode + ' No technical terms identified. Try adding specific tools or languages.';
            return;
        }
        const linked = new Set();
        const matches = sources.map(source => {
            const hits = source.skills.filter(skill => skills.has(skill));
            hits.forEach(skill => linked.add(skill));
            return { ...source, hits };
        }).filter(source => source.hits.length);
        const projects = matches.filter(source => source.detail).sort((a, b) => b.hits.length - a.hits.length);
        const other = matches.filter(source => !source.detail);
        const gaps = [...skills.keys()].filter(name => !linked.has(name));
        const site = document.querySelector('[property="og:url"]').content;
        summary.textContent = linked.size + ' of ' + skills.size + ' terms have portfolio evidence';
        const lines = ['Vikash R. Chaurasiya | Python Backend Developer', 'vikashch97600@gmail.com', site, '', mode, summary.textContent];
        evidence.replaceChildren();
        for (const [heading, group] of [['Relevant projects', projects], ['Listed skills and training', other]]) {
            if (!group.length) continue;
            add('h3', heading);
            lines.push('', heading);
            for (const source of group) {
                const link = add('a', '');
                link.href = source.path;
                link.target = '_blank';
                link.rel = 'noopener';
                const title = document.createElement('strong');
                title.textContent = source.title + ' ↗';
                const labels = document.createElement('span');
                labels.textContent = source.hits.map(skill => skills.get(skill)).join(' · ');
                link.append(title, labels);
                if (source.detail) {
                    const detail = document.createElement('small');
                    detail.textContent = source.detail;
                    link.append(detail);
                }
                lines.push(source.title, labels.textContent, source.detail || '', new URL(source.path, site).href);
            }
        }
        if (gaps.length) {
            add('h3', 'No linked evidence');
            const missing = gaps.map(name => skills.get(name)).join(' · ');
            add('p', missing);
            lines.push('', 'No linked evidence', missing);
        }
        const note = 'This comparison covers identified terms only. Verify proficiency and experience separately.';
        add('small', note);
        lines.push('', note);
        download.onclick = () => {
            const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
            const link = document.createElement('a');
            link.href = url;
            link.download = 'Vikash-Chaurasiya-role-brief.txt';
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
        };
        status.textContent = mode;
        form.hidden = true;
        report.hidden = false;
        summary.focus({ preventScroll: true });
        dialog.querySelector('.match-body').scrollTop = 0;
    }

    form.onsubmit = async event => {
        event.preventDefault();
        const description = input.value.trim();
        if (!description) {
            input.setCustomValidity('Enter a job description.');
            input.reportValidity();
            return;
        }
        const local = () => (description.match(pattern) || []).map(name => ({ name }));
        if (event.submitter?.value === 'local') {
            render(local(), 'Local keyword check · Mentions only, including optional or excluded terms.');
            return;
        }
        const controller = new AbortController();
        request = controller;
        form.querySelectorAll('[type=submit]').forEach(button => button.disabled = true);
        status.textContent = 'Finding technical requirements…';
        const timeout = setTimeout(() => controller.abort(), 15000);
        let reason = 'Could not reach the AI service.';
        try {
            const response = await fetch('/api/match', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ description }), signal: controller.signal
            });
            if (!response.ok) {
                const { error } = await response.json().catch(() => ({}));
                if (error === 'busy') reason = 'AI request limit reached. Please try again later.';
                else if (error === 'configuration' || error === 'authorization') reason = 'The AI service needs a configuration update.';
                else if (error === 'timeout') reason = 'AI analysis timed out.';
                else reason = 'AI analysis is temporarily unavailable.';
                throw new Error();
            }
            const { terms } = await response.json();
            if (!Array.isArray(terms)) throw new Error();
            if (request === controller) render(terms, 'AI analysis · Review the extracted requirements against the original description.');
        } catch {
            if (controller.signal.aborted) reason = 'AI analysis timed out.';
            if (request === controller) render(local(), reason + ' Showing local keyword mentions, including optional or excluded terms.');
        } finally {
            clearTimeout(timeout);
            if (request === controller) request = null;
        }
    };
})();
