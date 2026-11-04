(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = typeof window.gsap !== "undefined";

  $("#yr").textContent = new Date().getFullYear();

  /* ---------------- neural canvas ---------------- */
  (function neural() {
    const c = $("#neural");
    if (!c) return;
    const ctx = c.getContext("2d");
    let w, h, dpr, nodes = [];
    const mouse = { x: -9999, y: -9999 };
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth; h = c.clientHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(110, (w * h) / 14000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.6 + 0.4, p: Math.random() * Math.PI * 2,
      }));
    }
    resize();
    window.addEventListener("resize", resize);
    c.parentElement.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    c.parentElement.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
    let visible = true;
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(c);
    const LINK = 130;
    function tick(t) {
      requestAnimationFrame(tick);
      if (!visible) return;
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        if (!reduce) { n.x += n.vx; n.y += n.vy; }
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
        const dx = n.x - mouse.x, dy = n.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 160) { n.x += (dx / d) * 0.8; n.y += (dy / d) * 0.8; }
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            const md = Math.hypot((a.x + b.x) / 2 - mouse.x, (a.y + b.y) / 2 - mouse.y);
            const boost = md < 200 ? (1 - md / 200) * 0.5 : 0;
            ctx.strokeStyle = `rgba(232,217,176,${(1 - d / LINK) * 0.18 + boost})`;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const pulse = 0.5 + Math.sin(t / 700 + a.p) * 0.5;
        ctx.fillStyle = `rgba(244,241,234,${0.25 + pulse * 0.5})`;
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r + pulse * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  })();

  /* ---------------- cursor ---------------- */
  if (fine) {
    const cur = $("#cursor"), dot = $("#cursorDot"), label = $("#cursorLabel");
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener("pointermove", (e) => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; });
    (function loop() {
      cx += (x - cx) * 0.18; cy += (y - cy) * 0.18;
      cur.style.transform = `translate(${cx}px,${cy}px)`;
      requestAnimationFrame(loop);
    })();
    document.addEventListener("pointerover", (e) => {
      const lab = e.target.closest("[data-cursor]");
      const hov = e.target.closest("a, button, input, [data-tilt]");
      if (lab) { label.textContent = lab.dataset.cursor; cur.classList.add("is-label"); cur.classList.remove("is-hover"); }
      else { cur.classList.remove("is-label"); cur.classList.toggle("is-hover", !!hov); }
    });
  }

  /* ---------------- magnetic ---------------- */
  if (fine) $$("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const mx = e.clientX - r.left - r.width / 2, my = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${mx * 0.3}px, ${my * 0.4}px)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .6s cubic-bezier(.16,1,.3,1)";
      el.style.transform = "";
      setTimeout(() => (el.style.transition = ""), 600);
    });
  });

  /* ---------------- tilt ---------------- */
  if (fine) $$("[data-tilt]").forEach((el) => {
    const max = el.classList.contains("card") ? 14 : 6;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
      el.style.transition = "transform .1s";
      el.style.transform = `rotateY(${(px - 0.5) * max}deg) rotateX(${(0.5 - py) * max}deg) translateZ(0)`;
    });
    el.addEventListener("pointerleave", () => {
      el.style.transition = "transform .8s cubic-bezier(.16,1,.3,1)";
      el.style.transform = "";
    });
  });

  /* ---------------- manifesto split ---------------- */
  const mt = $("#manifestoText");
  mt.innerHTML = mt.textContent.trim().split(/\s+/).map((w) => `<span class="w">${w}</span>`).join(" ");

  /* ---------------- ask my ai ---------------- */
  const KB = [
    { k: ["who", "what do you do", "about", "yourself", "intro", "do you do", "role"], a: "I'm Subhrajit — a frontend × gen-ai engineer, currently Software Engineer II at Concentrix in Kolkata. I build LLM systems (RAG, multi-agent, document AI) and the polished React/Next.js interfaces people actually use them through." },
    { k: ["win", "proud", "best", "impact", "achievement", "biggest"], a: "Two favourites: cutting a large-scale RAG pipeline's cost from $2000/day to $40/day at Springworks, and dropping response latency from 60s+ to under 12s at Chat Aid with an agentic retrieval rewrite." },
    { k: ["rag", "retrieval", "vector", "embedding", "rerank", "llamaindex", "langchain"], a: "RAG is home turf. I've built agentic RAG pipelines with LangChain & LlamaIndex, vector DBs, rerankers and query-routing — tuned for accuracy, latency and cost. I've also contributed to LlamaIndex itself." },
    { k: ["agent", "multi", "teams", "mci", "assistant"], a: "At Concentrix I'm the sole developer on the MCI AI initiative — a multi-agent system that lives inside Microsoft Teams, with agents coordinating to answer and act on behalf of users." },
    { k: ["frontend", "react", "next", "ui", "css", "javascript", "design"], a: "Frontend is where I started — React, Next.js, JavaScript, SCSS, Storybook, GraphQL/Apollo. I led the frontend team for Phox Health at Neetables and care a lot about motion, performance and feel (this site is the proof)." },
    { k: ["backend", "python", "node", "aws", "cloud", "mongo"], a: "Backend-wise: Python for AI services, Node.js for APIs, AWS for infra, MongoDB and vector DBs for storage. I've owned the full stack from prompt to pixel." },
    { k: ["icici", "bank", "pdf", "invoice", "onboarding", "document"], a: "For ICICI Bank I spearheaded an AI onboarding automation: it extracts customer data from invoice PDFs and populates the onboarding flow inside the trading-portal UI automatically." },
    { k: ["chatbot", "concentrix", "website"], a: "I designed and built an enterprise LLM chatbot for the Concentrix website — context-aware answers about policies, organizational knowledge and achievements." },
    { k: ["experience", "years", "career", "journey", "companies", "worked"], a: "5+ years: LeadSquared (2021, intern) → Neetables (2022) → Springworks (2022–24) → Chat Aid (2025) → Concentrix (2025–now). Frontend first, then deep into Gen-AI." },
    { k: ["open source", "oss", "github", "contribut", "portkey", "truto"], a: "I've contributed to LlamaIndex, Portkey and Truto. You can find me on GitHub as subhrajit2564." },
    { k: ["lead", "team", "manage", "mentor"], a: "I've led developers and interns at Springworks and a frontend team at Neetables — Agile, stakeholder comms, system design reviews, the works." },
    { k: ["education", "college", "degree", "university", "study"], a: "B.Tech in Computer Science (Hons.) from Lovely Professional University, 2018–2022." },
    { k: ["hire", "open", "work", "available", "job", "freelance", "contact", "email", "reach"], a: "Always open to interesting problems. Drop a line at subhrajit2564@gmail.com — the button at the bottom of this page does exactly that." },
    { k: ["car", "photo", "gti", "virtus"], a: "Ha — yes, that's my ride in the photo. I like machines that are fast and well-engineered, on the road and in production." },
    { k: ["hi", "hello", "hey", "yo"], a: "Hey! Ask me about RAG, agents, frontend, my biggest wins, or how to hire me." },
  ];
  function answer(q) {
    const s = q.toLowerCase();
    let best = null, score = 0;
    for (const item of KB) {
      const sc = item.k.reduce((n, k) => n + (s.includes(k) ? k.length : 0), 0);
      if (sc > score) { score = sc; best = item; }
    }
    return best ? best.a : "Good question — that one's outside my retrieval index. Email subhrajit2564@gmail.com and the real me will answer.";
  }
  const body = $("#termBody"), form = $("#termForm"), input = $("#termInput");
  let busy = false;
  function addMsg(who, html) {
    const d = document.createElement("div");
    d.className = `msg msg--${who}`;
    d.innerHTML = `<b class="mono">${who === "ai" ? "sp.ai" : "you"}</b><p></p>`;
    const p = $("p", d);
    if (html != null) p.textContent = html;
    body.appendChild(d);
    body.scrollTop = body.scrollHeight;
    return p;
  }
  async function ask(q) {
    if (busy || !q.trim()) return;
    busy = true;
    addMsg("user", q);
    const p = addMsg("ai");
    p.innerHTML = '<span class="thinking"><i></i><i></i><i></i></span>';
    await new Promise((r) => setTimeout(r, 500 + Math.random() * 400));
    const tokens = answer(q).split(/(\s+)/);
    p.textContent = "";
    const caret = document.createElement("span"); caret.className = "caret";
    const txt = document.createTextNode("");
    p.append(txt, caret);
    for (const t of tokens) {
      txt.textContent += t;
      body.scrollTop = body.scrollHeight;
      await new Promise((r) => setTimeout(r, reduce ? 0 : 18 + Math.random() * 30));
    }
    caret.remove();
    busy = false;
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; ask(q); });
  $$("#suggest button").forEach((b) => b.addEventListener("click", () => ask(b.textContent)));

  /* ---------------- no-gsap fallback ---------------- */
  const loader = $("#loader");
  if (!hasGsap || reduce) {
    loader.remove();
    $$(".manifesto__text .w").forEach((w) => (w.style.opacity = 1));
    $$("[data-count]").forEach((el) => (el.textContent = el.dataset.count));
    return;
  }

  /* ---------------- GSAP choreography ---------------- */
  gsap.registerPlugin(ScrollTrigger);
  document.body.classList.add("is-loading");

  let lenis;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
    $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id.length > 1 && $(id)) { e.preventDefault(); lenis.scrollTo($(id), { offset: 0, duration: 1.6 }); }
    }));
  }

  // initial states
  gsap.set(".hero__title .word, .contact__title .word", { yPercent: 110 });
  gsap.set(".hero .reveal-up", { y: 30, opacity: 0 });
  gsap.set(".hero__portrait-inner", { clipPath: "inset(100% 0% 0% 0% round 200px 200px 24px 24px)" });
  gsap.set(".hero__badge", { scale: 0, rotate: -40 });
  gsap.set(".nav > *", { y: -40, opacity: 0 });

  // loader
  const pct = $("#loaderPct"), bar = $("#loaderBar");
  const counter = { v: 0 };
  const tl = gsap.timeline();
  tl.to(counter, {
    v: 100, duration: 1.6, ease: "power2.inOut",
    onUpdate: () => { const v = Math.round(counter.v); pct.textContent = String(v).padStart(3, "0"); bar.style.width = v + "%"; },
  })
    .to(".loader__inner", { opacity: 0, y: -20, duration: 0.4 })
    .to(loader, { clipPath: "inset(0 0 100% 0)", duration: 0.9, ease: "expo.inOut" }, "-=0.1")
    .add(() => { loader.remove(); document.body.classList.remove("is-loading"); lenis && lenis.start(); })
    .to(".hero__title .word", { yPercent: 0, duration: 1.3, stagger: 0.09, ease: "expo.out" }, "-=0.5")
    .to(".hero__portrait-inner", { clipPath: "inset(0% 0% 0% 0% round 200px 200px 24px 24px)", duration: 1.4, ease: "expo.inOut" }, "<0.1")
    .from(".hero__portrait-inner img", { scale: 1.4, duration: 1.8, ease: "expo.out" }, "<")
    .to(".hero__badge", { scale: 1, rotate: -8, duration: 0.9, ease: "back.out(2)" }, "-=0.6")
    .to(".hero .reveal-up", { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: "power3.out" }, "-=1")
    .to(".nav > *", { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "expo.out", clearProps: "transform" }, "<");

  // nav hide/show
  let lastY = 0;
  ScrollTrigger.create({
    start: 0, end: "max",
    onUpdate: (self) => {
      const y = self.scroll();
      $("#nav").classList.toggle("is-scrolled", y > 40);
      $("#nav").classList.toggle("is-hidden", y > lastY && y > 300);
      lastY = y;
    },
  });

  // hero parallax
  gsap.to(".hero__title", { yPercent: -18, opacity: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to(".hero__portrait-inner img", { yPercent: -14, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // marquee with scroll velocity
  const track = $("#marquee");
  track.innerHTML += track.innerHTML;
  const loop = gsap.to(track, { xPercent: -50, duration: 30, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (self) => {
      const v = self.getVelocity() / 400;
      gsap.to(loop, { timeScale: gsap.utils.clamp(-6, 6, v === 0 ? 1 : v), duration: 0.2, overwrite: true });
      gsap.to(loop, { timeScale: self.direction === -1 ? -1 : 1, duration: 1.2, delay: 0.25 });
    },
  });

  // manifesto words
  gsap.to(".manifesto__text .w", {
    opacity: 1, stagger: 0.1, ease: "none",
    scrollTrigger: { trigger: ".manifesto__text", start: "top 80%", end: "bottom 45%", scrub: true },
  });

  // stats
  gsap.from(".stat", { y: 80, opacity: 0, rotateX: -15, duration: 1.1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: ".numbers__grid", start: "top 80%" } });
  $$("[data-count]").forEach((el) => {
    const o = { v: 0 };
    gsap.to(o, {
      v: +el.dataset.count, duration: 2, ease: "power3.out",
      onUpdate: () => (el.textContent = Math.round(o.v)),
      scrollTrigger: { trigger: el, start: "top 85%" },
    });
  });

  // horizontal work scroll (desktop)
  const mm = gsap.matchMedia();
  mm.add("(min-width: 761px)", () => {
    const wt = $("#workTrack");
    const dist = () => wt.scrollWidth - innerWidth;
    gsap.to(wt, {
      x: () => -dist(), ease: "none",
      scrollTrigger: { trigger: ".work", pin: ".work__pin", start: "top top", end: () => "+=" + dist(), scrub: 1, invalidateOnRefresh: true },
    });
  });

  // headings
  $$(".h2").forEach((h) => gsap.from(h, { y: 80, opacity: 0, duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 85%" } }));

  // cards deal-in
  gsap.from(".card", {
    y: 160, rotate: (i) => [-14, 6, 16][i], opacity: 0, duration: 1.4, stagger: 0.15, ease: "expo.out",
    scrollTrigger: { trigger: ".stack__grid", start: "top 80%" },
  });
  gsap.from(".oss a", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".oss", start: "top 90%" } });

  // terminal
  gsap.from(".term", { y: 100, rotateX: 20, opacity: 0, duration: 1.4, ease: "expo.out", transformPerspective: 1200, scrollTrigger: { trigger: ".ask", start: "top 70%" } });
  gsap.from(".edu__row", { y: 40, opacity: 0, stagger: 0.1, duration: 1, ease: "expo.out", scrollTrigger: { trigger: ".edu", start: "top 85%" } });

  // contact
  gsap.to(".contact__title .word", { yPercent: 0, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".contact", start: "top 70%" } });
  gsap.from(".big-btn, .contact__links", { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".big-btn", start: "top 95%" } });

  addEventListener("load", () => ScrollTrigger.refresh());
})();
