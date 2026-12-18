/**
 * ============================================================================
 * AURORA PORTFOLIO — MAIN ENTRY & CONFIG HYDRATION (js/main.js)
 * ============================================================================
 * Connects index.html sections to the central `portfolioConfig` object in
 * js/config.js, handles CV & Contact interactions, and boots UI & GitHub.
 * ============================================================================
 */

(function (global) {
    "use strict";

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function hydrateSimpleBindings(config) {
        document.querySelectorAll("[data-config]").forEach((el) => {
            const key = el.getAttribute("data-config");
            if (key && typeof config[key] === "string") {
                el.textContent = config[key];
            }
        });

        document.querySelectorAll("[data-config-href]").forEach((el) => {
            const key = el.getAttribute("data-config-href");
            if (key && typeof config[key] === "string" && config[key].trim()) {
                el.setAttribute("href", config[key].trim());
            }
        });

        document.querySelectorAll("[data-config-src]").forEach((el) => {
            const key = el.getAttribute("data-config-src");
            if (key && typeof config[key] === "string" && config[key].trim()) {
                el.setAttribute("src", config[key].trim());
            }
        });

        if (config.name) {
            document.title = `${config.name} — ${config.title || "Creative Developer"} Portfolio`;
        }
    }

    function renderAboutSection(config) {
        const about = config.about || {};
        const leadEl = document.getElementById("about-lead");
        const paragraphsEl = document.getElementById("about-paragraphs");
        const highlightsEl = document.getElementById("about-highlights");

        if (leadEl && about.lead) {
            leadEl.textContent = about.lead;
        }

        if (paragraphsEl && Array.isArray(about.paragraphs)) {
            paragraphsEl.innerHTML = about.paragraphs
                .map((p) => `<p>${escapeHtml(p)}</p>`)
                .join("");
        }

        if (highlightsEl && Array.isArray(about.highlights)) {
            highlightsEl.innerHTML = about.highlights
                .map(
                    (item) => `
                        <div class="highlight-item reveal-item">
                            <span class="highlight-label">${escapeHtml(item.label)}</span>
                            <p class="highlight-value">${escapeHtml(item.value)}</p>
                        </div>
                    `
                )
                .join("");
        }
    }

    function renderEducationSection(config) {
        const container = document.getElementById("education-timeline");
        if (!container || !Array.isArray(config.education)) return;

        container.innerHTML = config.education
            .map((entry) => {
                const courseworkHtml =
                    Array.isArray(entry.coursework) && entry.coursework.length > 0
                        ? `<ul class="coursework-list" aria-label="Relevant coursework">${entry.coursework
                              .map((course) => `<li class="coursework-tag">${escapeHtml(course)}</li>`)
                              .join("")}</ul>`
                        : "";

                return `
                    <article class="timeline-item reveal-item">
                        <div class="timeline-meta">
                            <span class="timeline-period">${escapeHtml(entry.period)}</span>
                            ${entry.status ? `<span class="timeline-badge">${escapeHtml(entry.status)}</span>` : ""}
                        </div>
                        <h3 class="timeline-title">${escapeHtml(entry.degree)}</h3>
                        <p class="timeline-org">${escapeHtml(entry.institution)}</p>
                        <p class="timeline-desc">${escapeHtml(entry.description)}</p>
                        ${courseworkHtml}
                    </article>
                `;
            })
            .join("");
    }

    function getTechLogoSvg(label) {
        const key = String(label || "").toLowerCase();
        if (key.includes("html")) {
            return '<svg viewBox="0 0 24 24"><path fill="#E34F26" d="M3 2l1.6 18.2L12 22l7.4-1.8L21 2H3z"/><path fill="#EF652A" d="M12 3.5v17l6-1.5 1.3-15.5H12z"/><path fill="#FFF" d="M12 9.4H8.3l-.2-2.3H12V4.9H5.8l.6 6.7H12V9.4zm0 5.9l-2.6-.7-.2-1.9H7l.3 3.7 4.7 1.3v-2.4zm0-5.9v2.2h2.9l-.3 3-2.6.7v2.4l4.7-1.3.6-7H12zm0-4.5v2.2h5.7l.2-2.2H12z"/></svg>';
        }
        if (key.includes("css")) {
            return '<svg viewBox="0 0 24 24"><path fill="#1572B6" d="M3 2l1.6 18.2L12 22l7.4-1.8L21 2H3z"/><path fill="#33A9DC" d="M12 3.5v17l6-1.5 1.3-15.5H12z"/><path fill="#FFF" d="M12 9.4H8.1l-.2-2.2H12V5H5.7l.6 6.6H12V9.4zm0 5.8l-2.5-.7-.2-1.8H7.1l.3 3.6 4.6 1.3v-2.4zm0-5.8v2.2h2.9l-.3 2.9-2.6.7v2.4l4.6-1.3.6-6.9H12zm0-4.4v2.2h5.6l.2-2.2H12z"/></svg>';
        }
        if (key.includes("javascript")) {
            return '<svg viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="3" fill="#F7DF1E"/><path fill="#111" d="M10.5 16.7c0 1.4-.8 2.1-2.1 2.1-.9 0-1.6-.4-2-1.1l1.2-.7c.2.4.5.6.8.6.4 0 .6-.2.6-.9v-5.2h1.5v5.2zm2.2.8c.5.8 1.2 1.3 2.4 1.3 1.3 0 2.2-.7 2.2-1.8 0-1-.6-1.5-1.9-2l-.6-.3c-.6-.3-.9-.4-.9-.8 0-.3.3-.6.7-.6.5 0 .8.2 1.1.6l1.1-.7c-.5-.8-1.2-1.2-2.2-1.2-1.2 0-2 .7-2 1.7 0 1 .6 1.5 1.7 2l.6.3c.7.3 1 .5 1 .9 0 .4-.4.7-1 .7-.7 0-1.1-.3-1.4-.8l-1.2.7z"/></svg>';
        }
        if (key === "java" || key.startsWith("java ")) {
            return '<svg viewBox="0 0 24 24"><path fill="#EA2D2E" d="M8.8 16.4s-.9.5.6.7c1.8.2 2.7.2 4.7-.2 0 0 .5.3 1.2.6-4.4 1.9-9.9-.1-6.5-1.1zm-.5-2.3s-1 .7.5.9c2 .2 3.6.2 6.3-.3 0 0 .4.4.9.6-5.2 1.5-11 .1-7.7-1.2z"/><path fill="#007396" d="M13.5 10.6c1.1 1.3-.3 2.5-.3 2.5s2.9-1.5 1.6-3.4c-1.2-1.8-2.2-2.6 2.9-5.7 0 0-8 2-4.2 6.6z"/><path fill="#EA2D2E" d="M18.3 18.2s.7.5-.7.9c-2.6.8-10.9 1-13.2 0-.8-.4.7-.9 1.2-1 .5-.1.8-.1.8-.1-.9-.6-5.8 1.2-2.5 1.8 9.1 1.5 16.6-.7 14.4-1.6z"/></svg>';
        }
        if (key.includes("python")) {
            return '<svg viewBox="0 0 24 24"><path fill="#3776AB" d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h4v.6H6.5S4 6 4 10c0 4 2.2 3.8 2.2 3.8h1.3v-1.9s-.1-2.2 2.2-2.2h3.9s2.1 0 2.1-2.1V4.1S16.1 2 11.9 2zm-2 1.2c.4 0 .7.3.7.7s-.3.7-.7.7-.7-.3-.7-.7.3-.7.7-.7z"/><path fill="#FFD43B" d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9h-4v-.6h5.6s2.5.3 2.5-3.7c0-4-2.2-3.8-2.2-3.8h-1.3v1.9s.1 2.2-2.2 2.2h-3.9s-2.1 0-2.1 2.1v3.5S7.9 22 12.1 22zm2-1.2c-.4 0-.7-.3-.7-.7s.3-.7.7-.7.7.3.7.7-.3.7-.7.7z"/></svg>';
        }
        if (key === "c") {
            return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#00599C"/><path fill="#FFF" d="M14.8 14.3a3.6 3.6 0 01-2.8 1.2c-2.1 0-3.6-1.5-3.6-3.5s1.5-3.5 3.6-3.5c1.2 0 2.2.5 2.8 1.3l1.7-1.1A5.6 5.6 0 0012 6.5c-3.2 0-5.7 2.4-5.7 5.5s2.5 5.5 5.7 5.5c2 0 3.7-.9 4.6-2.2l-1.8-1z"/></svg>';
        }
        if (key.includes("sql") || key.includes("supabase") || key.includes("database") || key.includes("er ")) {
            return '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" fill="#3ECF8E"/><path fill="#249361" d="M4.5 7.5v3.8c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V7.5c-1.7 1.1-4.5 1.7-7.5 1.7s-5.8-.6-7.5-1.7zm0 5.7v3.8c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-3.8c-1.7 1.1-4.5 1.7-7.5 1.7s-5.8-.6-7.5-1.7z"/></svg>';
        }
        if (key.includes("github")) {
            return '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2C6.48 2 2 6.48 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0012 2z"/></svg>';
        }
        if (key === "git") {
            return '<svg viewBox="0 0 24 24"><path fill="#F05032" d="M21.6 11.2l-8.8-8.8a1.2 1.2 0 00-1.7 0L9.2 4.3l2.3 2.3a1.4 1.4 0 011.8 1.8l2.2 2.2a1.4 1.4 0 11-.8.8l-2-2v5.4a1.4 1.4 0 11-1.1 0V9.3a1.4 1.4 0 01-.8-1.8L8.5 5.2l-6.1 6a1.2 1.2 0 000 1.7l8.8 8.8a1.2 1.2 0 001.7 0l8.7-8.7a1.2 1.2 0 000-1.8z"/></svg>';
        }
        if (key.includes("vs code")) {
            return '<svg viewBox="0 0 24 24"><path fill="#007ACC" d="M17.5 2.3L9.4 9.7 4.7 6.1 3 7v10l1.7.9 4.7-3.6 8.1 7.4L21 20V4l-3.5-1.7zm0 4.3v10.8l-5.6-5.4 5.6-5.4z"/></svg>';
        }
        return '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="var(--accent-cyan)"/></svg>';
    }

    function renderSkillsSection(config) {
        const container = document.getElementById("skills-grid");
        if (!container || !Array.isArray(config.skills)) return;

        container.innerHTML = config.skills
            .map(
                (cluster) => `
                    <article class="skill-cluster reveal-item" id="skill-${escapeHtml(cluster.id || "")}">
                        <h3 class="skill-cluster-title">${escapeHtml(cluster.category)}</h3>
                        ${cluster.subtitle ? `<p class="skill-cluster-subtitle">${escapeHtml(cluster.subtitle)}</p>` : ""}
                        <ul class="skill-pills">
                            ${(cluster.items || [])
                                .map(
                                    (skill, idx) =>
                                        `<li class="skill-pill reveal-pill" style="--pill-delay:${Math.min(idx * 65, 390)}ms"><span class="tech-icon" aria-hidden="true">${getTechLogoSvg(skill)}</span><span>${escapeHtml(skill)}</span></li>`
                                )
                                .join("")}
                        </ul>
                    </article>
                `
            )
            .join("");
    }

    function renderExperienceSection(config) {
        const container = document.getElementById("experience-timeline");
        if (!container || !Array.isArray(config.experience)) return;

        container.innerHTML = config.experience
            .map(
                (item) => `
                    <article class="timeline-item reveal-item">
                        <div class="timeline-meta">
                            <span class="timeline-period">${escapeHtml(item.period)}</span>
                            ${item.type ? `<span class="timeline-badge">${escapeHtml(item.type)}</span>` : ""}
                        </div>
                        <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
                        <p class="timeline-org">${escapeHtml(item.organization)}</p>
                        <p class="timeline-desc">${escapeHtml(item.description)}</p>
                    </article>
                `
            )
            .join("");
    }

    function setupCvSection(config) {
        const cvPath = config.cvPath || "assets/cv/my-cv.pdf";
        const cvFileName = config.cvFileName || "Vihanga_Imakula_CV.pdf";

        const summaryEl = document.getElementById("cv-summary");
        const downloadBtn = document.getElementById("cv-download-btn");
        const viewBtn = document.getElementById("cv-view-btn");
        const pathLabelEl = document.getElementById("cv-path-label");
        const pdfObjectEl = document.getElementById("cv-pdf-object");

        if (summaryEl && config.cvSummary) {
            summaryEl.textContent = config.cvSummary;
        }
        if (downloadBtn) {
            downloadBtn.setAttribute("href", cvPath);
            downloadBtn.setAttribute("download", cvFileName);
            downloadBtn.addEventListener("click", (event) => {
                if (global.AuroraCV && typeof global.AuroraCV.download === "function") {
                    event.preventDefault();
                    const visibleRepos =
                        global.AuroraGitHub && typeof global.AuroraGitHub.getVisibleRepos === "function"
                            ? global.AuroraGitHub.getVisibleRepos()
                            : [];
                    global.AuroraCV.download(getConfig(), visibleRepos);
                }
            });
        }
        if (viewBtn) {
            viewBtn.setAttribute("href", cvPath);
        }
        if (pathLabelEl) {
            pathLabelEl.textContent = `${cvPath} (auto-synced with live portfolio projects)`;
        }
        if (pdfObjectEl) {
            pdfObjectEl.setAttribute("data", cvPath);
            const fallbackLink = pdfObjectEl.querySelector(".cv-fallback a");
            if (fallbackLink) {
                fallbackLink.setAttribute("href", cvPath);
            }
        }

        if (global.AuroraCV && typeof global.AuroraCV.refreshPreview === "function") {
            global.AuroraCV.refreshPreview(config, []);
        }
    }

    function setupContactSection(config) {
        const email = (config.email || "").trim();
        const emailLink = document.getElementById("contact-email-link");
        const copyBtn = document.getElementById("copy-email-btn");
        const copyFeedback = document.getElementById("copy-feedback");
        const contactForm = document.getElementById("contact-form");
        const formStatus = document.getElementById("form-status");
        const whatsappBtn = document.getElementById("send-whatsapp-btn");
        const waNumber = (config.whatsappNumber || "94711213316").replace(/\D/g, "");
        const heroWaLink = document.getElementById("hero-whatsapp-link");
        const contactWaLink = document.getElementById("contact-whatsapp-link");

        if (heroWaLink && waNumber) {
            heroWaLink.setAttribute("href", `https://wa.me/${waNumber}`);
        }
        if (contactWaLink && waNumber) {
            contactWaLink.setAttribute("href", `https://wa.me/${waNumber}`);
        }

        if (whatsappBtn && waNumber) {
            whatsappBtn.addEventListener("click", () => {
                const senderName = (document.getElementById("sender-name")?.value || "").trim();
                const subject = (document.getElementById("sender-subject")?.value || "").trim();
                const message = (document.getElementById("sender-message")?.value || "").trim();

                if (!senderName || !message) {
                    if (formStatus) {
                        formStatus.textContent = "Please enter your name and message to send via WhatsApp.";
                    }
                    return;
                }

                const lines = [
                    `Hello ${config.name || "Vihanga"},`,
                    `Name: ${senderName}`,
                    subject ? `Subject: ${subject}` : "",
                    "",
                    message
                ].filter((l, i, arr) => l !== "" || (i > 0 && arr[i - 1] !== ""));

                const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(lines.join("\n"))}`;
                if (formStatus) {
                    formStatus.textContent = "Opening WhatsApp chat with your message...";
                }
                global.open(waUrl, "_blank", "noopener,noreferrer");
            });
        }

        if (emailLink && email) {
            emailLink.setAttribute("href", `mailto:${email}`);
            emailLink.textContent = email;
        }

        if (copyBtn && email) {
            copyBtn.addEventListener("click", async () => {
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(email);
                    } else {
                        const tempInput = document.createElement("input");
                        tempInput.value = email;
                        document.body.appendChild(tempInput);
                        tempInput.select();
                        document.execCommand("copy");
                        document.body.removeChild(tempInput);
                    }
                    if (copyFeedback) {
                        copyFeedback.textContent = "Copied to clipboard.";
                        setTimeout(() => {
                            copyFeedback.textContent = "";
                        }, 2800);
                    }
                } catch {
                    if (copyFeedback) {
                        copyFeedback.textContent = "Copy failed — please use the email link above.";
                    }
                }
            });
        }

        if (contactForm) {
            contactForm.addEventListener("submit", (event) => {
                event.preventDefault();
                const nameInput = document.getElementById("sender-name");
                const subjectInput = document.getElementById("sender-subject");
                const messageInput = document.getElementById("sender-message");

                const senderName = (nameInput && nameInput.value.trim()) || "";
                const subject = (subjectInput && subjectInput.value.trim()) || "";
                const message = (messageInput && messageInput.value.trim()) || "";

                if (!senderName || !subject || !message) {
                    if (formStatus) {
                        formStatus.textContent = "Please fill in your name, subject, and message before composing.";
                    }
                    return;
                }

                if (!email) {
                    if (formStatus) {
                        formStatus.textContent = "Contact email is not configured in js/config.js.";
                    }
                    return;
                }

                const body = `Hi ${config.name || "Vihanga"},\n\n${message}\n\nBest regards,\n${senderName}`;
                const mailtoUrl = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

                if (formStatus) {
                    formStatus.textContent = "Opening your default email client to compose the message...";
                }

                global.location.href = mailtoUrl;
            });
        }
    }

    function setFooterYear() {
        const yearEl = document.getElementById("current-year");
        if (yearEl) {
            yearEl.textContent = String(new Date().getFullYear());
        }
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
                about: { ...(base.about || {}), ...(overrides.about || {}) },
                projectSettings: { ...(base.projectSettings || {}), ...(overrides.projectSettings || {}) }
            };
        } catch {
            return base;
        }
    }

    function bootstrap() {
        // Always start a fresh page load at Home instead of restoring a prior scroll position.
        if (global.history && "scrollRestoration" in global.history) {
            global.history.scrollRestoration = "manual";
        }
        global.scrollTo({ top: 0, left: 0, behavior: "auto" });

        const config = getConfig();
        hydrateSimpleBindings(config);
        renderAboutSection(config);
        renderEducationSection(config);
        renderSkillsSection(config);
        renderExperienceSection(config);
        setupCvSection(config);
        setupContactSection(config);
        setFooterYear();

        if (global.AuroraUI && typeof global.AuroraUI.init === "function") {
            global.AuroraUI.init();
        }
        if (global.AuroraGitHub && typeof global.AuroraGitHub.init === "function") {
            global.AuroraGitHub.init();
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootstrap);
    } else {
        bootstrap();
    }
})(window);
