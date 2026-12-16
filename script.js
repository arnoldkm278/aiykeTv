/* AiykeTV – site enhancements (self-contained: injects its own CSS)
   Features: smooth scrolling, sticky navbar, active nav link, scroll progress bar,
   back-to-top button, scroll-reveal animations, auto-pause videos off-screen. */
document.addEventListener("DOMContentLoaded", () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Injected styles ---------- */
    const style = document.createElement("style");
    style.textContent = `
        .scroll-progress{position:fixed;top:0;left:0;height:3px;width:0;z-index:1000;
            background:linear-gradient(90deg,#e0b34a,#d7263d);pointer-events:none}

        .back-to-top{position:fixed;right:24px;bottom:24px;width:46px;height:46px;z-index:900;
            display:flex;align-items:center;justify-content:center;font-size:26px;color:#111;
            background:linear-gradient(135deg,#f5d98a,#e0b34a);border:none;border-radius:50%;
            cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,.5);
            opacity:0;visibility:hidden;transform:translateY(14px);
            transition:opacity .3s,transform .3s,visibility .3s}
        .back-to-top.show{opacity:1;visibility:visible;transform:none}
        .back-to-top:hover{transform:translateY(-3px)}

        .nav-links a.active{color:#f5d98a}
        .nav-links a.active::after{width:100%}

        .reveal{opacity:0;transform:translateY(30px);
            transition:opacity .7s ease,transform .7s ease}
        .reveal.visible{opacity:1;transform:none}

        @media (min-width:901px){
            html{scroll-padding-top:80px}
            .navbar{position:fixed;transition:background .3s,padding .3s,box-shadow .3s}
            .navbar.scrolled{background:rgba(5,5,5,.85);
                -webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);
                padding-top:12px;padding-bottom:12px;box-shadow:0 4px 20px rgba(0,0,0,.4)}
        }
        @media (prefers-reduced-motion:reduce){
            .reveal{opacity:1;transform:none;transition:none}
        }
    `;
    document.head.appendChild(style);

    /* ---------- Smooth scrolling for in-page links ---------- */
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", e => {
            const id = link.getAttribute("href");
            if (id.length < 2) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
            history.pushState(null, "", id);
        });
    });

    /* ---------- Progress bar + back-to-top + sticky navbar ---------- */
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.appendChild(bar);

    const topBtn = document.createElement("button");
    topBtn.className = "back-to-top";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = "<i class='bx bx-chevron-up'></i>";
    topBtn.addEventListener("click", () =>
        window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
    );
    document.body.appendChild(topBtn);

    const navbar = document.querySelector(".navbar");

    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
        topBtn.classList.toggle("show", y > 600);
        if (navbar) navbar.classList.toggle("scrolled", y > 60);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- Highlight the current section in the nav ---------- */
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            navLinks.forEach(a =>
                a.classList.toggle("active", a.getAttribute("href") === "#" + entry.target.id)
            );
        });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navLinks.forEach(a => {
        const section = document.querySelector(a.getAttribute("href"));
        if (section) sectionObserver.observe(section);
    });

    /* ---------- Scroll-reveal animations ---------- */
    const revealSelectors = [
        ".about-heading", ".about-content", ".owner-section .section-title",
        ".owner-photo", ".text-box", ".work .section-tag", ".work .section-title",
        ".section-sub", ".clip-card", ".footer-top > *"
    ];
    const revealObserver = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            el.classList.add("visible");
            obs.unobserve(el);
            // remove helper classes afterwards so hover effects (e.g. video cards) work normally
            setTimeout(() => el.classList.remove("reveal", "visible"), 1000);
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(revealSelectors.join(",")).forEach((el, i) => {
        el.classList.add("reveal");
        if (el.classList.contains("clip-card")) {
            el.style.transitionDelay = (i % 2) * 0.12 + "s"; // gentle stagger
        }
        revealObserver.observe(el);
    });

       /* ---------- Tap to play / pause videos ---------- */
    const videos = document.querySelectorAll("video.clip");

    document.querySelectorAll(".clip-card").forEach(card => {
        const video = card.querySelector("video.clip");

        card.addEventListener("click", () => {
            if (video.paused) {
                videos.forEach(v => v.pause()); // only one plays at a time
                video.play().catch(err => console.log("Video failed:", err));
            } else {
                video.pause();
            }
        });

        // keep the play button in step with the video
        video.addEventListener("play", () => card.classList.add("playing"));
        video.addEventListener("pause", () => card.classList.remove("playing"));
    });

});