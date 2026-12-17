/**
 * ============================================================================
 * AURORA PORTFOLIO — GITHUB REST API MODULE (js/github.js)
 * ============================================================================
 * Fetches public repositories from the GitHub REST API, applies central
 * configuration overrides (featured, hidden, custom descriptions, demo URLs),
 * and provides search, language filtering, sorting, and rate-limit handling.
 * ============================================================================
 */

(function (global) {
    "use strict";

    const LANGUAGE_COLORS = {
        JavaScript: "#f1e05a",
        TypeScript: "#3178c6",
        HTML: "#e34c26",
        CSS: "#563d7c",
        Python: "#3572A5",
        Java: "#b07219",
        C: "#555555",
        "C++": "#f34b7d",
        "C#": "#178600",
        PHP: "#4F5D95",
        Dart: "#00B4AB",
        Shell: "#89e051",
        SQL: "#e38c00"
    };

    const state = {
        rawRepos: [],
        searchQuery: "",
        selectedLanguage: "All",
        sortBy: "updated",
        includeForks: false,
        isLoading: false,
        lastFetchedAt: null
    };

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function isValidHttpUrl(url) {
        if (typeof url !== "string" || !url.trim()) return false;
        try {
            const parsed = new URL(url.trim());
            return parsed.protocol === "https:" || parsed.protocol === "http:";
        } catch {
            return false;
        }
    }

    function getCaseInsensitiveMapValue(mapObj, repoName) {
        if (!mapObj || typeof mapObj !== "object") return undefined;
        if (Object.prototype.hasOwnProperty.call(mapObj, repoName)) {
            return mapObj[repoName];
        }
        const target = repoName.toLowerCase();
        const key = Object.keys(mapObj).find((k) => k.toLowerCase() === target);
        return key ? mapObj[key] : undefined;
    }

    function isRepoInList(list, repoName) {
        if (!Array.isArray(list)) return false;
        const target = repoName.toLowerCase();
        return list.some((item) => String(item).toLowerCase() === target);
    }

    function formatUpdatedDate(isoDate) {
        if (!isoDate) return "Unknown";
        const date = new Date(isoDate);
        if (Number.isNaN(date.getTime())) return "Unknown";
        return date.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function formatRepoTitle(name) {
        return String(name || "")
            .replace(/[-_]+/g, " ")
            .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    function getElements() {
        return {
            searchInput: document.getElementById("project-search"),
            sortSelect: document.getElementById("project-sort"),
            forksToggle: document.getElementById("include-forks-toggle"),
            refreshBtn: document.getElementById("refresh-projects-btn"),
            langFilters: document.getElementById("language-filters"),
            statusEl: document.getElementById("projects-status"),
            featuredEl: document.getElementById("projects-featured"),
            gridEl: document.getElementById("projects-grid")
        };
    }

    function setStatusBanner(message, isError = false) {
        const { statusEl } = getElements();
        if (!statusEl) return;

        if (!message) {
            statusEl.innerHTML = "";
            return;
        }

        statusEl.innerHTML = `
            <div class="status-banner ${isError ? "error" : ""}">
                ${message}
            </div>
        `;
    }

    function renderLoadingSkeletons() {
        const { featuredEl, gridEl } = getElements();
        if (featuredEl) featuredEl.innerHTML = "";
        if (!gridEl) return;

        gridEl.innerHTML = Array.from({ length: 4 })
            .map((_, idx) => `<div class="project-card skeleton-card ${idx === 0 ? "wide" : ""}" aria-hidden="true"></div>`)
            .join("");
    }

    function setRefreshLoading(loading) {
        const { refreshBtn } = getElements();
        state.isLoading = loading;
        if (!refreshBtn) return;
        refreshBtn.classList.toggle("is-loading", loading);
        refreshBtn.disabled = loading;
    }

    function getConfig() {
        const base =
            typeof portfolioConfig !== "undefined"
                ? portfolioConfig
                : global.portfolioConfig || {};
        try {
            const raw = global.localStorage.getItem("portfolio_admin_overrides");
            if (!raw) return base;
            const overrides = JSON.parse(raw);
            return {
                ...base,
                ...overrides,
                projectSettings: { ...(base.projectSettings || {}), ...(overrides.projectSettings || {}) }
            };
        } catch {
            return base;
        }
    }

    function getSettings() {
        const cfg = getConfig();
        const settings = (cfg && cfg.projectSettings) || {};
        return {
            excludeForksByDefault: settings.excludeForksByDefault !== false,
            perPage: Math.min(Math.max(Number(settings.perPage) || 100, 1), 100),
            featuredProjects: settings.featuredProjects || [],
            hiddenProjects: settings.hiddenProjects || [],
            customDescriptions: settings.customDescriptions || {},
            demoUrls: settings.demoUrls || {},
            projectImages: settings.projectImages || {}
        };
    }

    function isValidImageSource(src) {
        if (typeof src !== "string" || !src.trim()) return false;
        const val = src.trim();
        return val.startsWith("data:image/") || val.startsWith("assets/") || isValidHttpUrl(val);
    }

    function normalizeRepos(repos) {
        const settings = getSettings();
        return repos
            .filter((repo) => repo && !isRepoInList(settings.hiddenProjects, repo.name))
            .map((repo) => {
                const customDesc = getCaseInsensitiveMapValue(settings.customDescriptions, repo.name);
                const configuredDemo = getCaseInsensitiveMapValue(settings.demoUrls, repo.name);
                const configuredImg = getCaseInsensitiveMapValue(settings.projectImages, repo.name);
                const demoUrl = isValidHttpUrl(configuredDemo) ? configuredDemo.trim() : null;
                const imageUrl = isValidImageSource(configuredImg) ? configuredImg.trim() : null;

                return {
                    id: repo.id,
                    name: repo.name,
                    displayName: formatRepoTitle(repo.name),
                    description:
                        (typeof customDesc === "string" && customDesc.trim()) ||
                        (repo.description && repo.description.trim()) ||
                        "No repository description provided on GitHub.",
                    language: repo.language || "Other",
                    stars: Number(repo.stargazers_count) || 0,
                    forks: Number(repo.forks_count) || 0,
                    isFork: Boolean(repo.fork),
                    updatedAt: repo.updated_at || repo.pushed_at,
                    htmlUrl: repo.html_url,
                    demoUrl,
                    imageUrl,
                    isFeatured: isRepoInList(settings.featuredProjects, repo.name)
                };
            });
    }

    function renderLanguageFilters(repos) {
        const { langFilters } = getElements();
        if (!langFilters) return;

        const baseRepos = state.includeForks ? repos : repos.filter((r) => !r.isFork);
        const counts = new Map();
        baseRepos.forEach((repo) => {
            counts.set(repo.language, (counts.get(repo.language) || 0) + 1);
        });

        const languages = ["All", ...Array.from(counts.keys()).sort((a, b) => a.localeCompare(b))];

        if (state.selectedLanguage !== "All" && !counts.has(state.selectedLanguage)) {
            state.selectedLanguage = "All";
        }

        langFilters.innerHTML = languages
            .map((lang) => {
                const count = lang === "All" ? baseRepos.length : counts.get(lang);
                const active = state.selectedLanguage === lang;
                return `
                    <button
                        type="button"
                        class="lang-filter-btn ${active ? "active" : ""}"
                        data-lang="${escapeHtml(lang)}"
                        aria-pressed="${active ? "true" : "false"}"
                    >
                        ${escapeHtml(lang)} (${count})
                    </button>
                `;
            })
            .join("");
    }

    function getFilteredAndSortedRepos() {
        const query = state.searchQuery.trim().toLowerCase();

        const filtered = state.rawRepos.filter((repo) => {
            if (!state.includeForks && repo.isFork) return false;
            if (state.selectedLanguage !== "All" && repo.language !== state.selectedLanguage) {
                return false;
            }
            if (query) {
                const haystack = `${repo.name} ${repo.displayName} ${repo.description} ${repo.language}`.toLowerCase();
                if (!haystack.includes(query)) return false;
            }
            return true;
        });

        filtered.sort((a, b) => {
            if (state.sortBy === "stars") {
                if (b.stars !== a.stars) return b.stars - a.stars;
                return new Date(b.updatedAt) - new Date(a.updatedAt);
            }
            if (state.sortBy === "name") {
                return a.name.localeCompare(b.name);
            }
            return new Date(b.updatedAt) - new Date(a.updatedAt);
        });

        return filtered;
    }

    function renderProjectImage(repo) {
        if (!repo.imageUrl) return "";
        return `
            <div class="project-image-wrap">
                <img
                    src="${escapeHtml(repo.imageUrl)}"
                    alt="${escapeHtml(repo.name)} preview"
                    class="project-image-preview"
                    loading="lazy"
                >
            </div>
        `;
    }

    function getRepoInitials(name) {
        const cleaned = String(name || "")
            .replace(/^[-_]+/, "")
            .split(/[-_\s]+/)
            .filter(Boolean);
        if (cleaned.length >= 2) {
            return (cleaned[0][0] + cleaned[1][0]).toUpperCase();
        }
        return (cleaned[0] || "PR").slice(0, 2).toUpperCase();
    }

    function renderSpotlightCard(repo) {
        const langColor = LANGUAGE_COLORS[repo.language] || "var(--accent-cyan)";
        const initials = getRepoInitials(repo.name);

        return `
            <article class="project-spotlight reveal-item">
                <div class="project-visual-canvas">
                    <span class="project-visual-tag">Featured Repository // ${escapeHtml(repo.language)}</span>
                    <div class="project-visual-monogram" aria-hidden="true">${escapeHtml(initials)}</div>
                    <div class="project-stats">
                        <span>★ ${repo.stars} Stars</span>
                        <span>⑂ ${repo.forks} Forks</span>
                        <span>Updated ${escapeHtml(formatUpdatedDate(repo.updatedAt))}</span>
                    </div>
                </div>

                <div>
                    <div class="project-card-top">
                        <span class="project-lang-badge">
                            <span class="lang-dot" style="background:${langColor}"></span>
                            <span>${escapeHtml(repo.language)}</span>
                        </span>
                        <span class="timeline-badge">Featured</span>
                    </div>

                    <h3 class="project-title">${escapeHtml(repo.name)}</h3>
                    <p class="project-desc">${escapeHtml(repo.description)}</p>

                    <div class="project-actions">
                        <a
                            href="${escapeHtml(repo.htmlUrl)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-primary project-btn"
                        >
                            <span>View on GitHub</span>
                            <span aria-hidden="true">↗</span>
                        </a>
                        ${
                            repo.demoUrl
                                ? `<a href="${escapeHtml(repo.demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary project-btn"><span>Live Demo</span><span aria-hidden="true">↗</span></a>`
                                : ""
                        }
                    </div>
                    ${renderProjectImage(repo)}
                </div>
            </article>
        `;
    }

    function renderProjectCard(repo, isWide) {
        const langColor = LANGUAGE_COLORS[repo.language] || "var(--accent-cyan)";
        return `
            <article class="project-card reveal-item ${isWide ? "wide" : ""}">
                <div>
                    <div class="project-card-top">
                        <span class="project-lang-badge">
                            <span class="lang-dot" style="background:${langColor}"></span>
                            <span>${escapeHtml(repo.language)}</span>
                        </span>
                        ${repo.isFork ? '<span class="timeline-badge">Fork</span>' : ""}
                    </div>

                    <h3 class="project-title">${escapeHtml(repo.name)}</h3>
                    <p class="project-desc">${escapeHtml(repo.description)}</p>
                </div>

                <div>
                    <div class="project-stats">
                        <span>★ ${repo.stars}</span>
                        <span>⑂ ${repo.forks}</span>
                        <span>Updated ${escapeHtml(formatUpdatedDate(repo.updatedAt))}</span>
                    </div>

                    <div class="project-actions">
                        <a
                            href="${escapeHtml(repo.htmlUrl)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="btn btn-secondary project-btn"
                        >
                            <span>GitHub Repo</span>
                            <span aria-hidden="true">↗</span>
                        </a>
                        ${
                            repo.demoUrl
                                ? `<a href="${escapeHtml(repo.demoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary project-btn"><span>Live Demo</span><span aria-hidden="true">↗</span></a>`
                                : ""
                        }
                    </div>
                    ${renderProjectImage(repo)}
                </div>
            </article>
        `;
    }

    function renderProjects() {
        const { featuredEl, gridEl } = getElements();
        if (!featuredEl || !gridEl) return;

        renderLanguageFilters(state.rawRepos);
        const visibleRepos = getFilteredAndSortedRepos();

        if (visibleRepos.length === 0) {
            featuredEl.innerHTML = "";
            gridEl.innerHTML = "";
            const hasActiveFilter =
                state.searchQuery.trim() !== "" ||
                state.selectedLanguage !== "All" ||
                !state.includeForks;

            setStatusBanner(
                hasActiveFilter
                    ? 'No repositories match your current search or filter criteria. <button type="button" class="inline-link" id="reset-project-filters" style="background:none;border:0;cursor:pointer;margin-left:6px;">Reset filters</button>'
                    : "No public repositories are currently available for this GitHub profile."
            );

            const resetBtn = document.getElementById("reset-project-filters");
            if (resetBtn) {
                resetBtn.addEventListener("click", resetFilters);
            }
            return;
        }

        const featured = visibleRepos.filter((r) => r.isFeatured);
        const regular = visibleRepos.filter((r) => !r.isFeatured);

        featuredEl.innerHTML = featured.map(renderSpotlightCard).join("");
        gridEl.innerHTML = regular
            .map((repo, idx) => {
                const isWide = regular.length >= 3 && regular.length % 2 === 1 && idx === 0;
                return renderProjectCard(repo, isWide);
            })
            .join("");

        const totalShown = visibleRepos.length;
        const fetchedLabel = state.lastFetchedAt
            ? ` · Synced at ${state.lastFetchedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
            : "";
        setStatusBanner(`Showing <strong>${totalShown}</strong> public ${totalShown === 1 ? "repository" : "repositories"}${fetchedLabel}.`);

        if (global.AuroraUI && typeof global.AuroraUI.observeReveals === "function") {
            global.AuroraUI.observeReveals(featuredEl.parentElement || document);
        }
        if (global.AuroraCV && typeof global.AuroraCV.refreshPreview === "function") {
            global.AuroraCV.refreshPreview(getConfig(), visibleRepos);
        }
    }

    function resetFilters() {
        const { searchInput, sortSelect } = getElements();
        state.searchQuery = "";
        state.selectedLanguage = "All";
        state.sortBy = "updated";
        if (searchInput) searchInput.value = "";
        if (sortSelect) sortSelect.value = "updated";
        renderProjects();
    }

    const CACHE_TTL_MS = 15 * 60 * 1000;

    function getCacheKey(username) {
        return `aurora_github_cache_${String(username || "").toLowerCase()}`;
    }

    function readRepoCache(username) {
        try {
            const raw = global.localStorage.getItem(getCacheKey(username));
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !Array.isArray(parsed.repos)) return null;
            return parsed;
        } catch {
            return null;
        }
    }

    function writeRepoCache(username, repos) {
        try {
            global.localStorage.setItem(
                getCacheKey(username),
                JSON.stringify({ timestamp: Date.now(), repos })
            );
        } catch {
            // Ignore storage quota errors
        }
    }

    async function fetchRepositories(forceRefresh = false) {
        const config = getConfig();
        const username = (config.githubUsername || "").trim();
        const settings = getSettings();

        if (!username) {
            setStatusBanner("GitHub username is not configured in <code>js/config.js</code>.", true);
            return;
        }

        const cached = readRepoCache(username);
        if (!forceRefresh && cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
            state.rawRepos = normalizeRepos(cached.repos);
            state.lastFetchedAt = new Date(cached.timestamp);
            renderProjects();
            return;
        }

        setRefreshLoading(true);
        setStatusBanner("Fetching live public repositories from GitHub...");
        renderLoadingSkeletons();

        const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=${settings.perPage}`;

        try {
            const response = await fetch(endpoint, {
                headers: {
                    Accept: "application/vnd.github+json"
                }
            });

            if (response.status === 403 || response.status === 429) {
                const resetEpoch = Number(response.headers.get("X-RateLimit-Reset"));
                let resetNote = "later";
                if (resetEpoch) {
                    resetNote = new Date(resetEpoch * 1000).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit"
                    });
                }
                throw new Error(`GitHub API rate limit reached (resets around ${resetNote}).`);
            }

            if (response.status === 404) {
                throw new Error(`GitHub user "@${escapeHtml(username)}" was not found.`);
            }

            if (!response.ok) {
                throw new Error(`GitHub API responded with status ${response.status}.`);
            }

            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error("Unexpected response format from GitHub API.");
            }

            writeRepoCache(username, data);
            state.rawRepos = normalizeRepos(data);
            state.lastFetchedAt = new Date();
            renderProjects();
        } catch (error) {
            const fallbackList =
                (cached && cached.repos) ||
                (config.projectSettings && Array.isArray(config.projectSettings.fallbackRepos)
                    ? config.projectSettings.fallbackRepos
                    : null);

            if (fallbackList && fallbackList.length > 0) {
                state.rawRepos = normalizeRepos(fallbackList);
                state.lastFetchedAt = cached ? new Date(cached.timestamp) : null;
                renderProjects();
                const { statusEl } = getElements();
                if (statusEl) {
                    const sourceLabel = cached ? "cached GitHub data" : "saved portfolio backup";
                    setStatusBanner(
                        `Showing <strong>${getFilteredAndSortedRepos().length}</strong> projects from ${sourceLabel} (${escapeHtml(error.message || "GitHub API temporarily unavailable")}).`
                    );
                }
                return;
            }

            const { featuredEl, gridEl } = getElements();
            if (featuredEl) featuredEl.innerHTML = "";
            if (gridEl) gridEl.innerHTML = "";
            const profileUrl = isValidHttpUrl(config.githubUrl) ? config.githubUrl : `https://github.com/${encodeURIComponent(username)}`;
            setStatusBanner(
                `${escapeHtml(error.message || "Unable to load GitHub repositories.")} You can still view repositories directly on <a href="${escapeHtml(profileUrl)}" target="_blank" rel="noopener noreferrer" class="inline-link">GitHub ↗</a>.`,
                true
            );
        } finally {
            setRefreshLoading(false);
        }
    }

    function bindEvents() {
        const { searchInput, sortSelect, forksToggle, refreshBtn, langFilters } = getElements();
        const settings = getSettings();

        state.includeForks = !settings.excludeForksByDefault;
        if (forksToggle) {
            forksToggle.checked = state.includeForks;
            forksToggle.addEventListener("change", (event) => {
                state.includeForks = Boolean(event.target.checked);
                renderProjects();
            });
        }

        if (searchInput) {
            searchInput.addEventListener("input", (event) => {
                state.searchQuery = event.target.value || "";
                renderProjects();
            });
        }

        if (sortSelect) {
            sortSelect.addEventListener("change", (event) => {
                state.sortBy = event.target.value || "updated";
                renderProjects();
            });
        }

        if (langFilters) {
            langFilters.addEventListener("click", (event) => {
                const btn = event.target.closest(".lang-filter-btn");
                if (!btn) return;
                state.selectedLanguage = btn.getAttribute("data-lang") || "All";
                renderProjects();
            });
        }

        if (refreshBtn) {
            refreshBtn.addEventListener("click", () => {
                if (!state.isLoading) {
                    fetchRepositories(true);
                }
            });
        }

        const track = document.getElementById("projects-track");
        const prevBtn = document.getElementById("projects-prev-btn");
        const nextBtn = document.getElementById("projects-next-btn");
        if (track && prevBtn && nextBtn) {
            const scrollAmount = () => Math.max(320, Math.round(track.clientWidth * 0.78));
            prevBtn.addEventListener("click", () => {
                track.scrollBy({ left: -scrollAmount(), behavior: "smooth" });
            });
            nextBtn.addEventListener("click", () => {
                track.scrollBy({ left: scrollAmount(), behavior: "smooth" });
            });
        }
    }

    function initGitHubShowcase() {
        bindEvents();
        fetchRepositories();
    }

    global.AuroraGitHub = {
        init: initGitHubShowcase,
        refresh: fetchRepositories,
        getVisibleRepos: getFilteredAndSortedRepos
    };
})(window);
