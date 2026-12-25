/* ==========================================================================
   Zaonex Agritrade — site interactions
   Loaded with `defer` on every page. Each feature only runs if its markup
   exists on the current page.
   ========================================================================== */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------------------------------------------------------------------
     Header: solid background after scrolling, back-to-top button
     --------------------------------------------------------------------- */
  function initHeader() {
    const header = $(".site-header");
    const toTop = $(".to-top");
    if (!header) return;

    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 40);
      if (toTop) toTop.classList.toggle("is-visible", y > 700);
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  function initNav() {
    const toggle = $(".nav-toggle");
    const nav = $("#primary-nav");
    const header = $(".site-header");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      nav.classList.toggle("is-open", open);
      header.classList.toggle("nav-is-open", open);
      document.body.classList.toggle("nav-open", open);
    };

    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 961px)").addEventListener("change", (mq) => {
      if (mq.matches) setOpen(false);
    });
  }

  /* ---------------------------------------------------------------------
     Scroll reveal — elements "sprout" into view
     --------------------------------------------------------------------- */
  function initReveal() {
    const targets = $$("[data-reveal], .section-head, [data-calendar], [data-cta]");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    targets.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------------------
     Animated counters ("50+ crop varieties")
     --------------------------------------------------------------------- */
  function initCounters() {
    const counters = $$("[data-count]");
    if (!counters.length) return;

    const run = (el) => {
      const target = Number(el.dataset.count);
      if (reduceMotion) {
        el.textContent = target;
        return;
      }
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(target * eased);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            run(entry.target);
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------------------
     Hero decor: swaying wheat field + drifting leaves
     --------------------------------------------------------------------- */
  function initHeroDecor() {
    if (reduceMotion) return;
    const rand = (min, max) => Math.random() * (max - min) + min;

    const field = $("[data-field]");
    if (field) {
      const count = Math.round(Math.min(window.innerWidth, 1800) / 26);
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const stalk = document.createElement("span");
        stalk.className = "stalk";
        stalk.style.cssText =
          `--h:${rand(70, 150).toFixed(0)}px;--dur:${rand(3.5, 6.5).toFixed(2)}s;` +
          `--delay:${rand(-6, 0).toFixed(2)}s;--a:${rand(2.5, 6).toFixed(1)}deg;--o:${rand(0.45, 0.9).toFixed(2)}`;
        frag.appendChild(stalk);
      }
      field.appendChild(frag);
    }

    const leaves = $("[data-leaves]");
    if (leaves) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 12; i++) {
        const leaf = document.createElement("span");
        leaf.className = "falling-leaf" + (i % 3 === 0 ? " is-gold" : "");
        leaf.style.cssText =
          `--x:${rand(0, 100).toFixed(1)}%;--s:${rand(12, 26).toFixed(0)}px;--dur:${rand(12, 22).toFixed(1)}s;` +
          `--delay:${rand(-20, 0).toFixed(1)}s;--drift:${rand(-120, 120).toFixed(0)}px;--o:${rand(0.4, 0.8).toFixed(2)}`;
        frag.appendChild(leaf);
      }
      leaves.appendChild(frag);
    }
  }

  /* ---------------------------------------------------------------------
     Featured crop slider
     --------------------------------------------------------------------- */
  function initSlider() {
    const slider = $("[data-slider]");
    if (!slider) return;
    const slides = $$(".slide", slider);
    const dotsWrap = $("[data-dots]", slider);
    const interval = 6000;
    let index = 0;
    let timer = null;

    slider.style.setProperty("--slide-ms", interval + "ms");

    const dots = slides.map((_, i) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "slider-dot";
      dot.setAttribute("aria-label", `Show crop ${i + 1} of ${slides.length}`);
      dot.addEventListener("click", () => go(i, true));
      dotsWrap.appendChild(dot);
      return dot;
    });

    function render() {
      slides.forEach((s, i) => {
        const active = i === index;
        s.classList.toggle("is-active", active);
        s.setAttribute("aria-hidden", String(!active));
        $$("a, button", s).forEach((el) => (active ? el.removeAttribute("tabindex") : el.setAttribute("tabindex", "-1")));
      });
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === index);
        d.classList.toggle("is-done", i < index);
        d.setAttribute("aria-current", i === index ? "true" : "false");
        // restart the CSS progress animation
        if (i === index) {
          d.classList.remove("is-active");
          void d.offsetWidth;
          d.classList.add("is-active");
        }
      });
    }

    function go(i, user = false) {
      index = (i + slides.length) % slides.length;
      render();
      if (user) restart();
    }

    function start() {
      if (reduceMotion) return;
      stop();
      timer = setInterval(() => go(index + 1), interval);
      slider.classList.remove("is-paused");
    }
    function stop() {
      clearInterval(timer);
      timer = null;
    }
    function pause() {
      stop();
      slider.classList.add("is-paused");
    }
    function restart() {
      start();
    }

    $("[data-prev]", slider).addEventListener("click", () => go(index - 1, true));
    $("[data-next]", slider).addEventListener("click", () => go(index + 1, true));
    slider.addEventListener("mouseenter", pause);
    slider.addEventListener("mouseleave", start);
    slider.addEventListener("focusin", pause);
    slider.addEventListener("focusout", (e) => {
      if (!slider.contains(e.relatedTarget)) start();
    });
    slider.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") go(index - 1, true);
      if (e.key === "ArrowRight") go(index + 1, true);
    });

    // touch swipe
    let startX = null;
    slider.addEventListener("touchstart", (e) => (startX = e.touches[0].clientX), { passive: true });
    slider.addEventListener(
      "touchend",
      (e) => {
        if (startX === null) return;
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1), true);
        startX = null;
      },
      { passive: true }
    );

    // only autoplay while visible
    new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), { threshold: 0.3 }).observe(slider);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));

    render();
  }

  /* ---------------------------------------------------------------------
     Farm-to-port journey: truck drives along the track, becomes a ship
     --------------------------------------------------------------------- */
  function initJourney() {
    const journey = $("[data-journey]");
    if (!journey) return;
    const steps = $$(".journey-step", journey);
    const fill = $(".journey-fill", journey);
    const track = $(".journey-track", journey);
    let ticking = false;

    const update = () => {
      ticking = false;
      const rect = journey.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 when the section enters the lower third, 1 when it reaches the upper third
      const raw = (vh * 0.85 - rect.top) / (rect.height + vh * 0.35);
      const p = reduceMotion ? 1 : Math.max(0, Math.min(1, raw));
      track.style.setProperty("--progress", p.toFixed(3));
      fill.style.setProperty("--progress", p.toFixed(3));
      journey.classList.toggle("is-at-sea", p > 0.8);
      steps.forEach((s, i) => s.classList.toggle("is-reached", p >= i / (steps.length - 1) - 0.02));
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", update);
    update();
  }

  /* ---------------------------------------------------------------------
     Product filters (supports products.html#oilseeds deep links)
     --------------------------------------------------------------------- */
  function initFilters() {
    const bar = $("[data-filters]");
    const grid = $("[data-products]");
    if (!bar || !grid) return;
    const buttons = $$("[data-filter]", bar);
    const cards = $$(".product-card", grid);
    const status = $("[data-filter-status]");

    // show counts per category
    buttons.forEach((btn) => {
      const f = btn.dataset.filter;
      const n = f === "all" ? cards.length : cards.filter((c) => c.dataset.category.split(" ").includes(f)).length;
      const count = document.createElement("span");
      count.className = "count";
      count.textContent = n;
      btn.appendChild(count);
    });

    const apply = (filter, scroll = false) => {
      if (!buttons.some((b) => b.dataset.filter === filter)) filter = "all";
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
      let shown = 0;
      cards.forEach((card) => {
        const match = filter === "all" || card.dataset.category.split(" ").includes(filter);
        card.classList.toggle("is-hidden", !match);
        card.classList.remove("is-entering");
        if (match) {
          shown++;
          card.classList.add("is-visible");
          if (!reduceMotion) {
            void card.offsetWidth;
            card.style.animationDelay = `${(shown - 1) * 60}ms`;
            card.classList.add("is-entering");
          }
        }
      });
      if (status) status.textContent = `${shown} products shown`;
      if (scroll) bar.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    };

    buttons.forEach((btn) =>
      btn.addEventListener("click", () => {
        const f = btn.dataset.filter;
        history.replaceState(null, "", f === "all" ? location.pathname : `#${f}`);
        apply(f);
      })
    );

    const fromHash = () => {
      const hash = location.hash.slice(1);
      if (hash && hash !== "calendar") apply(hash, true);
    };
    window.addEventListener("hashchange", fromHash);
    fromHash();
  }

  /* ---------------------------------------------------------------------
     Gallery lightbox (native <dialog>)
     --------------------------------------------------------------------- */
  function initLightbox() {
    const gallery = $("[data-gallery]");
    const dialog = $("[data-lightbox]");
    if (!gallery || !dialog || typeof dialog.showModal !== "function") return;

    const items = $$(".gallery-btn", gallery);
    const img = $("[data-lightbox-img]", dialog);
    const title = $("[data-lightbox-title]", dialog);
    const sub = $("[data-lightbox-sub]", dialog);
    const count = $("[data-lightbox-count]", dialog);
    let current = 0;
    let opener = null;

    const show = (i) => {
      current = (i + items.length) % items.length;
      const btn = items[current];
      const thumb = $("img", btn);
      img.src = btn.dataset.full;
      img.alt = thumb.alt;
      title.textContent = $(".gallery-caption strong", btn).textContent;
      sub.textContent = $(".gallery-caption span", btn).textContent;
      count.textContent = `${current + 1} / ${items.length}`;
    };

    items.forEach((btn, i) =>
      btn.addEventListener("click", () => {
        opener = btn;
        show(i);
        dialog.showModal();
      })
    );
    $("[data-lightbox-close]", dialog).addEventListener("click", () => dialog.close());
    $("[data-lightbox-prev]", dialog).addEventListener("click", () => show(current - 1));
    $("[data-lightbox-next]", dialog).addEventListener("click", () => show(current + 1));
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) dialog.close();
    });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    dialog.addEventListener("close", () => opener && opener.focus());
  }

  /* ---------------------------------------------------------------------
     Small helpers
     --------------------------------------------------------------------- */
  function initYear() {
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
  }

  initHeader();
  initNav();
  initReveal();
  initCounters();
  initHeroDecor();
  initSlider();
  initJourney();
  initFilters();
  initLightbox();
  initYear();
})();
