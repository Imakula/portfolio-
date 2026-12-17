/**
 * ============================================================================
 * PORTFOLIO — DYNAMIC LIVE CV PDF GENERATOR (js/cv-generator.js)
 * ============================================================================
 * Generates a real, standards-compliant A4 PDF (%PDF-1.4) directly in the
 * browser using the live `portfolioConfig` (including Admin Panel edits)
 * and the currently published/visible GitHub projects.
 * ============================================================================
 */

(function (global) {
    "use strict";

    let currentBlobUrl = null;
    let lastConfig = {};
    let lastProjects = [];

    function toAscii(text) {
        return String(text ?? "")
            .replace(/[\u2013\u2014]/g, "-")
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201C\u201D]/g, '"')
            .replace(/\u2022/g, "*")
            .replace(/[^\x20-\x7E]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    }

    function escapePdfText(text) {
        return toAscii(text)
            .replace(/\\/g, "\\\\")
            .replace(/\(/g, "\\(")
            .replace(/\)/g, "\\)");
    }

    function wrapText(text, maxChars) {
        const clean = toAscii(text);
        if (!clean) return [];
        const words = clean.split(" ");
        const lines = [];
        let current = "";

        for (const word of words) {
            if (!current) {
                current = word;
            } else if (current.length + 1 + word.length <= maxChars) {
                current += " " + word;
            } else {
                lines.push(current);
                current = word;
            }
        }
        if (current) lines.push(current);
        return lines;
    }

    function buildPdfBytes(config, visibleProjects) {
        const pages = [];
        let commands = [];
        let y = 790;
        const left = 48;
        const bottomMargin = 54;

        function newPage() {
            if (commands.length > 0) {
                pages.push(`${pdfColor(palette.background)} rg 0 0 595 842 re f\n${commands.join("\n")}`);
            }
            commands = [];
            y = 790;
        }

        function ensureSpace(neededHeight) {
            if (y - neededHeight < bottomMargin) {
                newPage();
            }
        }

        const theme = document.documentElement.getAttribute("data-theme") || "light";
        const palettes = {
            light: { accent: [0.055, 0.455, 0.565], body: [0.059, 0.090, 0.165], background: [1, 1, 1] },
            dark: { accent: [0.133, 0.827, 0.933], body: [0.945, 0.961, 0.976], background: [0.043, 0.063, 0.114] },
            ocean: { accent: [0.176, 0.831, 0.749], body: [0.925, 0.996, 1.000], background: [0.031, 0.125, 0.180] },
            sunset: { accent: [0.984, 0.443, 0.522], body: [0.992, 0.957, 1.000], background: [0.118, 0.067, 0.141] }
        };
        const palette = palettes[theme] || palettes.light;
        function pdfColor(rgb) { return rgb.map((v) => Number(v).toFixed(3)).join(" "); }
        function putLine(font, size, x, lineY, text) {
            const rgb = font === "F1" ? palette.accent : palette.body;
            commands.push(`q\n${pdfColor(rgb)} rg\nBT\n/${font} ${size} Tf 1 0 0 1 ${x} ${lineY} Tm (${escapePdfText(text)}) Tj\nET\nQ`);
        }

        function addHeading(title) {
            ensureSpace(28);
            y -= 8;
            putLine("F1", 11.5, left, y, title);
            y -= 16;
        }

        function addWrapped(font, size, text, maxChars, lineHeight) {
            const lines = wrapText(text, maxChars);
            for (const line of lines) {
                ensureSpace(lineHeight);
                putLine(font, size, left, y, line);
                y -= lineHeight;
            }
        }

        // Header
        putLine("F1", 20, left, y, (config.name || "Vihanga Imakula").toUpperCase());
        y -= 19;
        putLine("F2", 11, left, y, `${config.degree || "BICT Honours"} Undergraduate  |  ${config.title || "Creative Developer"}`);
        y -= 15;
        const contactParts = [
            config.email,
            config.whatsappDisplay ? `WhatsApp: ${config.whatsappDisplay}` : "",
            config.githubUsername ? `GitHub: github.com/${config.githubUsername}` : ""
        ].filter(Boolean);
        putLine("F2", 9.5, left, y, contactParts.join("  |  "));
        y -= 13;
        const socialParts = [
            config.linkedinUrl ? config.linkedinUrl.replace(/^https?:\/\/(www\.)?/, "") : "",
            config.university ? `${config.university}, ${config.location || "Sri Lanka"}` : ""
        ].filter(Boolean);
        putLine("F2", 9.5, left, y, socialParts.join("  |  "));
        y -= 18;

        // Profile
        addHeading("PROFILE");
        const lead = (config.about && config.about.lead) || config.cvSummary || "";
        if (lead) {
            addWrapped("F2", 9.5, lead, 92, 13);
        }

        // Education
        if (Array.isArray(config.education) && config.education.length > 0) {
            addHeading("EDUCATION");
            for (const edu of config.education) {
                ensureSpace(38);
                putLine("F1", 10, left, y, edu.degree || "");
                y -= 13;
                putLine("F2", 9.5, left, y, `${edu.institution || ""}  |  ${edu.period || ""}`);
                y -= 13;
                if (Array.isArray(edu.coursework) && edu.coursework.length > 0) {
                    addWrapped("F2", 9, `Coursework: ${edu.coursework.join(", ")}`, 96, 12);
                }
                y -= 4;
            }
        }

        // Technical Skills
        if (Array.isArray(config.skills) && config.skills.length > 0) {
            addHeading("TECHNICAL SKILLS");
            for (const cat of config.skills) {
                const items = Array.isArray(cat.items) ? cat.items.join(", ") : "";
                addWrapped("F2", 9.2, `${cat.category}: ${items}`, 94, 13);
            }
        }

        // Live Published Projects
        addHeading("PROJECTS (LIVE PORTFOLIO SELECTION)");
        if (Array.isArray(visibleProjects) && visibleProjects.length > 0) {
            for (const repo of visibleProjects) {
                ensureSpace(44);
                const langTag = repo.language ? ` [${repo.language}]` : "";
                putLine("F1", 10, left, y, `${repo.name}${langTag}`);
                y -= 13;
                addWrapped("F2", 9.3, repo.description || "Software development project.", 94, 12.5);
                const links = [
                    repo.demoUrl ? `Live: ${repo.demoUrl}` : "",
                    repo.htmlUrl ? `Repo: ${repo.htmlUrl.replace(/^https?:\/\//, "")}` : ""
                ].filter(Boolean);
                if (links.length > 0) {
                    addWrapped("F2", 8.8, links.join("  |  "), 98, 12);
                }
                y -= 6;
            }
        } else {
            addWrapped("F2", 9.5, `Public repositories available at ${config.githubUrl || "https://github.com/Imakula"}.`, 92, 13);
        }

        // Experience & Activities
        if (Array.isArray(config.experience) && config.experience.length > 0) {
            addHeading("EXPERIENCE & ACTIVITIES");
            for (const exp of config.experience) {
                ensureSpace(34);
                putLine("F1", 9.8, left, y, `${exp.title || ""} (${exp.period || ""})`);
                y -= 13;
                addWrapped("F2", 9.2, exp.description || "", 94, 12.5);
                y -= 4;
            }
        }

        if (commands.length > 0) {
            pages.push(`${pdfColor(palette.background)} rg 0 0 595 842 re f\n${commands.join("\n")}`);
        }

        // Assemble multi-page PDF structure
        const objects = [];
        const pageObjIds = [];
        const fontBoldId = 3;
        const fontRegId = 4;
        let nextId = 5;

        for (const pageStream of pages) {
            const pageId = nextId++;
            const contentId = nextId++;
            pageObjIds.push(pageId);
            objects.push({
                id: pageId,
                body: `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${fontBoldId} 0 R /F2 ${fontRegId} 0 R >> >> /Contents ${contentId} 0 R >> endobj`
            });
            objects.push({
                id: contentId,
                body: `${contentId} 0 obj << /Length ${pageStream.length} >> stream\n${pageStream}\nendstream endobj`
            });
        }

        const allObjects = [
            { id: 1, body: `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj` },
            { id: 2, body: `2 0 obj << /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pageObjIds.length} >> endobj` },
            { id: 3, body: `3 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >> endobj` },
            { id: 4, body: `4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj` },
            ...objects
        ].sort((a, b) => a.id - b.id);

        let pdf = "%PDF-1.4\n";
        const offsets = [];
        for (const obj of allObjects) {
            offsets.push(pdf.length);
            pdf += obj.body + "\n";
        }
        const xrefPos = pdf.length;
        pdf += `xref\n0 ${allObjects.length + 1}\n0000000000 65535 f \n`;
        for (const off of offsets) {
            pdf += String(off).padStart(10, "0") + " 00000 n \n";
        }
        pdf += `trailer << /Size ${allObjects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;

        return new Blob([pdf], { type: "application/pdf" });
    }

    function refreshPreview(config, visibleProjects) {
        lastConfig = config || {};
        lastProjects = visibleProjects || [];
        const blob = buildPdfBytes(lastConfig, lastProjects);
        if (currentBlobUrl) {
            URL.revokeObjectURL(currentBlobUrl);
        }
        currentBlobUrl = URL.createObjectURL(blob);

        const pdfObjectEl = document.getElementById("cv-pdf-object");
        if (pdfObjectEl) {
            pdfObjectEl.setAttribute("data", currentBlobUrl);
            const fallbackLink = pdfObjectEl.querySelector(".cv-fallback a");
            if (fallbackLink) fallbackLink.setAttribute("href", currentBlobUrl);
        }
        const viewBtn = document.getElementById("cv-view-btn");
        if (viewBtn) {
            viewBtn.setAttribute("href", currentBlobUrl);
        }
        return currentBlobUrl;
    }

    function refreshTheme() {
        refreshPreview(lastConfig, lastProjects);
    }

    function downloadDynamicCv(config, visibleProjects) {
        const blob = buildPdfBytes(config || {}, visibleProjects || []);
        const url = URL.createObjectURL(blob);
        const fileName = (config && config.cvFileName) || "Vihanga_Imakula_CV.pdf";
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1500);
    }

    global.AuroraCV = {
        refreshPreview,
        refreshTheme,
        download: downloadDynamicCv
    };
})(window);
