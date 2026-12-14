document.addEventListener('DOMContentLoaded', () => {
    const root = document.documentElement;
    const theme = document.querySelector('#themeToggle');
    function labelTheme() {
        theme.setAttribute('aria-label', root.dataset.theme === 'light' ? 'Use dark mode' : 'Use light mode');
    }
    labelTheme();
    theme.onclick = () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        labelTheme();
        try { localStorage.setItem('theme_preference', root.dataset.theme); } catch {}
    };

    const menu = document.querySelector('#menu');
    const links = document.querySelector('#links');
    if (menu) {
        function toggleMenu(open) {
            links.classList.toggle('open', open);
            menu.setAttribute('aria-expanded', String(open));
        }
        matchMedia('(max-width: 800px)').addEventListener('change', () => toggleMenu(false));
        menu.onclick = () => {
            toggleMenu(!links.classList.contains('open'));
            if (links.classList.contains('open')) links.querySelector('a').focus();
        };
        document.addEventListener('click', e => {
            if (!menu.contains(e.target)) toggleMenu(false);
        });
        document.addEventListener('focusin', e => {
            if (!links.contains(e.target) && e.target !== menu) toggleMenu(false);
        });
        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && links.classList.contains('open')) {
                toggleMenu(false);
                menu.focus();
            }
        });
        const sections = Array.from(links.children, link => [link, document.querySelector(link.hash)]);
        function updateCurrentSection() {
            const marker = Math.max(96, innerHeight * 0.3);
            for (const [link, section] of sections) {
                const { top, bottom } = section.getBoundingClientRect();
                const active = top <= marker && bottom > marker;
                if (active === link.classList.contains('active')) continue;
                link.classList.toggle('active', active);
                if (active) link.setAttribute('aria-current', 'location');
                else link.removeAttribute('aria-current');
            }
        }
        window.addEventListener('scroll', updateCurrentSection, { passive: true });
        window.addEventListener('resize', updateCurrentSection);
        updateCurrentSection();

        const brief = document.querySelector('#brief');
        document.querySelector('.brief-trigger').onclick = () => {
            brief.showModal();
            brief.querySelector('.brief-body').scrollTop = 0;
        };
        brief.querySelector('[data-print]').onclick = () => window.print();
        // PDFs saved from a local preview should still point to the public site.
        const projectLinks = [...brief.querySelectorAll('.row')];
        const paths = projectLinks.map(link => link.getAttribute('href'));
        window.addEventListener('beforeprint', () => {
            const site = document.querySelector('[property="og:url"]').content;
            projectLinks.forEach((link, i) => link.href = new URL(paths[i], site));
        });
        window.addEventListener('afterprint', () => {
            projectLinks.forEach((link, i) => link.setAttribute('href', paths[i]));
        });

        const viewer = document.querySelector('#viewer');
        const photos = [...document.querySelectorAll('.gallery a')];
        let index = 0;
        function preview(n) {
            index = (n + photos.length) % photos.length;
            const img = viewer.querySelector('img');
            img.src = photos[index].href;
            img.alt = photos[index].firstElementChild.alt;
            viewer.querySelector('output').textContent = (index + 1) + ' / ' + photos.length + ' · ' + img.alt;
        }
        photos.forEach((photo, n) => {
            photo.onclick = e => {
                e.preventDefault();
                photo.focus({ preventScroll: true });
                preview(n);
                viewer.showModal();
            };
        });
        viewer.querySelectorAll('[data-step]').forEach(btn => {
            btn.onclick = () => preview(index + Number(btn.dataset.step));
        });
        viewer.onkeydown = e => {
            if (e.key === 'ArrowLeft') preview(index - 1);
            if (e.key === 'ArrowRight') preview(index + 1);
        };
    }

    // Case-study screenshots stay linked to the original file without JavaScript.
    const screenshots = document.querySelectorAll('.featured-media-wrapper a');
    if (screenshots.length) {
        const preview = document.createElement('dialog');
        preview.className = 'preview';
        preview.setAttribute('aria-labelledby', 'previewTitle');
        preview.innerHTML = `
            <header>
                <strong id="previewTitle"></strong>
                <button type="button" data-zoom aria-pressed="false">Zoom in</button>
                <button type="button" class="square" data-close aria-label="Close preview">×</button>
            </header>
            <div tabindex="0" role="region" aria-label="Screenshot"><img alt=""></div>`;
        document.body.append(preview);
        const zoom = preview.querySelector('[data-zoom]');
        const frame = preview.querySelector('div');
        function setZoom(active) {
            preview.classList.toggle('zoomed', active);
            zoom.setAttribute('aria-pressed', String(active));
            zoom.textContent = active ? 'Fit image' : 'Zoom in';
            frame.scrollTo(0, 0);
        }
        zoom.onclick = () => {
            setZoom(!preview.classList.contains('zoomed'));
            frame.focus();
        };
        frame.querySelector('img').onclick = zoom.onclick;
        for (const link of screenshots) {
            link.setAttribute('aria-haspopup', 'dialog');
            link.onclick = event => {
                if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                link.focus({ preventScroll: true });
                const image = frame.querySelector('img');
                image.src = link.href;
                image.alt = link.querySelector('img').alt;
                preview.querySelector('strong').textContent = image.alt;
                setZoom(false);
                preview.showModal();
                frame.scrollTo(0, 0);
            };
        }
    }

    for (const btn of document.querySelectorAll('[data-copy]')) {
        const status = document.createElement('span');
        status.setAttribute('role', 'status');
        status.className = 'copy-result';
        btn.append(status);
        let reset;
        btn.onclick = async () => {
            try {
                await navigator.clipboard.writeText(btn.dataset.copy);
                clearTimeout(reset);
                const rect = btn.getBoundingClientRect();
                const offscreen = rect.top < 120 || rect.bottom > innerHeight;
                status.classList.toggle('floating-copy', offscreen);
                (offscreen ? document.body : btn).append(status);
                status.textContent = '✓ ' + (btn.dataset.confirm || 'Copied');
                reset = setTimeout(() => status.textContent = '', 1800);
            } catch {
                window.prompt('Copy this text', btn.dataset.copy);
            }
        };
    }
    document.addEventListener('click', e => {
        if (e.target.closest('[data-close]')) e.target.closest('dialog').close();
        if (e.target.matches('dialog')) {
            const rect = e.target.getBoundingClientRect();
            if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) e.target.close();
        }
    });
    if ('IntersectionObserver' in window) {
        const reveal = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting) continue;
                entry.target.classList.add('enter');
                reveal.unobserve(entry.target);
            }
        });
        document.querySelectorAll('.block,.case-study-section').forEach(el => reveal.observe(el));
    }

    const form = document.querySelector('#contactForm');
    if (!form) return;
    const endpoint = 'https://script.google.com/macros/s/AKfycbxzgeQPspwHhsUlsJkunM2PBsiDxKJGEdVNhXcMGtTGsDWAuxdomPjQ15Xek8GZrcZk/exec';
    const status = document.querySelector('#contactStatus');
    const submit = document.querySelector('#contactSubmitBtn');
    const fields = [...form.querySelectorAll('[required]')];

    function validate(field) {
        const invalid = !field.value.trim() || !field.validity.valid;
        field.setAttribute('aria-invalid', String(invalid));
        field.closest('.form-group').classList.toggle('has-error', invalid);
        return !invalid;
    }

    function report(message, error = false) {
        status.classList.toggle('error', error);
        status.textContent = message;
        status.hidden = false;
    }

    for (const field of fields) {
        field.addEventListener('input', () => {
            if (field.getAttribute('aria-invalid') === 'true') validate(field);
            status.hidden = true;
        });
    }
    form.addEventListener('submit', async event => {
        event.preventDefault();
        if (submit.disabled) return;
        const invalid = fields.filter(field => !validate(field));
        if (invalid.length) {
            invalid[0].focus();
            report('Please check the highlighted fields.', true);
            return;
        }
        const data = Object.fromEntries(new FormData(form));
        if (data._gotcha) return;
        for (const field of fields) data[field.name] = data[field.name].trim();

        status.hidden = true;
        submit.disabled = true;
        const label = submit.querySelector('.btn-text');
        label.textContent = 'Sending…';
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(data),
                signal: AbortSignal.timeout(25000)
            });
            if (!response.ok || (await response.json()).status !== 'success') throw Error('Unconfirmed submission');
            form.reset();
            report('Thank you! Your message has been sent.');
        } catch {
            report('Delivery could not be confirmed. Please email vikashch97600@gmail.com directly.', true);
        } finally {
            submit.disabled = false;
            label.textContent = 'Send message';
        }
    });
});
