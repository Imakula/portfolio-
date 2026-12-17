/**
 * ============================================================================
 * PORTFOLIO ADMIN PANEL (js/admin.js)
 * ============================================================================
 * Provides a clean Chrome-based editor for portfolio content and GitHub
 * repository visibility (feature, hide, custom descriptions, demo URLs).
 * Saves overrides to localStorage for instant preview and exports config.js
 * for permanent GitHub Pages deployment.
 * ============================================================================
 */

(function (global) {
    "use strict";

    const OVERRIDE_KEY = "portfolio_admin_overrides";
    const SESSION_KEY = "portfolio_admin_unlocked";
    const ADMIN_PASSCODE = "vihanga2026";

    let workingConfig = null;
    let fetchedRepos = [];

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeHtml(val) {
        return String(val ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function loadWorkingConfig() {
        const base = typeof portfolioConfig !== "undefined" ? portfolioConfig : global.portfolioConfig || {};
        const cloned = deepClone(base);
        try {
            const raw = global.localStorage.getItem(OVERRIDE_KEY);
            if (!raw) return cloned;
            const overrides = JSON.parse(raw);
            return {
                ...cloned,
                ...overrides,
                about: { ...(cloned.about || {}), ...(overrides.about || {}) },
                projectSettings: { ...(cloned.projectSettings || {}), ...(overrides.projectSettings || {}) }
            };
        } catch {
            return cloned;
        }
    }

    function showToast(msg) {
        const el = document.getElementById("admin-toast");
        if (!el) return;
        el.textContent = msg;
        el.classList.add("show");
        setTimeout(() => el.classList.remove("show"), 4000);
    }

    function populateProfileAndAbout() {
        const fields = ["name", "title", "university", "degree", "email", "githubUsername", "githubUrl", "linkedinUrl", "headline", "heroIntro", "cvSummary"];
        fields.forEach((f) => {
            const el = document.getElementById(`cfg-${f}`);
            if (el) el.value = workingConfig[f] || "";
        });

        const leadEl = document.getElementById("cfg-about-lead");
        if (leadEl) leadEl.value = (workingConfig.about && workingConfig.about.lead) || "";

        const paraEl = document.getElementById("cfg-about-paragraphs");
        if (paraEl) {
            const paras = (workingConfig.about && workingConfig.about.paragraphs) || [];
            paraEl.value = paras.join("\n\n");
        }
    }

    function renderSkillsEditor() {
        const container = document.getElementById("admin-skills-list");
        if (!container) return;
        const skills = workingConfig.skills || [];
        container.innerHTML = skills
            .map(
                (cat, idx) => `
                <div class="admin-item-card">
                    <div class="form-field" style="margin-bottom:8px;">
                        <label>${escapeHtml(cat.category)}</label>
                        <input type="text" data-skill-idx="${idx}" class="admin-skill-input" value="${escapeHtml((cat.items || []).join(", "))}">
                    </div>
                </div>
            `
            )
            .join("");
    }

    function renderEducationEditor() {
        const container = document.getElementById("admin-education-list");
        if (!container) return;
        const list = workingConfig.education || [];
        container.innerHTML = list
            .map(
                (item, idx) => `
                <div class="admin-item-card" data-edu-idx="${idx}">
                    <div class="admin-item-header">
                        <strong>Education #${idx + 1}</strong>
                        <button type="button" class="btn-danger-outline" data-remove-edu="${idx}">Remove</button>
                    </div>
                    <div class="admin-grid-2">
                        <div class="form-field"><label>Period</label><input type="text" class="edu-period" value="${escapeHtml(item.period)}"></div>
                        <div class="form-field"><label>Status</label><input type="text" class="edu-status" value="${escapeHtml(item.status || "")}"></div>
                        <div class="form-field"><label>Degree / Certificate</label><input type="text" class="edu-degree" value="${escapeHtml(item.degree)}"></div>
                        <div class="form-field"><label>Institution</label><input type="text" class="edu-institution" value="${escapeHtml(item.institution)}"></div>
                    </div>
                    <div class="form-field"><label>Description</label><textarea class="edu-desc" rows="2">${escapeHtml(item.description)}</textarea></div>
                    <div class="form-field" style="margin-bottom:0;"><label>Coursework (comma-separated)</label><input type="text" class="edu-coursework" value="${escapeHtml((item.coursework || []).join(", "))}"></div>
                </div>
            `
            )
            .join("");

        container.querySelectorAll("[data-remove-edu]").forEach((btn) => {
            btn.addEventListener("click", () => {
                collectTimelineFromDOM();
                workingConfig.education.splice(Number(btn.getAttribute("data-remove-edu")), 1);
                renderEducationEditor();
            });
        });
    }

    function renderExperienceEditor() {
        const container = document.getElementById("admin-experience-list");
        if (!container) return;
        const list = workingConfig.experience || [];
        container.innerHTML = list
            .map(
                (item, idx) => `
                <div class="admin-item-card" data-exp-idx="${idx}">
                    <div class="admin-item-header">
                        <strong>Experience #${idx + 1}</strong>
                        <button type="button" class="btn-danger-outline" data-remove-exp="${idx}">Remove</button>
                    </div>
                    <div class="admin-grid-2">
                        <div class="form-field"><label>Period</label><input type="text" class="exp-period" value="${escapeHtml(item.period)}"></div>
                        <div class="form-field"><label>Type / Category</label><input type="text" class="exp-type" value="${escapeHtml(item.type || "")}"></div>
                        <div class="form-field"><label>Title</label><input type="text" class="exp-title" value="${escapeHtml(item.title)}"></div>
                        <div class="form-field"><label>Organization</label><input type="text" class="exp-org" value="${escapeHtml(item.organization)}"></div>
                    </div>
                    <div class="form-field" style="margin-bottom:0;"><label>Description</label><textarea class="exp-desc" rows="2">${escapeHtml(item.description)}</textarea></div>
                </div>
            `
            )
            .join("");

        container.querySelectorAll("[data-remove-exp]").forEach((btn) => {
            btn.addEventListener("click", () => {
                collectTimelineFromDOM();
                workingConfig.experience.splice(Number(btn.getAttribute("data-remove-exp")), 1);
                renderExperienceEditor();
            });
        });
    }

    function compressImageFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const img = new Image();
                img.onload = () => {
                    const maxWidth = 960;
                    const scale = img.width > maxWidth ? maxWidth / img.width : 1;
                    const canvas = document.createElement("canvas");
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL("image/jpeg", 0.82));
                };
                img.onerror = () => reject(new Error("Invalid image file"));
                img.src = reader.result;
            };
            reader.onerror = () => reject(new Error("Failed to read file"));
            reader.readAsDataURL(file);
        });
    }

    function renderReposManager() {
        const container = document.getElementById("admin-repos-list");
        if (!container) return;
        if (fetchedRepos.length === 0) {
            container.innerHTML = `<p style="color:var(--text-secondary);">No repositories loaded yet. Click "Sync GitHub Repos" above.</p>`;
            return;
        }

        const ps = workingConfig.projectSettings || {};
        const featured = (ps.featuredProjects || []).map((s) => s.toLowerCase());
        const hidden = (ps.hiddenProjects || []).map((s) => s.toLowerCase());
        const customDescs = ps.customDescriptions || {};
        const demoUrls = ps.demoUrls || {};
        const projectImages = ps.projectImages || {};

        container.innerHTML = fetchedRepos
            .map((repo) => {
                const nameLower = repo.name.toLowerCase();
                const isFeatured = featured.includes(nameLower);
                const isHidden = hidden.includes(nameLower);
                const descVal = customDescs[repo.name] || "";
                const demoVal = demoUrls[repo.name] || "";
                const imgVal = projectImages[repo.name] || "";

                return `
                    <div class="admin-item-card" data-repo-name="${escapeHtml(repo.name)}">
                        <div class="admin-item-header">
                            <div>
                                <strong style="font-family:var(--font-display);font-size:1.05rem;">${escapeHtml(repo.name)}</strong>
                                <span style="font-size:0.8rem;color:var(--text-muted);margin-left:8px;">${escapeHtml(repo.language || "Other")}</span>
                                <span class="timeline-badge" style="margin-left:8px;">${isHidden ? "Hidden" : "Visible"}</span>
                            </div>
                            <div class="admin-toggles">
                                <label class="admin-toggle-label">
                                    <input type="checkbox" class="repo-featured-cb" ${isFeatured ? "checked" : ""}>
                                    <span>Featured</span>
                                </label>
                                <label class="admin-toggle-label">
                                    <input type="checkbox" class="repo-hidden-cb" ${isHidden ? "checked" : ""}>
                                    <span>Hide from Portfolio</span>
                                </label>
                            </div>
                        </div>
                        <div class="admin-grid-2" style="margin-bottom:12px;">
                            <div class="form-field" style="margin-bottom:0;">
                                <label>Custom Description (optional)</label>
                                <input type="text" class="repo-desc-input" placeholder="${escapeHtml(repo.description || "GitHub description")}" value="${escapeHtml(descVal)}">
                            </div>
                            <div class="form-field" style="margin-bottom:0;">
                                <label>Live Demo URL (optional, https://...)</label>
                                <input type="url" class="repo-demo-input" placeholder="https://..." value="${escapeHtml(demoVal)}">
                            </div>
                        </div>
                        <div class="form-field" style="margin-bottom:0;">
                            <label>Project Preview Image (uploaded image appears under the project card)</label>
                            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
                                <input type="file" accept="image/*" class="repo-image-file" style="max-width:260px;">
                                <input type="hidden" class="repo-image-data" value="${escapeHtml(imgVal)}">
                                <button type="button" class="btn-danger-outline repo-remove-img-btn" style="${imgVal ? "" : "display:none;"}">Remove Image</button>
                            </div>
                            <div class="repo-image-thumb-wrap" style="margin-top:10px;${imgVal ? "" : "display:none;"}">
                                <img src="${escapeHtml(imgVal)}" alt="Preview" class="repo-image-thumb" style="max-height:110px;border-radius:8px;border:1px solid var(--border-subtle);">
                            </div>
                        </div>
                    </div>
                `;
            })
            .join("");

        container.querySelectorAll(".admin-item-card").forEach((card) => {
            const fileInput = card.querySelector(".repo-image-file");
            const dataInput = card.querySelector(".repo-image-data");
            const removeBtn = card.querySelector(".repo-remove-img-btn");
            const thumbWrap = card.querySelector(".repo-image-thumb-wrap");
            const thumbImg = card.querySelector(".repo-image-thumb");

            fileInput?.addEventListener("change", async (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                try {
                    const dataUrl = await compressImageFile(file);
                    dataInput.value = dataUrl;
                    thumbImg.src = dataUrl;
                    thumbWrap.style.display = "block";
                    removeBtn.style.display = "inline-block";
                } catch (err) {
                    showToast(`Image upload failed: ${err.message}`);
                }
            });

            removeBtn?.addEventListener("click", () => {
                dataInput.value = "";
                fileInput.value = "";
                thumbImg.src = "";
                thumbWrap.style.display = "none";
                removeBtn.style.display = "none";
            });
        });
    }

    async function syncGitHubRepos(forceRefresh = false) {
        const username = (document.getElementById("cfg-githubUsername")?.value || workingConfig.githubUsername || "").trim();
        const container = document.getElementById("admin-repos-list");
        if (!username) return;
        const cacheKey = `aurora_github_cache_${username.toLowerCase()}`;

        let cached = null;
        try {
            const raw = global.localStorage.getItem(cacheKey);
            if (raw) cached = JSON.parse(raw);
        } catch {}

        if (!forceRefresh && cached && Array.isArray(cached.repos) && Date.now() - cached.timestamp < 15 * 60 * 1000) {
            fetchedRepos = cached.repos;
            renderReposManager();
            return;
        }

        if (container) container.innerHTML = `<p style="color:var(--text-secondary);">Fetching repositories for @${escapeHtml(username)}...</p>`;

        try {
            const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`);
            if (!res.ok) throw new Error(`GitHub API returned ${res.status}`);
            const data = await res.json();
            fetchedRepos = Array.isArray(data) ? data : [];
            try {
                global.localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), repos: fetchedRepos }));
            } catch {}
            renderReposManager();
        } catch (err) {
            const fallback =
                (cached && Array.isArray(cached.repos) && cached.repos) ||
                (workingConfig.projectSettings && workingConfig.projectSettings.fallbackRepos) ||
                [];
            if (fallback.length > 0) {
                fetchedRepos = fallback;
                renderReposManager();
                showToast(`Using cached/backup repository list (${err.message}).`);
            } else if (container) {
                container.innerHTML = `<p style="color:#dc2626;">Could not fetch repositories: ${escapeHtml(err.message)}</p>`;
            }
        }
    }

    function collectTimelineFromDOM() {
        const eduCards = document.querySelectorAll("#admin-education-list .admin-item-card");
        if (eduCards.length > 0) {
            workingConfig.education = Array.from(eduCards).map((card) => ({
                period: card.querySelector(".edu-period").value.trim(),
                status: card.querySelector(".edu-status").value.trim(),
                degree: card.querySelector(".edu-degree").value.trim(),
                institution: card.querySelector(".edu-institution").value.trim(),
                description: card.querySelector(".edu-desc").value.trim(),
                coursework: card
                    .querySelector(".edu-coursework")
                    .value.split(",")
                    .map((s) => s.trim())
                    .filter(Boolean)
            }));
        }

        const expCards = document.querySelectorAll("#admin-experience-list .admin-item-card");
        if (expCards.length > 0) {
            workingConfig.experience = Array.from(expCards).map((card) => ({
                period: card.querySelector(".exp-period").value.trim(),
                type: card.querySelector(".exp-type").value.trim(),
                title: card.querySelector(".exp-title").value.trim(),
                organization: card.querySelector(".exp-org").value.trim(),
                description: card.querySelector(".exp-desc").value.trim()
            }));
        }
    }

    function collectAllFromDOM() {
        const fields = ["name", "title", "university", "degree", "email", "githubUsername", "githubUrl", "linkedinUrl", "headline", "heroIntro", "cvSummary"];
        fields.forEach((f) => {
            const el = document.getElementById(`cfg-${f}`);
            if (el) workingConfig[f] = el.value.trim();
        });
        workingConfig.brandName = workingConfig.name;

        const leadEl = document.getElementById("cfg-about-lead");
        const paraEl = document.getElementById("cfg-about-paragraphs");
        workingConfig.about = workingConfig.about || {};
        if (leadEl) workingConfig.about.lead = leadEl.value.trim();
        if (paraEl) {
            workingConfig.about.paragraphs = paraEl.value
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean);
        }

        document.querySelectorAll(".admin-skill-input").forEach((input) => {
            const idx = Number(input.getAttribute("data-skill-idx"));
            if (workingConfig.skills && workingConfig.skills[idx]) {
                workingConfig.skills[idx].items = input.value
                    .split(",")
                    .map((s) => s.trim())
                    .filter(Boolean);
            }
        });

        collectTimelineFromDOM();

        const repoCards = document.querySelectorAll("#admin-repos-list .admin-item-card");
        if (repoCards.length > 0) {
            const featured = [];
            const hidden = [];
            const customDescriptions = {};
            const demoUrls = {};
            const projectImages = {};

            repoCards.forEach((card) => {
                const name = card.getAttribute("data-repo-name");
                if (card.querySelector(".repo-featured-cb").checked) featured.push(name);
                if (card.querySelector(".repo-hidden-cb").checked) hidden.push(name);
                const desc = card.querySelector(".repo-desc-input").value.trim();
                if (desc) customDescriptions[name] = desc;
                const demo = card.querySelector(".repo-demo-input").value.trim();
                if (demo) demoUrls[name] = demo;
                const imgData = card.querySelector(".repo-image-data")?.value.trim();
                if (imgData) projectImages[name] = imgData;
            });

            workingConfig.projectSettings = {
                ...(workingConfig.projectSettings || {}),
                featuredProjects: featured,
                hiddenProjects: hidden,
                customDescriptions,
                demoUrls,
                projectImages
            };
        }
    }

    function saveOverrides() {
        collectAllFromDOM();
        global.localStorage.setItem(OVERRIDE_KEY, JSON.stringify(workingConfig));
        showToast("Saved! Open or refresh index.html in Chrome to see your changes live.");
    }

    function exportConfigFile() {
        collectAllFromDOM();
        const content = `/**\n * Generated via Portfolio Admin Panel\n */\nconst portfolioConfig = ${JSON.stringify(workingConfig, null, 4)};\n\nif (typeof window !== "undefined") {\n    window.portfolioConfig = portfolioConfig;\n}\n`;
        const blob = new Blob([content], { type: "application/javascript" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "config.js";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("Downloaded config.js! Replace js/config.js and push to GitHub to publish permanently.");
    }

    function resetOverrides() {
        global.localStorage.removeItem(OVERRIDE_KEY);
        workingConfig = loadWorkingConfig();
        populateProfileAndAbout();
        renderSkillsEditor();
        renderEducationEditor();
        renderExperienceEditor();
        renderReposManager();
        showToast("Reset to default js/config.js values.");
    }

    function unlockDashboard() {
        document.getElementById("admin-login-view").style.display = "none";
        document.getElementById("admin-dashboard-view").style.display = "block";
        workingConfig = loadWorkingConfig();
        populateProfileAndAbout();
        renderSkillsEditor();
        renderEducationEditor();
        renderExperienceEditor();
        syncGitHubRepos();
    }

    function initTheme() {
        const key = "aurora-portfolio-theme";
        const themes = ["light", "dark", "ocean", "sunset"];
        let theme = "light";
        try {
            const saved = global.localStorage.getItem(key);
            if (themes.includes(saved)) theme = saved;
        } catch {}
        document.documentElement.setAttribute("data-theme", theme);

        document.getElementById("admin-theme-toggle")?.addEventListener("click", () => {
            const current = document.documentElement.getAttribute("data-theme") || "light";
            const next = themes[(themes.indexOf(current) + 1) % themes.length];
            document.documentElement.setAttribute("data-theme", next);
            try {
                global.localStorage.setItem(key, next);
            } catch {}
        });
    }

    function init() {
        initTheme();
        if (global.sessionStorage.getItem(SESSION_KEY) === "1") {
            unlockDashboard();
        }

        const loginForm = document.getElementById("admin-login-form");
        if (loginForm) {
            loginForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const pass = document.getElementById("admin-passcode").value;
                if (pass === ADMIN_PASSCODE) {
                    global.sessionStorage.setItem(SESSION_KEY, "1");
                    unlockDashboard();
                } else {
                    document.getElementById("admin-login-error").textContent = "Incorrect passcode. Please try again.";
                }
            });
        }

        document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-tab");
                document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.toggle("active", b === btn));
                document.querySelectorAll(".admin-panel").forEach((p) => p.classList.toggle("active", p.id === `tab-${target}`));
            });
        });

        document.getElementById("admin-save-btn")?.addEventListener("click", saveOverrides);
        document.getElementById("admin-export-btn")?.addEventListener("click", exportConfigFile);
        document.getElementById("admin-reset-btn")?.addEventListener("click", resetOverrides);
        document.getElementById("admin-fetch-repos-btn")?.addEventListener("click", () => syncGitHubRepos(true));
        document.getElementById("admin-logout-btn")?.addEventListener("click", () => {
            global.sessionStorage.removeItem(SESSION_KEY);
            global.location.reload();
        });

        document.getElementById("admin-add-edu-btn")?.addEventListener("click", () => {
            collectTimelineFromDOM();
            workingConfig.education.push({ period: "2026", status: "Verified", degree: "", institution: "", description: "", coursework: [] });
            renderEducationEditor();
        });

        document.getElementById("admin-add-exp-btn")?.addEventListener("click", () => {
            collectTimelineFromDOM();
            workingConfig.experience.push({ period: "2026", type: "Project", title: "", organization: "", description: "" });
            renderExperienceEditor();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})(window);
