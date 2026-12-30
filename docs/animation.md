---
name: "Medora Pharmacy — Animation System & Reusable Components"
description: "Cuberto-inspired GSAP + Lenis + Motion interactive animation spec with synced smooth scroll, magnetic controls, scroll reveals, marquee, cursor follower, and drop-in React components."
version: "1.0.0"
libraries: ["lenis", "gsap", "@gsap/react", "motion"]
---

# Medora Pharmacy — `ANIMATION.md`

> **For Antigravity / Dev Agent:** Install `lenis`, `gsap`, `@gsap/react`, and `motion`. Use **only** the single shared ticker setup below—never run a second `requestAnimationFrame` loop for Lenis. Animate **only GPU compositor properties** (`transform`, `opacity`, `clip-path`). Style all animation wrappers strictly with **Tailwind CSS + PostCSS utility classes** (zero custom component CSS files; only `src/styles/index.css` + library `lenis/dist/lenis.css` are permitted). Always respect `prefers-reduced-motion`.

> **Reference Note:** `cuberto.com` confirms custom GSAP/React motion design and publishes its open-source `Cuberto/mouse-follower` pattern (skewing cursor, magnetic stickiness, GSAP `quickTo` inertia). `abufazal.com` blocked automated fetching (`extended opt-out`), so its exact internal CSS keyframes could not be inspected live—paste any Chrome DevTools keyframes/easings here later if you want 1:1 overrides.

---

## 1. Install Command

```bash
npm install lenis gsap @gsap/react motion
```

---

## 2. Global Easing & Timing Tokens

Use consistent physics across every page (Public + Admin) so motion feels unified, crisp, and clinical—never bouncy or sluggish.

```js
// src/animations/easings.js
export const EASE = {
  /** Primary Cuberto-style smooth deceleration for reveals & slides */
  expoOut: "expo.out",          // cubic-bezier(0.16, 1, 0.3, 1)
  power3Out: "power3.out",      // crisp hover & card settle
  power2InOut: "power2.inOut",  // clip-path wipes & accordion panels
  magnetic: "elastic.out(1, 0.45)", // subtle snap-back only for magnetic release
};

export const DURATION = {
  fast: 0.25,     // hover, badge flip, button press
  base: 0.55,     // card reveal, drawer, route transition
  hero: 0.85,     // headline mask reveal
  counter: 1.15,  // KPI count-up
};

/** Motion (Framer Motion) shared transition config */
export const MOTION_SPRING = {
  type: "spring",
  stiffness: 320,
  damping: 30,
  mass: 0.8,
};

export const MOTION_EASE = [0.16, 1, 0.3, 1];
```

---

## 3. Single-Clock Smooth Scroll (`Lenis` + `GSAP ScrollTrigger`)

Critical rule: **Do NOT pass both `lerp` and `duration` in Lenis 1.3+**, and drive `lenis.raf(time * 1000)` strictly from `gsap.ticker` with `gsap.ticker.lagSmoothing(0)` to avoid scroll jitter.

```jsx
// src/components/animations/SmoothScrollProvider.jsx
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScrollProvider({ children, enabled = true }) {
  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!enabled || prefersReduced) return;

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: window.innerWidth > 768, // snappy native feel on mobile
      syncTouch: false,
      anchors: true,
      autoRaf: false, // Driven strictly by GSAP ticker below
    });

    lenis.on("scroll", ScrollTrigger.update);

    const update = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    // Expose globally for scroll-to-top buttons & anchor navigation
    window.__lenis = lenis;

    return () => {
      gsap.ticker.remove(update);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      window.__lenis = null;
    };
  }, [enabled]);

  return children;
}
```

**Nested Scroll Rule:** Add `data-lenis-prevent` to any scrollable Admin table wrapper, sidebar, modal, or slide-over drawer so scrolling inside them never scrolls the main window.

---

## 4. Cuberto-Style Interactive Components

### A. Magnetic Button (`gsap.quickTo`)
Pulls primary CTAs slightly toward the cursor on hover with zero tween-stacking overhead.

```jsx
// src/components/animations/MagneticButton.jsx
import { useRef, useEffect } from "react";
import gsap from "gsap";

export default function MagneticButton({
  children,
  strength = 0.28,
  className = "",
  as: Tag = "button",
  ...props
}) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(pointer: coarse)").matches) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * strength);
      yTo((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [strength]);

  return (
    <Tag ref={ref} className={`will-change-transform ${className}`} {...props}>
      {children}
    </Tag>
  );
}
```

### B. Smart Cursor Follower (Public Pages Only)
Inspired by `Cuberto/mouse-follower`: smoothly tracks cursor via `quickTo` and expands into a crisp pill badge (e.g., `"VIEW"`, `"SCAN"`, `"CALL"`) on elements with `data-cursor="VIEW"`. Automatically disabled on touch devices and inside Admin tables.

```jsx
// src/components/animations/CustomCursor.jsx
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function CustomCursor() {
  const dotRef = useRef(null);
  const [label, setLabel] = useState("");
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const dot = dotRef.current;
    if (!dot) return;

    const xTo = gsap.quickTo(dot, "x", { duration: 0.28, ease: "power3.out" });
    const yTo = gsap.quickTo(dot, "y", { duration: 0.28, ease: "power3.out" });

    const onMove = (e) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const target = e.target.closest("[data-cursor]");
      if (target) {
        setLabel(target.getAttribute("data-cursor") || "");
        setActive(true);
      } else {
        setLabel("");
        setActive(false);
      }
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      className="medora-cursor"
      data-active={active}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 9999,
        pointerEvents: "none",
        transform: "translate(-50%, -50%)",
        width: active ? "auto" : "10px",
        height: active ? "32px" : "10px",
        paddingInline: active ? "12px" : "0px",
        borderRadius: "9999px",
        background: active ? "#0B2E26" : "#E04F33",
        color: "#FFFFFF",
        fontFamily: "var(--font-sans)",
        fontSize: "11px",
        fontWeight: 600,
        letterSpacing: "0.06em",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "width 0.22s ease, height 0.22s ease, padding 0.22s ease, background 0.2s ease",
      }}
    >
      {label}
    </div>
  );
}
```

---

## 5. Consistent Scroll-Based Animation Components (`GSAP ScrollTrigger`)

### C. Text Mask Reveal (Hero & Section Headlines)
Clean line-mask slide up — Cuberto's signature editorial headline entrance.

```jsx
// src/components/animations/TextMaskReveal.jsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function TextMaskReveal({ children, delay = 0, immediate = false, className = "" }) {
  const wrapRef = useRef(null);

  useGSAP(
    () => {
      const inner = wrapRef.current.querySelector(".mask-inner");
      const config = {
        yPercent: 0,
        opacity: 1,
        duration: 0.85,
        delay,
        ease: "expo.out",
      };
      if (!immediate) {
        config.scrollTrigger = {
          trigger: wrapRef.current,
          start: "top 88%",
          once: true,
        };
      }
      gsap.fromTo(inner, { yPercent: 105, opacity: 0 }, config);
    },
    { scope: wrapRef }
  );

  return (
    <div ref={wrapRef} className={`overflow-hidden ${className}`}>
      <div className="mask-inner will-change-transform">{children}</div>
    </div>
  );
}
```

### D. Scroll Reveal & Stagger Grid (Cards, Categories, Tables, Milestones)
```jsx
// src/components/animations/ScrollReveal.jsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ScrollReveal({
  children,
  y = 22,
  stagger = 0.07,
  delay = 0,
  selector = null, // e.g., ".reveal-item" to stagger child cards
  className = "",
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const targets = selector ? ref.current.querySelectorAll(selector) : ref.current;
      gsap.fromTo(
        targets,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          delay,
          stagger: selector ? stagger : 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ref.current,
            start: "top 85%",
            once: true,
          },
        }
      );
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
```

### E. Parallax Image Frame (Storefront, About Gallery, Hero Counter Photo)
```jsx
// src/components/animations/ParallaxFrame.jsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function ParallaxFrame({ src, alt, speed = 12, className = "" }) {
  const boxRef = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        boxRef.current.querySelector("img"),
        { yPercent: -speed, scale: 1.12 },
        {
          yPercent: speed,
          scale: 1.12,
          ease: "none",
          scrollTrigger: {
            trigger: boxRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        }
      );
    },
    { scope: boxRef }
  );

  return (
    <div ref={boxRef} className={`overflow-hidden ${className}`}>
      <img src={src} alt={alt} className="w-full h-full object-cover will-change-transform" />
    </div>
  );
}
```

### F. Animated KPI Counter (Compliance Strip & Admin Dashboard)
```jsx
// src/components/animations/AnimatedCounter.jsx
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export default function AnimatedCounter({ value, suffix = "", prefix = "", duration = 1.15, className = "" }) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const obj = { n: 0 };
      gsap.to(obj, {
        n: value,
        duration,
        ease: "expo.out",
        scrollTrigger: { trigger: ref.current, start: "top 90%", once: true },
        onUpdate: () => {
          if (ref.current) {
            ref.current.textContent = `${prefix}${Math.round(obj.n).toLocaleString("en-IN")}${suffix}`;
          }
        },
      });
    },
    { scope: ref, dependencies: [value] }
  );

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {prefix}0{suffix}
    </span>
  );
}
```

### G. Infinite Ticker Marquee (Pause on Hover — Compliance Strip & Brands)
```jsx
// src/components/animations/InfiniteMarquee.jsx
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function InfiniteMarquee({ children, speed = 28, className = "" }) {
  const trackRef = useRef(null);
  const tweenRef = useRef(null);

  useGSAP(
    () => {
      tweenRef.current = gsap.to(trackRef.current, {
        xPercent: -50,
        duration: speed,
        ease: "none",
        repeat: -1,
      });
    },
    { scope: trackRef }
  );

  return (
    <div
      className={`overflow-hidden flex ${className}`}
      onMouseEnter={() => tweenRef.current?.pause()}
      onMouseLeave={() => tweenRef.current?.resume()}
    >
      <div ref={trackRef} className="flex shrink-0 items-center will-change-transform">
        <div className="flex items-center shrink-0">{children}</div>
        <div className="flex items-center shrink-0" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
```

---

## 6. Motion (Framer Motion) Route & UI Transitions

```jsx
// src/components/animations/PageTransition.jsx
import { motion } from "motion/react";
import { MOTION_EASE } from "../../animations/easings";

export default function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.32, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}
```

**Recommended Motion Uses:**
- `layoutId="active-tab-bar"` for crisp sliding underline tabs (`Medicine Details`, `Page Builder`, `Settings`).
- `AnimatePresence` slide-over drawer (`x: "100%" -> 0`, spring `{ stiffness: 320, damping: 32 }`) for Admin Add/Edit Medicine & Price History.
- `whileHover={{ y: -2 }}` + `whileTap={{ scale: 0.985 }}` on Medicine cards & quick shortcut tiles.

---

## 7. Exact Page-by-Page Animation Map

| Area | Components Applied |
| :--- | :--- |
| **Public Shell** | `SmoothScrollProvider` + `CustomCursor` + `PageTransition` |
| **Home (`/`)** | `TextMaskReveal` (hero H1), `MagneticButton` (CTA), `ParallaxFrame` (pharmacy counter), `InfiniteMarquee` (compliance/brands), `AnimatedCounter` (KPI strip), `ScrollReveal` (stagger bento categories + featured stock) |
| **About (`/about`)** | `ParallaxFrame` (gallery), `ScrollReveal` (2011→2026 timeline + standards cards), `AnimatedCounter` (years/SKUs/families) |
| **Medicines & Details** | `ScrollReveal` (catalog grid), `layoutId` underline tabs (Overview/Dosage/Warnings/Substitutes), `MagneticButton` (Reserve CTA) |
| **Licences & Pharmacist** | `ScrollReveal` (document cards + staff grid), hover scale + `data-cursor="VIEW"` on document previews |
| **Contact, Location, Legal, 404** | `ScrollReveal` (cards), smooth FAQ accordions (`Motion`), gentle horizontal tilt on 404 pill graphic |
| **Admin Panel (`/admin/*`)** | **Skip** `CustomCursor` & heavy scroll parallax (keep Admin fast & crisp). Use `PageTransition`, `AnimatedCounter` (KPI cards), `layoutId` tabs, and `AnimatePresence` slide-over drawers with `data-lenis-prevent`. |

---

## 8. Performance & Styling Checklist
- Style all animation wrappers and interactive states strictly with **Tailwind CSS + PostCSS utility classes** (no custom `.css` files, no `backdrop-blur`, no purple/violet/indigo gradients).
- Add `will-change-transform` only to actively animating elements.
- Never run `Lenis` inside `autoRaf: true` when paired with `GSAP ScrollTrigger`.
- Call `ScrollTrigger.refresh()` after CSV imports, filter changes, or image loads that alter page height.
- Disable `CustomCursor` & magnetic hover on coarse pointers (`@media (pointer: coarse)`).
