/**
 * ============================================================================
 * PORTFOLIO — CENTRAL CONFIGURATION FILE (js/config.js)
 * ============================================================================
 *
 * HOW TO UPDATE YOUR PORTFOLIO:
 * You can edit this file directly, OR use the built-in Admin Panel (admin.html)
 * to edit items, hide/feature projects, and export an updated config.js.
 *
 * SECURITY NOTE:
 * Never place private API tokens, passwords, or sensitive personal data here.
 * This file is publicly visible on GitHub Pages.
 * ============================================================================
 */

const portfolioConfig = {
    // ------------------------------------------------------------------------
    // 1. CORE IDENTITY & HERO
    // ------------------------------------------------------------------------
    name: "Vihanga Imakula",
    initials: "VI",
    brandName: "Vihanga Imakula",
    brandTagline: "Creative Developer",
    title: "Creative Developer",
    headline: "Building Digital Experiences Beyond the Ordinary.",
    heroIntro:
        "BICT Honours undergraduate at the University of Vavuniya crafting clean, accessible, and purposeful web interfaces and software systems.",

    profileImage: "assets/images/profile.jpg",
    defaultTheme: "light",

    university: "University of Vavuniya",
    degree: "BICT Honours",
    location: "Sri Lanka",

    // ------------------------------------------------------------------------
    // 2. CONTACT & SOCIAL LINKS
    // ------------------------------------------------------------------------
    email: "vihangaimakulakav@gmail.com",
    whatsappNumber: "94711213316",
    whatsappDisplay: "071 121 3316",
    githubUsername: "Imakula",
    githubUrl: "https://github.com/Imakula",
    linkedinUrl: "https://www.linkedin.com/in/vihanga-imakula-856567366",

    // ------------------------------------------------------------------------
    // 3. CV / RESUME SETTINGS
    // ------------------------------------------------------------------------
    cvPath: "assets/cv/my-cv.pdf",
    cvFileName: "Vihanga_Imakula_CV.pdf",
    cvSummary:
        "BICT Honours undergraduate at the University of Vavuniya with hands-on experience in web development, full-stack JavaScript applications, system analysis and design, and database modelling. Seeking software engineering and web development internship opportunities.",

    // ------------------------------------------------------------------------
    // 4. ABOUT ME
    // ------------------------------------------------------------------------
    about: {
        lead: "I am an Information and Communication Technology (BICT Honours) undergraduate at the University of Vavuniya, passionate about bridging thoughtful visual design with structured software engineering.",
        paragraphs: [
            "My work focuses on building responsive, standards-compliant web applications and learning how well-analyzed systems translate into intuitive user experiences.",
            "Through academic modules and hands-on development projects—ranging from campus knowledge-sharing platforms to e-commerce and VPN service web applications—I continue to strengthen my foundation in frontend architecture, backend integration, and collaborative software delivery."
        ],
        highlights: [
            {
                label: "Developer Interests",
                value: "Frontend Architecture, Full-Stack Web Apps, UI/UX Engineering"
            },
            {
                label: "Current Focus",
                value: "Modern JavaScript, REST APIs, System Design & Database Modelling"
            },
            {
                label: "Career Objective",
                value: "Software & Web Development Internships contributing to impactful digital products"
            },
            {
                label: "Technical Approach",
                value: "Maintainable code, accessible interfaces, and user-centered design"
            }
        ]
    },

    // ------------------------------------------------------------------------
    // 5. EDUCATION TIMELINE
    // ------------------------------------------------------------------------
    education: [
        {
            period: "Present",
            status: "In Progress",
            degree: "Bachelor of Information and Communication Technology (Honours) — BICT Honours",
            institution: "University of Vavuniya",
            description:
                "Pursuing an Honours degree in Information and Communication Technology, combining software engineering principles, system analysis, web development, and database design.",
            coursework: [
                "System Analysis & Design",
                "Web Application Development",
                "Database Management Systems",
                "Object-Oriented Programming",
                "Data Structures & Algorithms",
                "Computer Networks"
            ]
        }
    ],

    // ------------------------------------------------------------------------
    // 6. TECHNICAL SKILLS (5 Categories)
    // ------------------------------------------------------------------------
    skills: [
        {
            id: "frontend",
            category: "Frontend Development",
            subtitle: "Interfaces, layout systems & client-side interaction",
            items: ["HTML5", "CSS3", "JavaScript (ES6+)", "Responsive Web Design", "DOM Manipulation", "Web Accessibility"]
        },
        {
            id: "languages",
            category: "Programming Languages",
            subtitle: "Core languages for software & academic problem solving",
            items: ["JavaScript", "Java", "Python", "SQL", "C"]
        },
        {
            id: "databases",
            category: "Database Technologies",
            subtitle: "Relational modelling, querying & data integrity",
            items: ["MySQL", "Supabase / PostgreSQL", "Relational Database Design", "ER Modelling", "SQL Queries"]
        },
        {
            id: "tools",
            category: "Tools & Platforms",
            subtitle: "Version control, deployment & design workflows",
            items: ["Git", "GitHub", "GitHub Pages", "VS Code", "REST APIs", "Browser DevTools"]
        },
        {
            id: "other",
            category: "Other Technical Skills",
            subtitle: "Analysis, modelling & engineering foundations",
            items: ["System Analysis & Design", "UML Use-Case & Activity Diagrams", "Requirements Specification", "Wireframing & Sitemaps", "Technical Documentation"]
        }
    ],

    // ------------------------------------------------------------------------
    // 7. EXPERIENCE & ACTIVITIES TIMELINE
    // ------------------------------------------------------------------------
    experience: [
        {
            period: "2025 – Present",
            type: "Full-Stack & Web Projects",
            title: "Independent Web & Software Development",
            organization: "GitHub (@Imakula)",
            description:
                "Designed and developed web applications including a campus notes sharing platform (-Campus_Notes), an e-commerce website (blake-global-website), and a VPN & network configuration web service (vkehi-vpn-website)."
        },
        {
            period: "Undergraduate",
            type: "Academic & Team Collaboration",
            title: "BICT Honours Coursework & Lab Projects",
            organization: "University of Vavuniya",
            description:
                "Collaborating on academic assignments covering database design, software modelling, networking, and web technologies while applying structured engineering standards."
        },
        {
            period: "Ongoing",
            type: "Continuous Learning",
            title: "Modern Web Architecture & API Integration",
            organization: "Self-Directed Practice",
            description:
                "Exploring responsive UI systems, REST API consumption, cloud databases, and clean version control workflows."
        }
    ],

    // ------------------------------------------------------------------------
    // 8. GITHUB PROJECT SHOWCASE SETTINGS
    // ------------------------------------------------------------------------
    projectSettings: {
        excludeForksByDefault: true,
        perPage: 100,
        featuredProjects: ["-Campus_Notes", "blake-global-website", "vkehi-vpn-website", "portfolio-"],
        hiddenProjects: ["PostSystem", "WhatsApp_apps", "vihangaimakula_Portfolio"],
        customDescriptions: {
            "portfolio-": "Personal Professional Portfolio Website — K.A. Vihanga Imakula",
            "vkehi-vpn-website":
                "Web platform for VPN & free-internet tunneling configuration and order management, built with HTML, CSS, JavaScript, Node.js, and Supabase.",
            "PostSystem":
                "JavaScript-based posting and content management system built to practice structured client-server workflows.",
            "WhatsApp_apps":
                "JavaScript messaging and utility application project exploring automated communication workflows."
        },
        demoUrls: {
            "vkehi-vpn-website": "https://www.vpn.vkehi.store",
            "blake-global-website": "https://blakegloballtd.com"
        },
        projectImages: {
            "-Campus_Notes": "assets/images/projects/campus-notes.svg",
            "blake-global-website": "assets/images/projects/blake-global.svg",
            "vkehi-vpn-website": "assets/images/projects/vkehi-vpn.svg"
        },
        // Offline / rate-limit fallback data so projects always display reliably
        fallbackRepos: [
            {
                id: 1,
                name: "-Campus_Notes",
                description: "A web-based Campus Notes Sharing System that allows students to upload, manage, and access academic materials efficiently. Built to simplify collaboration and knowledge sharing within a campus.",
                language: "JavaScript",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-04-25T10:00:00Z",
                html_url: "https://github.com/Imakula/-Campus_Notes"
            },
            {
                id: 2,
                name: "blake-global-website",
                description: "Blake Global Official Ecommerce Website",
                language: "HTML",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-12-12T10:00:00Z",
                html_url: "https://github.com/Imakula/blake-global-website"
            },
            {
                id: 3,
                name: "vkehi-vpn-website",
                description: "Web platform for VPN & free-internet tunneling configuration and order management, built with HTML, CSS, JavaScript, Node.js, and Supabase.",
                language: "JavaScript",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-11-08T10:00:00Z",
                html_url: "https://github.com/Imakula/vkehi-vpn-website"
            },
            {
                id: 4,
                name: "PostSystem",
                description: "PostSystem",
                language: "JavaScript",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-04-01T10:00:00Z",
                html_url: "https://github.com/Imakula/PostSystem"
            },
            {
                id: 5,
                name: "WhatsApp_apps",
                description: "JavaScript messaging and utility application project exploring automated communication workflows.",
                language: "JavaScript",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-03-01T10:00:00Z",
                html_url: "https://github.com/Imakula/WhatsApp_apps"
            },
            {
                id: 6,
                name: "vihangaimakula_Portfolio",
                description: "This is my first web page.",
                language: "CSS",
                stargazers_count: 0,
                forks_count: 0,
                fork: false,
                updated_at: "2026-02-01T10:00:00Z",
                html_url: "https://github.com/Imakula/vihangaimakula_Portfolio"
            }
        ]
    }
};

// Expose globally on window for modular scripts
if (typeof window !== "undefined") {
    window.portfolioConfig = portfolioConfig;
}
