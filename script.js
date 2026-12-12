(() => {
  const root = document.documentElement;
  const body = document.body;
  const envelopeAssembly = document.getElementById("envelope-assembly");
  const envelopeShell = document.getElementById("envelope-shell");
  const sparkleBurst = document.getElementById("sparkle-burst");
  const letterCard = document.getElementById("letter-card");
  const scrollCue = document.getElementById("scroll-cue");
  const roadSection = document.getElementById("road-section");
  const roadPoem = document.getElementById("road-poem");
  const roadDash = document.getElementById("road-center-dash");
  const bottomHeartBtn = document.getElementById("bottom-heart-btn");
  const heartParticles = document.getElementById("heart-particles");
  const replayBtn = document.getElementById("replay-btn");

  let state = "closed"; // "closed" | "opening" | "opened"
  let timers = [];

  function schedule(fn, delay) {
    const id = window.setTimeout(fn, delay);
    timers.push(id);
    return id;
  }

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers = [];
  }

  function createSparkleBurst() {
    sparkleBurst.innerHTML = "";
    const count = 14;
    for (let i = 0; i < count; i += 1) {
      const mote = document.createElement("span");
      mote.className = "sparkle-mote";
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const dist = 36 + Math.random() * 48;
      mote.style.setProperty("--tx", `${Math.cos(angle) * dist}px`);
      mote.style.setProperty("--ty", `${Math.sin(angle) * dist - 14}px`);
      mote.style.animationDelay = `${Math.random() * 0.08}s`;
      sparkleBurst.appendChild(mote);
    }
  }

  function openEnvelope() {
    if (state !== "closed") return;
    state = "opening";
    clearTimers();

    envelopeShell.setAttribute("aria-expanded", "true");
    body.classList.add("is-opening");

    // Step 1: Unseal the golden wax seal & swing the top flap open
    createSparkleBurst();
    envelopeShell.classList.add("seal-released", "is-opening");

    // Step 2: Once flap crosses 90deg, move it behind the letter pocket
    schedule(() => {
      envelopeShell.classList.add("flap-behind");
    }, 280);

    // Step 3: Expand container height smoothly & slide the parchment letter out
    schedule(() => {
      const targetHeight = letterCard.offsetHeight;
      envelopeAssembly.style.height = `${targetHeight}px`;
      letterCard.classList.add("is-emerging");
      letterCard.setAttribute("aria-hidden", "false");
    }, 340);

    // Step 4: Slide the opened envelope gently out of the way and unlock page scroll
    schedule(() => {
      envelopeShell.classList.add("is-descending");

      // Expand webpage so user can scroll down to the winding road
      roadSection.classList.add("is-revealed");
      root.classList.remove("is-locked");
      body.classList.remove("is-locked");
      body.classList.add("is-opened");

      requestAnimationFrame(() => {
        roadSection.classList.add("is-visible");
      });
    }, 680);

    // Step 5: Settle letter cleanly in normal flow & reveal scroll prompt
    schedule(() => {
      envelopeShell.classList.add("is-gone");
      letterCard.classList.add("is-settled");
      envelopeAssembly.style.height = "auto";
      scrollCue.classList.add("is-visible");
      state = "opened";
      updateRoadScrollEffect();
    }, 1420);
  }

  function resetExperience() {
    clearTimers();
    state = "closed";

    window.scrollTo({ top: 0, behavior: "smooth" });

    const finishReset = () => {
      body.classList.remove("is-opening", "is-opened");
      root.classList.add("is-locked");
      body.classList.add("is-locked");

      scrollCue.classList.remove("is-visible");
      roadSection.classList.remove("is-visible", "is-revealed");
      roadPoem.classList.remove("in-view");

      letterCard.classList.remove("is-emerging", "is-settled");
      letterCard.setAttribute("aria-hidden", "true");

      envelopeAssembly.style.height = "";

      envelopeShell.classList.remove(
        "is-gone",
        "is-descending",
        "flap-behind",
        "is-opening",
        "seal-released"
      );
      envelopeShell.setAttribute("aria-expanded", "false");
      sparkleBurst.innerHTML = "";
    };

    if (window.scrollY > 40) {
      schedule(finishReset, 460);
    } else {
      finishReset();
    }
  }

  function spawnHeartBurst() {
    const count = 8;
    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement("span");
      heart.className = "mini-heart";
      heart.textContent = "♥";
      const hx = (Math.random() - 0.5) * 90;
      const hy = -55 - Math.random() * 75;
      const hr = `${(Math.random() - 0.5) * 44}deg`;
      heart.style.setProperty("--hx", `${hx}px`);
      heart.style.setProperty("--hy", `${hy}px`);
      heart.style.setProperty("--hr", hr);
      heart.style.animationDelay = `${i * 0.04}s`;
      heartParticles.appendChild(heart);
      window.setTimeout(() => heart.remove(), 1350);
    }
  }

  function updateRoadScrollEffect() {
    if (state !== "opened" || !roadDash) return;
    const rect = roadSection.getBoundingClientRect();
    const viewH = window.innerHeight || 800;

    // Gentle scroll-linked dash motion along the winding road
    const progress = Math.max(0, Math.min(1, (viewH - rect.top) / (rect.height + viewH)));
    roadDash.style.strokeDashoffset = `${-progress * 140}`;

    // Reveal poem when entering viewport
    const poemRect = roadPoem.getBoundingClientRect();
    if (poemRect.top < viewH * 0.86) {
      roadPoem.classList.add("in-view");
    }
  }

  envelopeShell.addEventListener("click", openEnvelope);
  envelopeShell.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openEnvelope();
    }
  });

  scrollCue.addEventListener("click", (event) => {
    event.preventDefault();
    roadSection.scrollIntoView({ behavior: "smooth" });
  });

  bottomHeartBtn.addEventListener("click", spawnHeartBurst);
  replayBtn.addEventListener("click", resetExperience);

  window.addEventListener("scroll", updateRoadScrollEffect, { passive: true });
})();
