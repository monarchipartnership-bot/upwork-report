document.addEventListener("DOMContentLoaded", () => {
  // ---- language toggle (EN / UA) ----
  function applyLang(lang) {
    document.querySelectorAll(".i18n-en").forEach((el) => { el.hidden = lang !== "en"; });
    document.querySelectorAll(".i18n-uk").forEach((el) => { el.hidden = lang !== "uk"; });
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === lang);
    });
    document.documentElement.setAttribute("lang", lang === "uk" ? "uk" : "en");
  }
  const savedLang = localStorage.getItem("site-lang") || "en";
  applyLang(savedLang);
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      localStorage.setItem("site-lang", btn.dataset.lang);
      applyLang(btn.dataset.lang);
    });
  });

  // ---- soft smoke cursor trail ----
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches && window.matchMedia("(pointer: fine)").matches) {
    const canvas = document.createElement("canvas");
    canvas.id = "cursorTrail";
    canvas.style.position = "fixed";
    canvas.style.inset = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.pointerEvents = "none";
    canvas.style.zIndex = "9999";
    canvas.style.mixBlendMode = "multiply";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    function resize() {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    let particles = [];
    let lastX = null, lastY = null;

    window.addEventListener("mousemove", (e) => {
      const x = e.clientX, y = e.clientY;
      if (lastX !== null) {
        const dist = Math.hypot(x - lastX, y - lastY);
        const steps = Math.max(1, Math.min(4, Math.floor(dist / 14)));
        for (let i = 0; i < steps; i++) {
          const t = i / steps;
          particles.push({
            x: lastX + (x - lastX) * t + (Math.random() - 0.5) * 5,
            y: lastY + (y - lastY) * t + (Math.random() - 0.5) * 5,
            r: 7 + Math.random() * 9,
            life: 1,
          });
        }
      }
      lastX = x; lastY = y;
      if (particles.length > 70) particles.splice(0, particles.length - 70);
    });

    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.life -= 0.035;
        p.r += 0.25;
        if (p.life > 0) {
          ctx.beginPath();
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(93,34,93,${0.055 * p.life})`);
          grad.addColorStop(1, `rgba(93,34,93,0)`);
          ctx.fillStyle = grad;
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
      particles = particles.filter((p) => p.life > 0);
      requestAnimationFrame(tick);
    }
    tick();
  }

  // duplicate marquee track content once for a seamless infinite scroll
  const track = document.getElementById("marqueeTrack");
  if (track) {
    const clone = track.innerHTML;
    track.innerHTML = clone + clone;
  }

  const revealEls = document.querySelectorAll(".reveal");
  const meterEls = document.querySelectorAll(".meter-fill");

  // ---- creative gallery lightbox ----
  const lightbox = document.getElementById("lightbox");
  if (lightbox) {
    const lightboxImg = document.getElementById("lightboxImg");
    const closeBtn = document.getElementById("lightboxClose");
    document.querySelectorAll(".glow-frame").forEach((frame) => {
      frame.addEventListener("click", () => {
        lightboxImg.src = frame.dataset.full;
        lightbox.classList.add("open");
      });
    });
    function closeLightbox() {
      lightbox.classList.remove("open");
      lightboxImg.src = "";
    }
    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeLightbox();
    });
  }

  // ---- case filtering (home page) ----
  const grid = document.getElementById("caseGrid");
  if (grid) {
    const cards = Array.from(grid.querySelectorAll(".case-card"));
    const groups = document.querySelectorAll("[data-filter-group]");
    const noResults = document.getElementById("noResults");
    const active = { niche: "all", service: "all" };

    function applyFilter() {
      let visibleCount = 0;
      cards.forEach((card) => {
        const niche = card.dataset.niche || "";
        const service = card.dataset.service || "";
        const nicheOk = active.niche === "all" || niche.includes(active.niche);
        const serviceOk = active.service === "all" || service.includes(active.service);
        const show = nicheOk && serviceOk;
        card.style.display = show ? "" : "none";
        if (show) visibleCount++;
      });
      noResults.classList.toggle("show", visibleCount === 0);
    }

    groups.forEach((group) => {
      const key = group.dataset.filterGroup;
      group.querySelectorAll(".filter-pill").forEach((btn) => {
        btn.addEventListener("click", () => {
          group.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          active[key] = btn.dataset.value;
          applyFilter();
        });
      });
    });
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        if (entry.target.classList.contains("meter-fill")) {
          const target = entry.target.dataset.fill || "0";
          requestAnimationFrame(() => {
            entry.target.style.width = target + "%";
          });
        }
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.2 });

  revealEls.forEach((el) => io.observe(el));
  meterEls.forEach((el) => io.observe(el));
});
