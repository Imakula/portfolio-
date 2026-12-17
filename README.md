# AURORA — Vihanga Imakula Portfolio

A custom-designed, responsive developer portfolio built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and the **GitHub REST API** for the **TICT2252 — System Analysis & Design** individual assignment at the **University of Vavuniya** (BICT Honours).

---

## 1. Project Overview

**AURORA** is a static, zero-dependency personal portfolio web application designed to present academic background, technical capabilities, live GitHub repositories, CV access, and direct contact channels in a maintainable, single-source-of-truth architecture.

- **Developer:** Vihanga Imakula
- **Programme:** BICT Honours, University of Vavuniya
- **Module:** TICT2252 — System Analysis & Design

---

## 2. Features

- **Central Configuration (`js/config.js`):** Manage personal details, biography, education, skills, experience, CV path, and GitHub showcase settings from one file.
- **Live GitHub REST API Integration (`js/github.js`):**
  - Automatically fetches public repositories (`sort=updated&per_page=100`).
  - Search by repository name or description.
  - Filter dynamically by programming language.
  - Sort by recently updated, most starred, or alphabetical name.
  - Toggle forked repositories (excluded by default).
  - Highlight featured projects in an editorial spotlight layout.
  - Hide unwanted repositories, override descriptions, and attach verified live demo URLs.
  - Loading skeletons, empty states, error handling, and GitHub API rate-limit feedback.
- **Interactive UI (`js/ui.js`):**
  - Dark Aurora & Light Editorial theme switcher with `localStorage` persistence.
  - Accessible mobile navigation drawer with keyboard (`Esc`) support.
  - Scroll-triggered reveal animations, active section scroll spy, and back-to-top button.
  - Animated `VI` monogram, aurora backdrop, subtle desktop cursor glow, and lightweight particle canvas (respecting `prefers-reduced-motion`).
- **CV Preview & Download:** Embedded PDF preview (`assets/cv/my-cv.pdf`) with direct download and new-tab view.
- **Static Contact Workflow:** Copy-to-clipboard email button and a `mailto:` composer form (honestly transparent about having no backend server).

---

## 3. Technologies Used

- **HTML5** (Semantic landmarks & ARIA accessibility)
- **CSS3** (Custom properties, Grid/Flexbox, responsive media queries, reduced-motion support)
- **Vanilla JavaScript (ES6+)** (Modular IIFE architecture, Fetch API, IntersectionObserver)
- **GitHub REST API** (`https://api.github.com/users/{username}/repos`)
- **GitHub Pages** (Static hosting with relative paths)

---

## 4. Folder Structure

```text
PORTFOLIO/
├── index.html              # Semantic HTML structure & sections
├── css/
│   ├── style.css           # Design tokens, layout & component styles
│   ├── animations.css      # Aurora backdrop, monogram draw, reveals & reduced motion
│   └── responsive.css      # Laptop, tablet & mobile breakpoints
├── js/
│   ├── config.js           # Central configuration (edit personal & project data here)
│   ├── github.js           # GitHub REST API fetch, filtering, sorting & rendering
│   ├── ui.js               # Theme switcher, mobile nav, reveals, particles & glow
│   └── main.js             # Hydrates DOM from config.js & boots modules
├── assets/
│   ├── cv/
│   │   └── my-cv.pdf       # Replaceable PDF resume
│   ├── images/             # Future project/profile images
│   └── icons/              # Future custom icons
└── README.md               # Documentation & deployment guide
```

---

## 5. How to Configure Personal Information

Open `js/config.js` and edit the `portfolioConfig` object:

- Update `name`, `title`, `headline`, `heroIntro`, `university`, `degree`, `email`, `githubUsername`, `githubUrl`, and `linkedinUrl`.
- Edit `about`, `education`, `skills`, and `experience` arrays to add new coursework, verified certifications, skills, or activities.
- Save the file—no HTML edits are needed.

> **Security Note:** Never store private API tokens, passwords, or sensitive personal data in `js/config.js`, as all frontend files are publicly visible on GitHub Pages.

---

## 6. How to Configure GitHub Integration

In `js/config.js`, set `githubUsername` (currently `"Imakula"`) and adjust `projectSettings`:

- `excludeForksByDefault`: `true` to hide forked repositories by default.
- `perPage`: number of repositories to request (up to `100`).
- `hiddenProjects`: array of repository names to exclude from display.
- `customDescriptions`: object mapping repository names to custom descriptions.
- `demoUrls`: object mapping repository names to verified `https://` live demo URLs.

---

## 7. How to Replace the CV

1. Export your updated resume as a PDF.
2. Replace `assets/cv/my-cv.pdf` with your new file (keep the same filename), **or** place a differently named PDF in `assets/cv/` and update `cvPath` and `cvFileName` in `js/config.js`.

---

## 8. How to Add Featured Projects

In `js/config.js`, add the exact repository names (case-insensitive) to `projectSettings.featuredProjects`:

```js
featuredProjects: ["your-flagship-repo", "another-featured-repo"],
```

Featured repositories are automatically promoted into the large editorial spotlight layout above the main project grid.

---

## 9. How to Run Locally

Because `fetch()` and embedded PDF previews work best over HTTP rather than `file://`, serve the folder with any static local server:

**Using Python:**
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

**Using VS Code Live Server:**
Right-click `index.html` and select **Open with Live Server**.

---

## 10. How to Deploy Using GitHub Pages

All asset and script paths (`css/...`, `js/...`, `assets/cv/my-cv.pdf`) are relative, so the site works both at a root domain (`username.github.io`) and in a repository subdirectory (`username.github.io/repo-name/`).

1. Create a public GitHub repository (e.g., `portfolio` or `Imakula.github.io`).
2. Push all project files to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial AURORA portfolio"
   git branch -M main
   git remote add origin https://github.com/Imakula/<repo-name>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**.
4. Under **Build and deployment → Source**, select **Deploy from a branch**.
5. Choose branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait 1–2 minutes for GitHub Actions to publish your site, then open the live URL shown at the top of the Pages settings page.
