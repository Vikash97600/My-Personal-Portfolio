document.addEventListener('DOMContentLoaded', () => {
    const projects = [
        ['panchayat', 'Panchayat', 'Resident report → AI triage → Committee review'],
        ['shiftly', 'Shiftly', 'Verification → Local shifts → Applications'],
        ['lockvault', 'LockVault', 'Key derivation → Encryption → Local storage'],
        ['ai-blog-generator', 'AI Blog Generator', 'Audio extraction → Transcription → Article draft']
    ];
    const current = projects.find(([slug]) => location.pathname.endsWith('/' + slug + '.html'));
    const home = current ? '../index.html' : '';
    const projectUrl = slug => (current ? '' : 'projects/') + slug + '.html';
    const recentKey = 'portfolio.recentProjects';
    const recent = document.querySelector('#recent-work');

    function historyList() {
        try {
            const saved = JSON.parse(localStorage.getItem(recentKey));
            if (Array.isArray(saved)) {
                return [...new Set(saved)].map(id => projects.find(([slug]) => slug === id)).filter(Boolean);
            }
        } catch {}
        return [];
    }

    function refreshHistory() {
        const list = historyList();
        if (current) {
            const ids = [current, ...list.filter(item => item !== current)].map(([slug]) => slug);
            try { localStorage.setItem(recentKey, JSON.stringify(ids)); } catch {}
            return;
        }
        recent.hidden = !list.length;
        recent.replaceChildren();
        if (!list.length) return;
        const label = document.createElement('small');
        label.textContent = 'Recently viewed';
        recent.append(label);
        for (const [slug, name] of list) {
            const link = document.createElement('a');
            link.href = projectUrl(slug);
            link.textContent = name;
            recent.append(link);
        }
        const clear = document.createElement('button');
        clear.textContent = 'Clear history';
        clear.onclick = () => {
            try { localStorage.removeItem(recentKey); } catch {}
            recent.hidden = true;
        };
        recent.append(clear);
    }
    window.addEventListener('pageshow', refreshHistory);
    if (recent) window.addEventListener('storage', event => {
        if (!event.key || event.key === recentKey) refreshHistory();
    });

    const navbar = document.querySelector('.navbar');
    if (current) {
        const bar = document.createElement('progress');
        bar.className = 'reading-progress';
        bar.setAttribute('aria-label', 'Case study reading progress');
        navbar.append(bar);
        const update = () => {
            const end = document.querySelector('main').getBoundingClientRect().bottom + scrollY - innerHeight;
            bar.value = end > 0 ? Math.min(1, Math.max(0, scrollY / end)) : 1;
        };
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        window.addEventListener('pageshow', update);
        new ResizeObserver(update).observe(document.querySelector('main'));
        update();
    } else {
        for (const [slug, name, workflow] of projects) {
            const link = document.querySelector('#work a:is(.screen,.row)[href="' + projectUrl(slug) + '"]');
            if (!link) continue;
            const preview = document.createElement('span');
            preview.className = 'quick-look';
            preview.setAttribute('aria-hidden', 'true');
            const caption = document.createElement('strong');
            caption.textContent = name + '  ↗';
            preview.append(caption, workflow);
            link.classList.add('preview-link');
            link.append(preview);
        }
    }

    const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    for (const button of document.querySelectorAll('main .btn.primary, .navbar .btn.primary')) {
        button.addEventListener('pointermove', event => {
            if (!motion.matches || event.pointerType !== 'mouse') return;
            const rect = button.getBoundingClientRect();
            const x = (event.clientX - rect.left) / rect.width - .5;
            const y = (event.clientY - rect.top) / rect.height - .5;
            button.style.translate = (x * 8) + 'px ' + (y * 6) + 'px';
        });
        const reset = () => button.style.removeProperty('translate');
        button.addEventListener('pointerleave', reset);
        button.addEventListener('pointercancel', reset);
        motion.addEventListener('change', reset);
    }

    const palette = document.createElement('dialog');
    palette.id = 'commands';
    palette.setAttribute('aria-label', 'Command palette');
    palette.innerHTML = `
        <header>
            <input type="search" autofocus autocomplete="off" placeholder="Search pages and actions" aria-label="Search pages and actions">
            <button class="square" data-close aria-label="Close commands">×</button>
        </header>
        <div class="command-list"></div>
        <small>↑ ↓ Navigate · Enter Choose · Esc Close</small>`;
    document.body.append(palette);
    const search = palette.querySelector('input');
    const list = palette.querySelector('.command-list');
    const trigger = document.createElement('button');
    trigger.className = 'command-trigger';
    trigger.setAttribute('aria-label', 'Open command palette');
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-keyshortcuts', 'Control+k Meta+k');
    trigger.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><span>Search</span><kbd></kbd>';
    trigger.querySelector('kbd').textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ K' : 'Ctrl K';
    const compact = matchMedia('(max-width: 800px)');
    function placeTrigger() {
        if (!current && compact.matches) document.querySelector('#links').append(trigger);
        else document.querySelector('#themeToggle').before(trigger);
    }
    placeTrigger();
    compact.addEventListener('change', placeTrigger);

    const commands = [
        ...['Home', 'Work', 'Experience', 'Expertise', 'About', 'Contact'].map(name =>
            [name, home + '#' + name.toLowerCase(), 'Section']),
        ['Achievements', home + '#recognition', 'Section'],
        ...projects.map(([slug, name]) => [name, projectUrl(slug), 'Case study']),
        ['Switch theme', '#themeToggle', 'Action'],
        ['Ask Vikash AI', '#chatLauncherBtn', 'Action']
    ];
    if (current) commands.unshift(['System architecture', '#architecture', 'Section'],
        ['Copy project link', '[data-copy]', 'Action']);
    else commands.unshift(['Recruiter brief', '.brief-trigger', 'Action'],
        ['Match a job description', '.match-trigger', 'Action'],
        ['Copy email', '.email [data-copy]', 'Action']);

    function filter() {
        list.replaceChildren();
        const query = search.value.trim().toLowerCase();
        for (const [name, target, type] of commands) {
            if (!(name + ' ' + type).toLowerCase().includes(query)) continue;
            const item = document.createElement('button');
            const hint = document.createElement('small');
            hint.textContent = type;
            item.append(name, hint);
            item.onclick = () => {
                palette.close();
                if (type === 'Action') document.querySelector(target)?.click();
                else location.href = target;
            };
            list.append(item);
        }
        if (!list.childElementCount) list.textContent = 'No matching pages or actions.';
        list.scrollTop = 0;
    }
    trigger.onclick = () => {
        search.value = '';
        filter();
        palette.showModal();
        search.focus();
    };
    search.oninput = filter;
    palette.onkeydown = event => {
        const buttons = [...list.children];
        if (!buttons.length) return;
        if (event.key === 'Enter' && event.target === search) {
            event.preventDefault();
            buttons[0].click();
        }
        if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
            event.preventDefault();
            const index = buttons.indexOf(event.target);
            const next = index + (event.key === 'ArrowDown' ? 1 : -1);
            if (index === -1 && next < -1) buttons.at(-1).focus();
            else (buttons[next] || search).focus();
        }
    };
    document.addEventListener('keydown', event => {
        if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k' || event.altKey || event.shiftKey) return;
        if (!palette.open && document.querySelector('dialog[open]')) return;
        event.preventDefault();
        if (event.repeat) return;
        if (palette.open) palette.close();
        else trigger.click();
    });
});
