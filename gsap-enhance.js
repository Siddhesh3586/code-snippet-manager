/* SnippetVault — "IDE Editor Drawer" animation personality (Batch 8).
   Type-in feel: everything steps in like keystrokes / editor redraws —
   cards x-slide with steps() easing, file tabs drop in stagger,
   command-palette bar snaps down. The blinking block caret on the hero
   headline is pure CSS (works even if this file never runs).
   Deliberately NOT terminal flicker (NEXUS / Stock / GlyphCast own that):
   no opacity flicker, no scanline pulse — stepped editor motion only.
   Safe by design:
   - No GSAP (CDN fail / offline)  -> does nothing, site works as before.
   - prefers-reduced-motion        -> does nothing.
   - Never hides content via CSS; initial states are set by GSAP only,
     and a safety timer force-shows anything still hidden.
   - Transform/opacity only. Never touches inputs, modal, toast, code pane
     internals, or dynamically re-rendered lists after first paint. */
(function () {
  "use strict";
  if (typeof window === "undefined") return;
  if (window.__gsapEnhanceDone) return;
  window.__gsapEnhanceDone = true;

  var gsap = window.gsap;
  if (!gsap) return; // CDN failed: leave the page exactly as it was.
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  var hasST = typeof window.ScrollTrigger !== "undefined";
  if (hasST) gsap.registerPlugin(window.ScrollTrigger);

  function visible(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function pick(sel) {
    return Array.prototype.filter.call(document.querySelectorAll(sel), visible);
  }

  function run() {
    var guarded = []; // everything we hide, for the safety net

    /* 1. Title bar drops one step-row, like an editor window opening. */
    var topbar = document.querySelector(".topbar");
    if (topbar && visible(topbar)) {
      gsap.from(topbar, {
        y: -16, autoAlpha: 0, duration: 0.32, ease: "steps(4)",
        clearProps: "transform,opacity,visibility"
      });
    }

    /* 2. Hero types in: active tab drops, headline steps in from the
       gutter side, sub + CTAs follow in keystroke rhythm, stat cells
       land like status readouts. */
    var hero = document.querySelector(".hero");
    if (hero) {
      var tab = hero.querySelector(".eyebrow");
      if (tab && visible(tab)) {
        gsap.from(tab, {
          y: -14, autoAlpha: 0, duration: 0.3, ease: "steps(4)", delay: 0.05,
          clearProps: "transform,opacity,visibility"
        });
      }
      var lines = pick(".hero h1, .hero .hero-sub, .hero .hero-cta");
      if (lines.length) {
        gsap.from(lines, {
          x: -26, autoAlpha: 0, duration: 0.48, stagger: 0.13, ease: "steps(8)",
          delay: 0.12, clearProps: "transform,opacity,visibility"
        });
      }
      var stats = pick(".hero .stat");
      if (stats.length) {
        gsap.from(stats, {
          y: 14, autoAlpha: 0, duration: 0.36, stagger: 0.08, ease: "steps(5)",
          delay: 0.42, clearProps: "transform,opacity,visibility"
        });
      }
    }

    /* 3. Command palette snaps down; language file-tabs drop in stagger.
       (Chips re-render on filter later — those get the CSS card rhythm,
       GSAP only choreographs first paint.) */
    var palette = document.querySelector(".search-box");
    if (palette && visible(palette)) {
      gsap.from(palette, {
        y: -12, autoAlpha: 0, duration: 0.36, ease: "steps(5)", delay: 0.55,
        clearProps: "transform,opacity,visibility"
      });
    }
    var tabs = pick(".toolbar .chip");
    if (tabs.length) {
      gsap.from(tabs, {
        y: -12, autoAlpha: 0, duration: 0.3, stagger: 0.05, ease: "steps(4)",
        delay: 0.68, clearProps: "transform,opacity,visibility"
      });
    }

    /* 4. Snippet file-tab cards step in from the gutter side on scroll;
       the open editor pane steps in from the right; insight panels
       drop like side-panel tabs. */
    if (hasST) {
      var cards = pick(".snippet-list .card");
      if (cards.length) {
        guarded = guarded.concat(cards);
        gsap.set(cards, { x: -28, autoAlpha: 0 });
        window.ScrollTrigger.batch(cards, {
          start: "top 96%",
          once: true,
          onEnter: function (batch) {
            gsap.to(batch, {
              x: 0, autoAlpha: 1, duration: 0.45, stagger: 0.07, ease: "steps(7)",
              overwrite: true, clearProps: "transform,opacity,visibility"
            });
          }
        });
      }

      var pane = document.querySelector(".detail");
      if (pane && visible(pane)) {
        guarded.push(pane);
        gsap.set(pane, { x: 28, autoAlpha: 0 });
        window.ScrollTrigger.create({
          trigger: pane, start: "top 96%", once: true,
          onEnter: function () {
            gsap.to(pane, {
              x: 0, autoAlpha: 1, duration: 0.45, ease: "steps(7)",
              clearProps: "transform,opacity,visibility"
            });
          }
        });
      }

      var panels = pick(".insight-card");
      if (panels.length) {
        guarded = guarded.concat(panels);
        gsap.set(panels, { y: -16, autoAlpha: 0 });
        window.ScrollTrigger.batch(panels, {
          start: "top 94%",
          once: true,
          onEnter: function (batch) {
            gsap.to(batch, {
              y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.09, ease: "steps(5)",
              overwrite: true, clearProps: "transform,opacity,visibility"
            });
          }
        });
      }
    }

    /* Safety net: content must never stay invisible (layout shift,
       filter re-render, missed trigger). */
    if (guarded.length) {
      setTimeout(function () {
        guarded.forEach(function (el) {
          if (el.isConnected && gsap.getProperty(el, "opacity") === 0) {
            gsap.set(el, { clearProps: "transform,opacity,visibility" });
          }
        });
      }, 4000);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
