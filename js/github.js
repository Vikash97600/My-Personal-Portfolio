/**
 * Vikash Portfolio — GitHub Activity Engine
 * Dynamically fetches live GitHub profile, repositories, language distribution,
 * and 12-month contribution heatmap with localStorage caching and rate-limit resilience.
 */

(function () {
    'use strict';

    const GITHUB_USERNAME = 'Vikash97600';
    const GITHUB_API_BASE = 'https://api.github.com';
    const CONTRIB_API_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;
    const CACHE_KEY = 'vikash_github_activity_v1';
    const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
    const MAX_LANGUAGE_REPOS = 10;

    // Prioritized meaningful repositories matching portfolio flagship systems
    const PRIORITY_REPO_PATTERNS = [
        'panchayat',
        'ai-blog-generator',
        'shiftly',
        'lockvault',
        'employee-record-management'
    ];

    // Authentic GitHub Linguist language colors
    const LANGUAGE_COLORS = {
        Python: '#3572A5',
        JavaScript: '#F1E05A',
        HTML: '#E34C26',
        CSS: '#563D7C',
        Java: '#B07219',
        TypeScript: '#3178C6',
        'C#': '#178600',
        'C++': '#F34B7D',
        C: '#555555',
        Shell: '#89E051',
        Dockerfile: '#384D54',
        SQL: '#E38C00',
        PLpgSQL: '#336790',
        'Jupyter Notebook': '#DA5B0B',
        SCSS: '#C6538C',
        PHP: '#4F5D95',
        Go: '#00ADD8',
        Rust: '#DEA584',
        Vue: '#41B883'
    };

    const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // DOM References
    const statusBanner = document.getElementById('ghStatusBanner');
    const profileCard = document.getElementById('ghProfileCard');
    const statsGrid = document.getElementById('ghStatsGrid');
    const calendarCard = document.getElementById('ghCalendarCard');
    const languagesCard = document.getElementById('ghLanguagesCard');
    const reposGrid = document.getElementById('ghReposGrid');

    if (!profileCard || !statsGrid || !calendarCard || !languagesCard || !reposGrid) {
        return;
    }

    // --------------------------------------------------------------------------
    // Helpers: Security, Formatting & Storage
    // --------------------------------------------------------------------------

    function escapeHtml(value) {
        if (value === null || value === undefined) return '';
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeUrl(url, fallback = `https://github.com/${GITHUB_USERNAME}`) {
        if (!url || typeof url !== 'string') return fallback;
        try {
            const parsed = new URL(url);
            if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
                return parsed.href;
            }
        } catch (e) {
            return fallback;
        }
        return fallback;
    }

    function formatNumber(num) {
        const n = Number(num);
        if (!Number.isFinite(n)) return '0';
        return n.toLocaleString('en-US');
    }

    function formatRelativeDate(isoDate) {
        if (!isoDate) return '';
        const date = new Date(isoDate);
        if (Number.isNaN(date.getTime())) return '';
        const diffDays = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) return 'Updated today';
        if (diffDays === 1) return 'Updated yesterday';
        if (diffDays < 30) return `Updated ${diffDays}d ago`;
        const months = Math.floor(diffDays / 30);
        if (months < 12) return `Updated ${months}mo ago`;
        return `Updated ${date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;
    }

    function formatFullUtcDate(isoYmd) {
        const parts = String(isoYmd).split('-').map(Number);
        if (parts.length !== 3) return isoYmd;
        const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
        return d.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            timeZone: 'UTC'
        });
    }

    function readCache() {
        try {
            const raw = localStorage.getItem(CACHE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.timestamp || !parsed.data) return null;
            const isFresh = (Date.now() - parsed.timestamp) < CACHE_TTL_MS;
            return { ...parsed, isFresh };
        } catch (e) {
            return null;
        }
    }

    function writeCache(data) {
        try {
            localStorage.setItem(CACHE_KEY, JSON.stringify({
                timestamp: Date.now(),
                data
            }));
        } catch (e) {
            // Storage quota or privacy mode restriction; fail silently
        }
    }

    function getLanguageColor(lang) {
        return LANGUAGE_COLORS[lang] || '#8B5CF6';
    }

    // --------------------------------------------------------------------------
    // Fetchers with Rate-Limit & Error Handling
    // --------------------------------------------------------------------------

    async function fetchJson(url) {
        const response = await fetch(url, {
            headers: {
                Accept: 'application/vnd.github+json'
            }
        });

        const rateRemainingHeader = response.headers.get('X-RateLimit-Remaining');
        const rateResetHeader = response.headers.get('X-RateLimit-Reset');
        const rateRemaining = rateRemainingHeader !== null ? Number(rateRemainingHeader) : null;
        const rateReset = rateResetHeader !== null ? Number(rateResetHeader) : null;

        if (!response.ok) {
            const err = new Error(`Request failed (${response.status})`);
            err.status = response.status;
            err.isRateLimit = (response.status === 403 || response.status === 429) && rateRemaining === 0;
            err.rateReset = rateReset;
            throw err;
        }

        const data = await response.json();
        return { data, rateRemaining, rateReset };
    }

    async function fetchContributionCalendar() {
        const response = await fetch(CONTRIB_API_URL);
        if (!response.ok) {
            throw new Error(`Contribution service returned ${response.status}`);
        }
        const json = await response.json();
        if (!json || !Array.isArray(json.contributions)) {
            throw new Error('Unexpected contribution payload');
        }
        return json;
    }

    /**
     * Select up to `MAX_LANGUAGE_REPOS` original (non-fork) repositories for byte-level
     * language querying so unauthenticated GitHub rate limits are respected.
     */
    async function computeLanguageBreakdown(repos, rateRemaining) {
        const originalRepos = repos.filter(r => !r.fork && r.size > 0);
        const candidates = originalRepos.length > 0 ? originalRepos : repos.filter(r => r.size > 0);

        if (candidates.length === 0) {
            return { items: [], mode: 'empty' };
        }

        const canFetchDetailed = rateRemaining === null || rateRemaining >= 12;

        if (canFetchDetailed) {
            const topForLangs = [...candidates]
                .sort((a, b) => {
                    const aPriority = isPriorityRepo(a.name) ? 1 : 0;
                    const bPriority = isPriorityRepo(b.name) ? 1 : 0;
                    if (aPriority !== bPriority) return bPriority - aPriority;
                    return new Date(b.pushed_at) - new Date(a.pushed_at);
                })
                .slice(0, MAX_LANGUAGE_REPOS);

            const langResults = await Promise.allSettled(
                topForLangs.map(repo =>
                    fetchJson(`${GITHUB_API_BASE}/repos/${encodeURIComponent(GITHUB_USERNAME)}/${encodeURIComponent(repo.name)}/languages`)
                )
            );

            const byteTotals = {};
            let successCount = 0;

            langResults.forEach(res => {
                if (res.status === 'fulfilled' && res.value && res.value.data) {
                    successCount++;
                    const langMap = res.value.data;
                    Object.keys(langMap).forEach(lang => {
                        const bytes = Number(langMap[lang]) || 0;
                        if (bytes > 0) {
                            byteTotals[lang] = (byteTotals[lang] || 0) + bytes;
                        }
                    });
                }
            });

            const totalBytes = Object.values(byteTotals).reduce((sum, v) => sum + v, 0);
            if (successCount > 0 && totalBytes > 0) {
                const sorted = Object.entries(byteTotals)
                    .sort((a, b) => b[1] - a[1])
                    .map(([name, bytes]) => ({
                        name,
                        value: bytes,
                        percentage: (bytes / totalBytes) * 100,
                        color: getLanguageColor(name)
                    }));

                return {
                    items: groupSmallLanguages(sorted),
                    mode: 'bytes',
                    repoCount: successCount
                };
            }
        }

        // Honest fallback when detailed /languages endpoints are skipped due to tight rate limits
        const repoLangCounts = {};
        candidates.forEach(repo => {
            if (repo.language) {
                repoLangCounts[repo.language] = (repoLangCounts[repo.language] || 0) + 1;
            }
        });

        const totalTagged = Object.values(repoLangCounts).reduce((sum, v) => sum + v, 0);
        if (totalTagged === 0) {
            return { items: [], mode: 'empty' };
        }

        const sortedFallback = Object.entries(repoLangCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([name, count]) => ({
                name,
                value: count,
                percentage: (count / totalTagged) * 100,
                color: getLanguageColor(name)
            }));

        return {
            items: groupSmallLanguages(sortedFallback),
            mode: 'repos',
            repoCount: totalTagged
        };
    }

    function groupSmallLanguages(items) {
        if (items.length <= 6) return items;
        const primary = items.slice(0, 5);
        const rest = items.slice(5);
        const otherPct = rest.reduce((sum, item) => sum + item.percentage, 0);
        const otherVal = rest.reduce((sum, item) => sum + item.value, 0);
        if (otherPct > 0.1) {
            primary.push({
                name: 'Other',
                value: otherVal,
                percentage: otherPct,
                color: '#71717A'
            });
        }
        return primary;
    }

    function isPriorityRepo(name) {
        const lower = String(name || '').toLowerCase();
        return PRIORITY_REPO_PATTERNS.some(pattern => lower.includes(pattern));
    }

    function selectFeaturedRepos(repos) {
        if (!Array.isArray(repos) || repos.length === 0) return [];

        // Exclude profile README repository & empty forks unless needed
        const nonProfile = repos.filter(repo =>
            repo.name &&
            repo.name.toLowerCase() !== GITHUB_USERNAME.toLowerCase()
        );

        const scored = nonProfile.map(repo => {
            const lower = repo.name.toLowerCase();
            let priorityIndex = PRIORITY_REPO_PATTERNS.findIndex(p => lower.includes(p));
            let score = 0;

            if (priorityIndex !== -1) {
                score += 1000 - (priorityIndex * 100);
            }
            if (!repo.fork) score += 120;
            if (repo.description && repo.description.trim().length > 0) score += 60;
            if (repo.language) score += 25;
            score += (repo.stargazers_count || 0) * 40;
            score += (repo.forks_count || 0) * 20;

            // Recency bonus (up to +30)
            const daysSincePush = Math.max(0, (Date.now() - new Date(repo.pushed_at).getTime()) / (1000 * 60 * 60 * 24));
            score += Math.max(0, 30 - (daysSincePush / 12));

            return { repo, score };
        });

        scored.sort((a, b) => b.score - a.score);
        return scored.slice(0, 4).map(entry => entry.repo);
    }

    async function loadGitHubPayload(forceRefresh = false) {
        const cached = readCache();
        if (!forceRefresh && cached && cached.isFresh) {
            return { payload: cached.data, fromCache: true, stale: false, cachedAt: cached.timestamp };
        }

        try {
            const [userRes, reposRes, contribRes] = await Promise.allSettled([
                fetchJson(`${GITHUB_API_BASE}/users/${GITHUB_USERNAME}`),
                fetchJson(`${GITHUB_API_BASE}/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`),
                fetchContributionCalendar()
            ]);

            if (userRes.status === 'rejected' || reposRes.status === 'rejected') {
                const primaryErr = userRes.status === 'rejected' ? userRes.reason : reposRes.reason;
                throw primaryErr;
            }

            const user = userRes.value.data;
            const repos = Array.isArray(reposRes.value.data) ? reposRes.value.data : [];
            const rateRemaining = reposRes.value.rateRemaining;
            const contributions = contribRes.status === 'fulfilled' ? contribRes.value : null;

            const languages = await computeLanguageBreakdown(repos, rateRemaining);

            const totalStars = repos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
            const totalForks = repos.reduce((sum, r) => sum + (Number(r.forks_count) || 0), 0);
            const featuredRepos = selectFeaturedRepos(repos);

            const payload = {
                user,
                stats: {
                    publicRepos: Number(user.public_repos) || repos.length,
                    followers: Number(user.followers) || 0,
                    following: Number(user.following) || 0,
                    totalStars,
                    totalForks,
                    lastYearContributions: contributions && contributions.total && typeof contributions.total.lastYear === 'number'
                        ? contributions.total.lastYear
                        : null
                },
                contributions,
                languages,
                featuredRepos
            };

            writeCache(payload);
            return { payload, fromCache: false, stale: false, cachedAt: Date.now() };
        } catch (err) {
            if (cached && cached.data) {
                return {
                    payload: cached.data,
                    fromCache: true,
                    stale: true,
                    cachedAt: cached.timestamp,
                    error: err
                };
            }
            throw err;
        }
    }

    // --------------------------------------------------------------------------
    // Renderers
    // --------------------------------------------------------------------------

    function showStatusBanner(type, messageHtml, showRetry = false) {
        if (!statusBanner) return;
        statusBanner.className = `gh-status-banner gh-status-${type}`;
        statusBanner.innerHTML = `
            <div class="gh-status-content">
                <i class="fa-solid ${type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info'}" aria-hidden="true"></i>
                <span>${messageHtml}</span>
            </div>
            ${showRetry ? '<button type="button" class="gh-retry-btn" id="ghRetryBtn"><i class="fa-solid fa-rotate-right"></i> Retry</button>' : ''}
        `;
        statusBanner.hidden = false;

        const retryBtn = document.getElementById('ghRetryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', () => initGitHubSection(true));
        }
    }

    function hideStatusBanner() {
        if (!statusBanner) return;
        statusBanner.hidden = true;
        statusBanner.innerHTML = '';
    }

    function renderProfileHeader(user) {
        const displayName = escapeHtml(user.name || 'Vikash Chaurasiya');
        const login = escapeHtml(user.login || GITHUB_USERNAME);
        const bio = escapeHtml(
            (user.bio && user.bio.trim()) ||
            'Python & Django Backend Developer building REST APIs, database-driven platforms, and practical AI applications.'
        );
        const avatarUrl = safeUrl(user.avatar_url, `https://github.com/${GITHUB_USERNAME}.png`);
        const profileUrl = safeUrl(user.html_url, `https://github.com/${GITHUB_USERNAME}`);
        const location = user.location ? escapeHtml(user.location) : '';

        profileCard.innerHTML = `
            <div class="gh-profile-main">
                <div class="gh-avatar-wrap">
                    <img src="${avatarUrl}" alt="${displayName} GitHub avatar" class="gh-avatar" loading="lazy" width="76" height="76">
                    <span class="gh-avatar-badge" title="GitHub Developer Profile" aria-hidden="true">
                        <i class="fa-brands fa-github"></i>
                    </span>
                </div>
                <div class="gh-profile-meta">
                    <div class="gh-name-row">
                        <h3 class="gh-display-name">${displayName}</h3>
                        <span class="gh-username-pill">@${login}</span>
                    </div>
                    <p class="gh-profile-bio">${bio}</p>
                    ${location ? `<div class="gh-profile-submeta"><i class="fa-solid fa-location-dot" aria-hidden="true"></i> <span>${location}</span></div>` : ''}
                </div>
            </div>
            <div class="gh-profile-actions">
                <button type="button" class="btn outline small gh-refresh-btn" id="ghRefreshBtn" title="Refresh live GitHub data" aria-label="Refresh live GitHub data">
                    <i class="fa-solid fa-rotate"></i> <span>Sync</span>
                </button>
                <a href="${profileUrl}" target="_blank" rel="noopener noreferrer" class="btn primary small">
                    <i class="fa-brands fa-github"></i> VIEW GITHUB PROFILE <span class="arrow">→</span>
                </a>
            </div>
        `;

        const refreshBtn = document.getElementById('ghRefreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', () => {
                refreshBtn.disabled = true;
                refreshBtn.classList.add('is-spinning');
                initGitHubSection(true);
            });
        }
    }

    function renderStatsCards(stats) {
        const items = [
            {
                label: 'Public Repos',
                value: stats.publicRepos,
                icon: 'fa-solid fa-book-bookmark',
                accent: 'purple'
            },
            {
                label: 'Followers',
                value: stats.followers,
                icon: 'fa-solid fa-users',
                accent: 'cyan'
            },
            {
                label: 'Following',
                value: stats.following,
                icon: 'fa-solid fa-user-plus',
                accent: 'purple'
            },
            {
                label: 'Total Stars',
                value: stats.totalStars,
                icon: 'fa-regular fa-star',
                accent: 'amber'
            },
            {
                label: 'Total Forks',
                value: stats.totalForks,
                icon: 'fa-solid fa-code-fork',
                accent: 'cyan'
            }
        ];

        // Include Total Contributions ONLY when authentic contribution service data is present
        if (typeof stats.lastYearContributions === 'number') {
            items.push({
                label: 'Contributions (12m)',
                value: stats.lastYearContributions,
                icon: 'fa-solid fa-fire-flame-curved',
                accent: 'emerald'
            });
        }

        statsGrid.innerHTML = items.map(item => `
            <div class="gh-stat-card">
                <div class="gh-stat-top">
                    <span class="gh-stat-label">${escapeHtml(item.label)}</span>
                    <span class="gh-stat-icon gh-accent-${item.accent}" aria-hidden="true">
                        <i class="${item.icon}"></i>
                    </span>
                </div>
                <div class="gh-stat-value" data-count-target="${item.value}">0</div>
            </div>
        `).join('');

        observeStatCountUps();
    }

    function observeStatCountUps() {
        const valueNodes = statsGrid.querySelectorAll('[data-count-target]');
        if (!valueNodes.length) return;

        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || !('IntersectionObserver' in window)) {
            valueNodes.forEach(node => {
                node.textContent = formatNumber(node.getAttribute('data-count-target'));
            });
            return;
        }

        let animated = false;
        const observer = new IntersectionObserver((entries, obs) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !animated) {
                    animated = true;
                    obs.disconnect();
                    valueNodes.forEach(node => animateCount(node, Number(node.getAttribute('data-count-target')) || 0));
                }
            });
        }, { threshold: 0.2 });

        observer.observe(statsGrid);
    }

    function animateCount(element, target) {
        if (target <= 0) {
            element.textContent = '0';
            return;
        }
        const duration = 700;
        const start = performance.now();

        function step(now) {
            const progress = Math.min(1, (now - start) / duration);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            element.textContent = formatNumber(Math.round(target * eased));
            if (progress < 1) {
                requestAnimationFrame(step);
            } else {
                element.textContent = formatNumber(target);
            }
        }

        requestAnimationFrame(step);
    }

    function renderContributionCalendar(contributionsPayload) {
        if (!contributionsPayload || !Array.isArray(contributionsPayload.contributions) || contributionsPayload.contributions.length === 0) {
            calendarCard.innerHTML = `
                <div class="gh-panel-header">
                    <div>
                        <span class="gh-panel-eyebrow">CONTRIBUTION HEATMAP</span>
                        <h3 class="gh-panel-title">Last 12 Months Activity</h3>
                    </div>
                </div>
                <div class="gh-empty-state">
                    <i class="fa-regular fa-calendar-xmark" aria-hidden="true"></i>
                    <p>Live contribution calendar data is temporarily unavailable from the external contribution service. You can view the full contribution graph directly on <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" rel="noopener noreferrer">GitHub</a>.</p>
                </div>
            `;
            return;
        }

        const days = contributionsPayload.contributions;
        const totalLastYear = contributionsPayload.total && typeof contributionsPayload.total.lastYear === 'number'
            ? contributionsPayload.total.lastYear
            : days.reduce((sum, d) => sum + (Number(d.count) || 0), 0);

        // Align first day into Sunday-Saturday week columns
        const firstParts = String(days[0].date).split('-').map(Number);
        const firstUtcDate = new Date(Date.UTC(firstParts[0], firstParts[1] - 1, firstParts[2]));
        const leadingPad = firstUtcDate.getUTCDay(); // 0=Sun .. 6=Sat

        const paddedCells = [];
        for (let i = 0; i < leadingPad; i++) {
            paddedCells.push(null);
        }
        days.forEach(d => paddedCells.push(d));

        const totalWeeks = Math.ceil(paddedCells.length / 7);
        const monthPositions = [];
        let lastMonthLabeled = -1;

        for (let weekIdx = 0; weekIdx < totalWeeks; weekIdx++) {
            const weekSlice = paddedCells.slice(weekIdx * 7, weekIdx * 7 + 7);
            const firstRealDay = weekSlice.find(Boolean);
            if (!firstRealDay) continue;

            // Check if this week starts a month or contains the 1st of a month
            let labelMonth = null;
            for (const dayObj of weekSlice) {
                if (!dayObj) continue;
                const [, m, d] = String(dayObj.date).split('-').map(Number);
                if (d === 1) {
                    labelMonth = m - 1;
                    break;
                }
            }
            if (labelMonth === null && weekIdx === 0) {
                const [, m] = String(firstRealDay.date).split('-').map(Number);
                labelMonth = m - 1;
            }

            if (labelMonth !== null && labelMonth !== lastMonthLabeled) {
                const prev = monthPositions[monthPositions.length - 1];
                // Avoid cramped month labels when first week is partial
                if (!prev || weekIdx - prev.weekIdx >= 3) {
                    monthPositions.push({ weekIdx, label: MONTH_NAMES[labelMonth] });
                    lastMonthLabeled = labelMonth;
                } else if (prev && prev.weekIdx === 0 && weekIdx <= 2) {
                    prev.weekIdx = weekIdx;
                    prev.label = MONTH_NAMES[labelMonth];
                    lastMonthLabeled = labelMonth;
                }
            }
        }

        const monthLabelsHtml = monthPositions
            .map(m => `<span class="gh-month-label" style="grid-column: ${m.weekIdx + 1};">${m.label}</span>`)
            .join('');

        const cellsHtml = paddedCells.map(cell => {
            if (!cell) {
                return '<span class="gh-day-cell is-empty" aria-hidden="true"></span>';
            }
            const count = Number(cell.count) || 0;
            const level = Math.min(4, Math.max(0, Number(cell.level) || 0));
            const labelDate = formatFullUtcDate(cell.date);
            const countText = count === 1 ? '1 contribution' : `${count} contributions`;
            const ariaLabel = `${countText} on ${labelDate}`;

            return `<button type="button" class="gh-day-cell" data-level="${level}" data-date="${escapeHtml(labelDate)}" data-count="${count}" aria-label="${escapeHtml(ariaLabel)}"></button>`;
        }).join('');

        calendarCard.innerHTML = `
            <div class="gh-panel-header">
                <div>
                    <span class="gh-panel-eyebrow">CONTRIBUTION HEATMAP</span>
                    <h3 class="gh-panel-title">${formatNumber(totalLastYear)} contributions in the last 12 months</h3>
                </div>
                <div class="gh-heatmap-controls">
                    <span class="gh-scroll-hint" aria-hidden="true">
                        <i class="fa-solid fa-arrows-left-right"></i> Swipe calendar
                    </span>
                    <div class="gh-heatmap-legend" aria-label="Contribution intensity legend">
                        <span>Less</span>
                        <span class="gh-legend-box" data-level="0" title="0 contributions"></span>
                        <span class="gh-legend-box" data-level="1" title="Low activity"></span>
                        <span class="gh-legend-box" data-level="2" title="Moderate activity"></span>
                        <span class="gh-legend-box" data-level="3" title="High activity"></span>
                        <span class="gh-legend-box" data-level="4" title="Peak activity"></span>
                        <span>More</span>
                    </div>
                </div>
            </div>

            <div class="gh-heatmap-outer">
                <div class="gh-heatmap-scroll" id="ghHeatmapScroll">
                    <div class="gh-heatmap-grid-wrap" style="--gh-weeks: ${totalWeeks};">
                        <div class="gh-weekday-col" aria-hidden="true">
                            <span></span>
                            <span>Mon</span>
                            <span></span>
                            <span>Wed</span>
                            <span></span>
                            <span>Fri</span>
                            <span></span>
                        </div>
                        <div class="gh-calendar-main">
                            <div class="gh-month-row" style="grid-template-columns: repeat(${totalWeeks}, minmax(0, 1fr));">
                                ${monthLabelsHtml}
                            </div>
                            <div class="gh-days-grid" role="grid" aria-label="GitHub contribution calendar">
                                ${cellsHtml}
                            </div>
                        </div>
                    </div>
                </div>
                <div class="gh-heatmap-tooltip" id="ghHeatmapTooltip" role="tooltip" hidden></div>
            </div>
        `;

        bindHeatmapTooltip();

        // On smaller viewports where horizontal scroll exists, default scroll to most recent weeks
        const scrollWrap = document.getElementById('ghHeatmapScroll');
        if (scrollWrap && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
            scrollWrap.scrollLeft = scrollWrap.scrollWidth;
        }
    }

    function bindHeatmapTooltip() {
        const outer = calendarCard.querySelector('.gh-heatmap-outer');
        const grid = calendarCard.querySelector('.gh-days-grid');
        const tooltip = document.getElementById('ghHeatmapTooltip');
        if (!outer || !grid || !tooltip) return;

        function positionTooltip(targetCell) {
            const count = Number(targetCell.getAttribute('data-count')) || 0;
            const dateStr = targetCell.getAttribute('data-date') || '';
            const countLabel = count === 0 ? 'No contributions' : (count === 1 ? '1 contribution' : `${count} contributions`);

            tooltip.innerHTML = `<strong>${escapeHtml(countLabel)}</strong> <span>on ${escapeHtml(dateStr)}</span>`;
            tooltip.hidden = false;

            const outerRect = outer.getBoundingClientRect();
            const cellRect = targetCell.getBoundingClientRect();
            const tipRect = tooltip.getBoundingClientRect();

            let left = (cellRect.left - outerRect.left) + (cellRect.width / 2) - (tipRect.width / 2);
            left = Math.max(8, Math.min(left, outerRect.width - tipRect.width - 8));

            const top = (cellRect.top - outerRect.top) - tipRect.height - 8;
            tooltip.style.left = `${left}px`;
            tooltip.style.top = `${Math.max(-8, top)}px`;
        }

        function hideTooltip() {
            tooltip.hidden = true;
        }

        grid.addEventListener('mouseover', e => {
            const cell = e.target.closest('.gh-day-cell:not(.is-empty)');
            if (cell) positionTooltip(cell);
        });

        grid.addEventListener('focusin', e => {
            const cell = e.target.closest('.gh-day-cell:not(.is-empty)');
            if (cell) positionTooltip(cell);
        });

        grid.addEventListener('click', e => {
            const cell = e.target.closest('.gh-day-cell:not(.is-empty)');
            if (cell) positionTooltip(cell);
        });

        grid.addEventListener('mouseleave', hideTooltip);
        grid.addEventListener('focusout', e => {
            if (!grid.contains(e.relatedTarget)) hideTooltip();
        });

        const scrollWrap = document.getElementById('ghHeatmapScroll');
        if (scrollWrap) {
            scrollWrap.addEventListener('scroll', hideTooltip, { passive: true });
        }
    }

    function renderLanguageStats(languagesData) {
        if (!languagesData || !Array.isArray(languagesData.items) || languagesData.items.length === 0) {
            languagesCard.innerHTML = `
                <div class="gh-panel-header">
                    <div>
                        <span class="gh-panel-eyebrow">CODEBASE COMPOSITION</span>
                        <h3 class="gh-panel-title">Language Distribution</h3>
                    </div>
                </div>
                <div class="gh-empty-state">
                    <p>No language breakdown available for public repositories.</p>
                </div>
            `;
            return;
        }

        const subtitleNote = languagesData.mode === 'bytes'
            ? `Calculated across ${languagesData.repoCount} active repositories`
            : `Based on primary language across ${languagesData.repoCount} repositories`;

        const barSegmentsHtml = languagesData.items.map(lang => `
            <div class="gh-lang-segment"
                 style="width: ${Math.max(lang.percentage, 1.2).toFixed(2)}%; background-color: ${escapeHtml(lang.color)};"
                 title="${escapeHtml(lang.name)}: ${lang.percentage.toFixed(1)}%">
            </div>
        `).join('');

        const legendHtml = languagesData.items.map(lang => `
            <div class="gh-lang-row">
                <div class="gh-lang-name-wrap">
                    <span class="gh-lang-dot" style="background-color: ${escapeHtml(lang.color)};"></span>
                    <span class="gh-lang-name">${escapeHtml(lang.name)}</span>
                </div>
                <div class="gh-lang-bar-mini" aria-hidden="true">
                    <span style="width: ${lang.percentage.toFixed(1)}%; background-color: ${escapeHtml(lang.color)};"></span>
                </div>
                <span class="gh-lang-pct">${lang.percentage.toFixed(1)}%</span>
            </div>
        `).join('');

        languagesCard.innerHTML = `
            <div class="gh-panel-header">
                <div>
                    <span class="gh-panel-eyebrow">CODEBASE COMPOSITION</span>
                    <h3 class="gh-panel-title">Language Distribution</h3>
                    <p class="gh-panel-subtext">${escapeHtml(subtitleNote)}</p>
                </div>
            </div>
            <div class="gh-lang-stacked-bar" role="img" aria-label="Programming language distribution bar">
                ${barSegmentsHtml}
            </div>
            <div class="gh-lang-list">
                ${legendHtml}
            </div>
        `;
    }

    function renderFeaturedRepos(repos) {
        if (!Array.isArray(repos) || repos.length === 0) {
            reposGrid.innerHTML = `
                <div class="gh-empty-state gh-empty-full">
                    <p>No public repositories found to display.</p>
                </div>
            `;
            return;
        }

        reposGrid.innerHTML = repos.map(repo => {
            const name = escapeHtml(repo.name);
            const desc = escapeHtml(
                (repo.description && repo.description.trim()) ||
                'Open-source software repository developed by Vikash Chaurasiya.'
            );
            const lang = repo.language ? escapeHtml(repo.language) : null;
            const langColor = lang ? getLanguageColor(repo.language) : '#71717A';
            const stars = Number(repo.stargazers_count) || 0;
            const forks = Number(repo.forks_count) || 0;
            const repoUrl = safeUrl(repo.html_url);
            const updatedText = formatRelativeDate(repo.pushed_at);

            return `
                <article class="gh-repo-card">
                    <div class="gh-repo-top">
                        <div class="gh-repo-title-wrap">
                            <i class="fa-regular fa-folder-open gh-repo-icon" aria-hidden="true"></i>
                            <h4 class="gh-repo-name">
                                <a href="${repoUrl}" target="_blank" rel="noopener noreferrer">${name}</a>
                            </h4>
                        </div>
                        <span class="gh-repo-visibility">Public</span>
                    </div>
                    <p class="gh-repo-desc">${desc}</p>
                    <div class="gh-repo-footer">
                        <div class="gh-repo-meta">
                            ${lang ? `
                                <span class="gh-repo-lang">
                                    <span class="gh-lang-dot" style="background-color: ${escapeHtml(langColor)};"></span>
                                    ${lang}
                                </span>
                            ` : ''}
                            <span class="gh-repo-stat" title="${stars} Stars">
                                <i class="fa-regular fa-star" aria-hidden="true"></i> ${formatNumber(stars)}
                            </span>
                            <span class="gh-repo-stat" title="${forks} Forks">
                                <i class="fa-solid fa-code-fork" aria-hidden="true"></i> ${formatNumber(forks)}
                            </span>
                            ${updatedText ? `<span class="gh-repo-updated">${escapeHtml(updatedText)}</span>` : ''}
                        </div>
                        <a href="${repoUrl}" target="_blank" rel="noopener noreferrer"
                           class="gh-repo-link" aria-label="View ${name} repository on GitHub">
                            Repo <i class="fa-solid fa-arrow-up-right-from-square" aria-hidden="true"></i>
                        </a>
                    </div>
                </article>
            `;
        }).join('');
    }

    function renderFatalErrorState(err) {
        const isRateLimit = err && err.isRateLimit;
        let msg = 'Unable to load live GitHub data right now due to a network or API issue.';

        if (isRateLimit) {
            let resetNote = '';
            if (err.rateReset) {
                const resetTime = new Date(err.rateReset * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                resetNote = ` Limit resets around ${resetTime}.`;
            }
            msg = `GitHub API unauthenticated rate limit reached.${resetNote}`;
        }

        showStatusBanner(
            'error',
            `${escapeHtml(msg)} Visit <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" rel="noopener noreferrer">github.com/${GITHUB_USERNAME}</a> directly.`,
            true
        );

        profileCard.innerHTML = `
            <div class="gh-profile-main">
                <div class="gh-avatar-wrap gh-avatar-fallback">
                    <i class="fa-brands fa-github" aria-hidden="true"></i>
                </div>
                <div class="gh-profile-meta">
                    <div class="gh-name-row">
                        <h3 class="gh-display-name">Vikash Chaurasiya</h3>
                        <span class="gh-username-pill">@${GITHUB_USERNAME}</span>
                    </div>
                    <p class="gh-profile-bio">Python & Django Backend Developer · REST APIs · SQL · Practical AI Systems</p>
                </div>
            </div>
            <div class="gh-profile-actions">
                <a href="https://github.com/${GITHUB_USERNAME}" target="_blank" rel="noopener noreferrer" class="btn primary small">
                    <i class="fa-brands fa-github"></i> VIEW GITHUB PROFILE <span class="arrow">→</span>
                </a>
            </div>
        `;

        statsGrid.innerHTML = '';
        calendarCard.innerHTML = '<div class="gh-empty-state"><p>Contribution heatmap unavailable until GitHub API connection is restored.</p></div>';
        languagesCard.innerHTML = '<div class="gh-empty-state"><p>Language breakdown unavailable until GitHub API connection is restored.</p></div>';
        reposGrid.innerHTML = '';
    }

    // --------------------------------------------------------------------------
    // Initialization
    // --------------------------------------------------------------------------

    async function initGitHubSection(forceRefresh = false) {
        try {
            const result = await loadGitHubPayload(forceRefresh);
            const { payload, stale, cachedAt } = result;

            if (stale) {
                const timeStr = new Date(cachedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                showStatusBanner(
                    'info',
                    `Showing cached GitHub snapshot from ${escapeHtml(timeStr)} because live GitHub API quota is temporarily limited.`,
                    true
                );
            } else {
                hideStatusBanner();
            }

            renderProfileHeader(payload.user);
            renderStatsCards(payload.stats);
            renderContributionCalendar(payload.contributions);
            renderLanguageStats(payload.languages);
            renderFeaturedRepos(payload.featuredRepos);
        } catch (err) {
            console.warn('GitHub Activity load error:', err);
            renderFatalErrorState(err);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        initGitHubSection(false);
    });
})();

