/* ---------- 0. Preloader & Hero Entrance Gate ---------- */
const preloaderEl = document.getElementById("preloader");
const preloaderBarEl = document.getElementById("preloaderBar");
let isPreloaderActive = Boolean(preloaderEl);
let startHeroTypingCallback = null;
let initWorkLogosCallback = null;

if (preloaderEl) {
  preloaderEl.classList.add("is-js-active");
  document.body.classList.add("is-preloading");

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const MIN_PRELOADER_MS = prefersReducedMotion ? 1000 : 2500;
  const EXIT_DURATION_MS = prefersReducedMotion ? 20 : 600;
  const MAX_WAIT_MS = 6500;
  const startTime = performance.now();

  let isWindowLoaded = document.readyState === "complete";
  let currentScale = 0;
  let hasExited = false;

  if (!isWindowLoaded) {
    window.addEventListener("load", () => {
      isWindowLoaded = true;
    }, { once: true });
  }

  // Safety timeout so an external resource cannot stall the preloader indefinitely
  setTimeout(() => {
    isWindowLoaded = true;
  }, MAX_WAIT_MS);

  function finishPreloader() {
    if (hasExited) return;
    hasExited = true;
    isPreloaderActive = false;

    if (preloaderBarEl) {
      preloaderBarEl.style.transform = "scaleX(1)";
    }

    setTimeout(() => {
      preloaderEl.classList.add("is-leaving");

      // Reveal hero animations right as overlay clears so user sees them play
      const heroRevealDelay = prefersReducedMotion ? 0 : 220;
      setTimeout(() => {
        document.body.classList.remove("is-preloading");
        if (typeof positionNavPill === "function" && typeof activeNavLink !== "undefined") {
          positionNavPill(activeNavLink);
        }
        if (typeof startHeroTypingCallback === "function") {
          startHeroTypingCallback();
        }
        if (typeof initWorkLogosCallback === "function") {
          initWorkLogosCallback();
        }
      }, heroRevealDelay);

      const removeOverlay = () => {
        if (preloaderEl.parentNode) {
          preloaderEl.remove();
        }
      };
      preloaderEl.addEventListener("transitionend", removeOverlay, { once: true });
      setTimeout(removeOverlay, EXIT_DURATION_MS + 100);
    }, 120);
  }

  function stepPreloaderProgress(now) {
    const elapsed = now - startTime;
    const minProgress = Math.min(1, elapsed / MIN_PRELOADER_MS);
    const readyToFinish = isWindowLoaded && elapsed >= MIN_PRELOADER_MS;

    const targetScale = readyToFinish ? 1 : Math.min(0.92, minProgress * 0.92);
    currentScale += (targetScale - currentScale) * (readyToFinish ? 0.28 : 0.12);

    if (readyToFinish && currentScale > 0.985) {
      currentScale = 1;
    }

    if (preloaderBarEl) {
      preloaderBarEl.style.transform = `scaleX(${currentScale.toFixed(4)})`;
    }

    if (readyToFinish && currentScale >= 1) {
      finishPreloader();
    } else {
      requestAnimationFrame(stepPreloaderProgress);
    }
  }

  requestAnimationFrame(stepPreloaderProgress);
}

const projects = [
  {
    title: "7erfa Website",
    description: "Arabic platform connecting craftspeople with learners, with a responsive RTL interface.",
    image: "7erfa'sphoto.jpeg",
    link: "https://7erfa.vercel.app/",
    github: "https://github.com/AfnanMohamed20/7erfa.git"
  },
  {
    title: "Walmart Retail Dashboard",
    description: "Interactive analytics dashboard for sales, categories, and promotions.",
    image: "retail.jpeg",
    link: "https://github.com/AfnanMohamed20/pipline",
    github: "https://github.com/AfnanMohamed20/pipline"
  },
  {
    title: "Microgravity Combustion Dashboard",
    description: "AI-powered dashboard for NASA combustion research, built with Next.js, TypeScript, and Tailwind CSS.",
    image: "NasaD.jpeg",
    link: "https://github.com/menna-walid24/flame-in-freefall",
    github: "https://github.com/menna-walid24/flame-in-freefall"
  },
  {
    title: "My Portfolio",
    description: "Responsive portfolio with an interactive project carousel, built from scratch.",
    image: "myportfolio.jpeg",
    link: "https://my-portfolio-one-sandy-79.vercel.app",
    github: "https://github.com/AfnanMohamed20/My-portfolio.git"
  }
];

/* ---------- 1. Dark Mode Toggle Squash ---------- */
const darkToggleBtn = document.getElementById("sunmoon");
const sunIcon = document.getElementById("sunicon");
const THEME_STORAGE_KEY = "portfolio-theme";

function applyTheme(isDark, animateSquash = false) {
  document.body.classList.toggle("dark", isDark);
  darkToggleBtn.setAttribute("aria-pressed", String(isDark));

  if (isDark) {
    sunIcon.classList.replace("fa-sun", "fa-moon");
  } else {
    sunIcon.classList.replace("fa-moon", "fa-sun");
  }

  if (animateSquash) {
    darkToggleBtn.classList.remove("is-squashing", "is-squashing-reverse");
    void darkToggleBtn.offsetWidth; // restart keyframe animation cleanly
    const animClass = isDark ? "is-squashing" : "is-squashing-reverse";
    darkToggleBtn.classList.add(animClass);

    const clearSquash = () => darkToggleBtn.classList.remove(animClass);
    darkToggleBtn.addEventListener("animationend", clearSquash, { once: true });
    setTimeout(clearSquash, 520);
  }
}

try {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark") {
    applyTheme(true, false);
  }
} catch {
  // Ignore storage restrictions
}

darkToggleBtn.addEventListener("click", () => {
  const nextIsDark = !document.body.classList.contains("dark");
  applyTheme(nextIsDark, true);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? "dark" : "light");
  } catch {
    // Ignore storage restrictions
  }
});

/* ---------- 2. Tap Pill Glide on Navbar & Mobile Menu ---------- */
const hamburger = document.getElementById("hamburger");
const navbar = document.getElementById("navbar");
const navList = document.getElementById("navList");
const navPill = document.getElementById("navPill");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));

let activeNavLink = navLinks.find(link => link.classList.contains("is-active")) || navLinks[0];
let scrollLockUntil = 0;

function positionNavPill(targetLink, { tap = false } = {}) {
  if (!targetLink || !navList || !navPill) return;
  if (navList.offsetParent === null) return; // hidden inside closed mobile menu

  const listRect = navList.getBoundingClientRect();
  const linkRect = targetLink.getBoundingClientRect();
  if (linkRect.width === 0 || linkRect.height === 0) return;

  const x = linkRect.left - listRect.left;
  const y = linkRect.top - listRect.top;

  navPill.style.width = `${linkRect.width}px`;
  navPill.style.height = `${linkRect.height}px`;
  navPill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  navPill.classList.add("is-ready");

  if (tap) {
    navPill.classList.add("is-tapping");
    setTimeout(() => navPill.classList.remove("is-tapping"), 180);
  }
}

function setActiveNavLink(targetLink, options = {}) {
  if (!targetLink || targetLink === activeNavLink && options.fromScroll) return;
  navLinks.forEach(link => link.classList.toggle("is-active", link === targetLink));
  activeNavLink = targetLink;
  positionNavPill(targetLink, options);
}

navLinks.forEach(link => {
  link.addEventListener("click", () => {
    scrollLockUntil = Date.now() + 700;
    setActiveNavLink(link, { tap: true });

    if (navbar.classList.contains("open")) {
      setTimeout(() => {
        navbar.classList.remove("open");
        hamburger.setAttribute("aria-expanded", "false");
      }, 150);
    }
  });
});

hamburger.addEventListener("click", () => {
  const isOpen = navbar.classList.toggle("open");
  hamburger.setAttribute("aria-expanded", String(isOpen));
  if (isOpen) {
    requestAnimationFrame(() => positionNavPill(activeNavLink));
  }
});

// Scrollspy so pill follows visible section smoothly
const observedSections = navLinks
  .map(link => {
    const id = link.getAttribute("href");
    if (!id || !id.startsWith("#")) return null;
    const section = document.querySelector(id);
    return section ? { link, section } : null;
  })
  .filter(Boolean);

function syncNavOnScroll() {
  if (Date.now() < scrollLockUntil) return;
  const scrollPos = window.scrollY + 180;
  let current = observedSections[0];

  for (const entry of observedSections) {
    if (entry.section.offsetTop <= scrollPos) {
      current = entry;
    }
  }

  if (current) {
    setActiveNavLink(current.link, { fromScroll: true });
  }
}

window.addEventListener("scroll", syncNavOnScroll, { passive: true });
window.addEventListener("resize", () => positionNavPill(activeNavLink));
window.addEventListener("load", () => positionNavPill(activeNavLink));
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => positionNavPill(activeNavLink));
}
requestAnimationFrame(() => positionNavPill(activeNavLink));

/* ---------- 3. Let's Talk Smooth Scroll ---------- */
const letsTalkBtn = document.getElementById("letsTalkBtn");
const contactFooter = document.getElementById("contact");
const footerLinks = document.getElementById("footerLinks");

if (letsTalkBtn && contactFooter) {
  letsTalkBtn.addEventListener("click", () => {
    if (navbar.classList.contains("open")) {
      navbar.classList.remove("open");
      hamburger.setAttribute("aria-expanded", "false");
    }
    contactFooter.scrollIntoView({ behavior: "smooth", block: "end" });
    if (footerLinks) {
      footerLinks.classList.remove("is-highlighted");
      void footerLinks.offsetWidth;
      footerLinks.classList.add("is-highlighted");
      setTimeout(() => footerLinks.classList.remove("is-highlighted"), 1700);
    }
  });
}

/* ---------- 4. Skeleton Handoff (Hero Photo + Projects) ---------- */
const heroPhotoFrame = document.getElementById("heroPhotoFrame");
const heroPhoto = document.getElementById("heroPhoto");

function revealHeroPhoto() {
  if (!heroPhotoFrame) return;
  setTimeout(() => {
    heroPhotoFrame.classList.remove("is-loading");
    heroPhotoFrame.classList.add("is-loaded");
  }, 220);
}

if (heroPhoto) {
  if (heroPhoto.complete && heroPhoto.naturalWidth > 0) {
    revealHeroPhoto();
  } else {
    heroPhoto.addEventListener("load", revealHeroPhoto, { once: true });
    heroPhoto.addEventListener("error", revealHeroPhoto, { once: true });
    setTimeout(revealHeroPhoto, 1200);
  }
}

const projectCarousel = document.getElementById("projectCarousel");
const cardsContainer = document.getElementById("projectCards");
const carouselDots = document.getElementById("carouselDots");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

function renderSkeletonCards() {
  cardsContainer.setAttribute("aria-busy", "true");
  cardsContainer.innerHTML = "";
  const skeletonOffsets = ["-1", "0", "1"];
  skeletonOffsets.forEach(offset => {
    const skel = document.createElement("div");
    skel.className = "skeleton-card";
    skel.dataset.offset = offset;
    skel.setAttribute("aria-hidden", "true");
    skel.innerHTML = `
      <div class="skeleton-block skeleton-img"></div>
      <div class="skeleton-body">
        <div class="skeleton-block skeleton-title"></div>
        <div class="skeleton-block skeleton-line"></div>
        <div class="skeleton-block skeleton-line short"></div>
        <div class="skeleton-actions">
          <div class="skeleton-block skeleton-pill"></div>
          <div class="skeleton-block skeleton-circle"></div>
        </div>
      </div>
    `;
    cardsContainer.appendChild(skel);
  });
}

function preloadImages(srcList, timeoutMs = 1100) {
  const imagePromises = srcList.map(src => new Promise(resolve => {
    const img = new Image();
    img.onload = resolve;
    img.onerror = resolve;
    img.src = src;
    if (img.complete) resolve();
  }));
  const timer = new Promise(resolve => setTimeout(resolve, timeoutMs));
  return Promise.race([Promise.all(imagePromises), timer]);
}

function renderRealProjectCards() {
  cardsContainer.innerHTML = "";
  const cardEls = [];

  projects.forEach((project, idx) => {
    const card = document.createElement("div");
    card.className = "card is-entering";
    card.setAttribute("role", "group");
    card.setAttribute("aria-roledescription", "slide");
    card.setAttribute("aria-label", `${idx + 1} of ${projects.length}: ${project.title}`);
    card.dataset.index = String(idx);
    card.innerHTML = `
      <div class="card-media">
        <img src="${project.image}" alt="${project.title}">
      </div>
      <h4>${project.title}</h4>
      <p>${project.description}</p>
      <div class="card-actions">
        <a href="${project.link}" target="_blank" rel="noopener">View Project</a>
        ${project.github ? `
          <a href="${project.github}" target="_blank" rel="noopener" class="github-icon" aria-label="GitHub repository">
            <i class="fa-brands fa-github" aria-hidden="true"></i>
          </a>` : ""}
      </div>
    `;
    cardsContainer.appendChild(card);
    cardEls.push(card);
  });

  cardsContainer.setAttribute("aria-busy", "false");
  initDepthCarousel(cardEls);
}

function initDepthCarousel(cardEls) {
  const total = cardEls.length;
  if (!total || !projectCarousel) return;

  let activeIndex = 0;
  let autoplayTimer = null;
  let hasUserInteracted = false;
  let isPaused = false;
  let suppressClickUntil = 0;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Render pagination dots
  const dotEls = [];
  if (carouselDots) {
    carouselDots.setAttribute("role", "tablist");
    carouselDots.innerHTML = "";
    projects.forEach((project, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel-dot";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Show project ${idx + 1}: ${project.title}`);
      dot.addEventListener("click", () => goToSlide(idx, { userInitiated: true }));
      carouselDots.appendChild(dot);
      dotEls.push(dot);
    });
  }

  function getOffsetKey(idx) {
    let diff = (idx - activeIndex + total) % total;
    if (diff > total / 2) diff -= total;
    if (total === 4 && diff === 2) return "back";
    if (diff >= -2 && diff <= 2) return String(diff);
    return "hidden";
  }

  function updateCarousel() {
    cardEls.forEach((card, idx) => {
      const offsetKey = getOffsetKey(idx);
      const isActive = offsetKey === "0";
      card.dataset.offset = offsetKey;
      card.setAttribute("aria-hidden", String(!isActive));

      // Only the active card's links/buttons may be focused or clicked
      const links = card.querySelectorAll("a, button");
      links.forEach(el => {
        el.tabIndex = isActive ? 0 : -1;
      });
    });

    dotEls.forEach((dot, idx) => {
      const isActive = idx === activeIndex;
      dot.classList.toggle("is-active", isActive);
      dot.setAttribute("aria-selected", String(isActive));
    });
  }

  function stopAutoplay() {
    if (autoplayTimer !== null) {
      clearInterval(autoplayTimer);
      autoplayTimer = null;
    }
  }

  function startAutoplay() {
    stopAutoplay();
    if (hasUserInteracted || isPaused || reducedMotionQuery.matches || total <= 1) return;
    autoplayTimer = setInterval(() => {
      activeIndex = (activeIndex + 1) % total;
      updateCarousel();
    }, 5000);
  }

  function goToSlide(nextIndex, { userInitiated = false } = {}) {
    if (userInitiated) {
      hasUserInteracted = true;
      stopAutoplay();
    }
    activeIndex = ((nextIndex % total) + total) % total;
    updateCarousel();
  }

  // Click a side card to bring it to center
  cardEls.forEach((card, idx) => {
    card.addEventListener("click", e => {
      if (Date.now() < suppressClickUntil) {
        e.preventDefault();
        return;
      }
      if (idx !== activeIndex) {
        e.preventDefault();
        goToSlide(idx, { userInitiated: true });
      }
    });
  });

  if (prevBtn) {
    prevBtn.disabled = false;
    prevBtn.addEventListener("click", () => goToSlide(activeIndex - 1, { userInitiated: true }));
  }

  if (nextBtn) {
    nextBtn.disabled = false;
    nextBtn.addEventListener("click", () => goToSlide(activeIndex + 1, { userInitiated: true }));
  }

  // Keyboard arrow navigation
  projectCarousel.addEventListener("keydown", e => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(activeIndex - 1, { userInitiated: true });
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(activeIndex + 1, { userInitiated: true });
    }
  });

  // Swipe / pointer drag support
  let pointerStartX = 0;
  let pointerStartY = 0;
  let isPointerDown = false;

  cardsContainer.addEventListener("pointerdown", e => {
    isPointerDown = true;
    pointerStartX = e.clientX;
    pointerStartY = e.clientY;
    isPaused = true;
    stopAutoplay();
  });

  cardsContainer.addEventListener("pointerup", e => {
    if (!isPointerDown) return;
    isPointerDown = false;
    isPaused = false;

    const dx = e.clientX - pointerStartX;
    const dy = e.clientY - pointerStartY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      suppressClickUntil = Date.now() + 80;
      goToSlide(dx < 0 ? activeIndex + 1 : activeIndex - 1, { userInitiated: true });
    } else {
      startAutoplay();
    }
  });

  cardsContainer.addEventListener("pointercancel", () => {
    isPointerDown = false;
    isPaused = false;
    startAutoplay();
  });

  // Pause autoplay on hover/focus
  projectCarousel.addEventListener("mouseenter", () => {
    isPaused = true;
    stopAutoplay();
  });
  projectCarousel.addEventListener("mouseleave", () => {
    isPaused = false;
    startAutoplay();
  });
  projectCarousel.addEventListener("focusin", () => {
    isPaused = true;
    stopAutoplay();
  });
  projectCarousel.addEventListener("focusout", () => {
    if (!projectCarousel.contains(document.activeElement)) {
      isPaused = false;
      startAutoplay();
    }
  });

  updateCarousel();
  startAutoplay();
}

function startProjectsSkeletonHandoff() {
  renderSkeletonCards();
  const minShimmerDelay = new Promise(resolve => setTimeout(resolve, 480));
  const imagesReady = preloadImages(projects.map(p => p.image));

  Promise.all([minShimmerDelay, imagesReady]).then(() => {
    const skeletons = cardsContainer.querySelectorAll(".skeleton-card");
    skeletons.forEach(s => s.classList.add("is-fading"));
    setTimeout(renderRealProjectCards, 240);
  });
}

startProjectsSkeletonHandoff();

/* ---------- 5. Button to Progress on CV Download ---------- */
const cvBtn = document.getElementById("cvBtn");

if (cvBtn) {
  const cvFill = cvBtn.querySelector(".cv-btn-fill");
  const cvIcon = cvBtn.querySelector(".cv-icon");
  const cvLabel = cvBtn.querySelector(".cv-label");
  let isCvDownloading = false;

  function setCvProgress(percent) {
    const clamped = Math.max(0, Math.min(100, Math.round(percent)));
    cvFill.style.width = `${clamped}%`;
    cvLabel.textContent = `Downloading ${clamped}%`;
  }

  function triggerFileDownload(url, filename) {
    const tempLink = document.createElement("a");
    tempLink.href = url;
    tempLink.download = filename;
    tempLink.style.display = "none";
    document.body.appendChild(tempLink);
    tempLink.click();
    tempLink.remove();
  }

  function animateSmoothProgress(durationMs, onTick) {
    return new Promise(resolve => {
      const start = performance.now();
      function frame(now) {
        const t = Math.min(1, (now - start) / durationMs);
        // Ease-out cubic curve for natural progress feel
        const eased = 1 - Math.pow(1 - t, 3);
        onTick(eased * 100);
        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve();
        }
      }
      requestAnimationFrame(frame);
    });
  }

  async function downloadWithProgress(href, filename) {
    let downloadedBlobUrl = null;
    let realBytesRatio = 0;
    let fetchFinished = false;

    const fetchTask = (async () => {
      try {
        const response = await fetch(href);
        if (!response.ok) throw new Error("Fetch failed");
        const contentLength = Number(response.headers.get("content-length")) || 0;

        if (response.body && contentLength > 0) {
          const reader = response.body.getReader();
          const chunks = [];
          let received = 0;
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            chunks.push(value);
            received += value.length;
            realBytesRatio = Math.min(1, received / contentLength);
          }
          const blob = new Blob(chunks, { type: "application/pdf" });
          downloadedBlobUrl = URL.createObjectURL(blob);
        } else {
          const blob = await response.blob();
          realBytesRatio = 1;
          downloadedBlobUrl = URL.createObjectURL(blob);
        }
      } catch {
        // Fallback smoothly when served over file:// or offline restrictions
        realBytesRatio = 1;
      } finally {
        fetchFinished = true;
      }
    })();

    // Ensure a smooth visual progress transition (~950ms) synced with fetch
    await animateSmoothProgress(950, visualPct => {
      const capped = fetchFinished ? visualPct : Math.min(visualPct, Math.max(visualPct * 0.85, realBytesRatio * 100));
      setCvProgress(capped);
    });
    await fetchTask;
    setCvProgress(100);

    if (downloadedBlobUrl) {
      triggerFileDownload(downloadedBlobUrl, filename);
      setTimeout(() => URL.revokeObjectURL(downloadedBlobUrl), 4000);
    } else {
      triggerFileDownload(href, filename);
    }
  }

  cvBtn.addEventListener("click", async e => {
    e.preventDefault();
    if (isCvDownloading) return;
    isCvDownloading = true;

    const href = cvBtn.getAttribute("href");
    const filename = cvBtn.getAttribute("download") || "Afnan-Mohamed-CV.pdf";

    cvBtn.classList.remove("is-done");
    cvBtn.classList.add("is-loading");
    cvIcon.className = "fa-solid fa-spinner fa-spin cv-icon";
    setCvProgress(0);

    await downloadWithProgress(href, filename);

    // Morph to completed state
    cvBtn.classList.remove("is-loading");
    cvBtn.classList.add("is-done");
    cvIcon.className = "fa-solid fa-check cv-icon";
    cvLabel.textContent = "Downloaded!";

    setTimeout(() => {
      cvBtn.classList.remove("is-done");
      cvFill.style.width = "0%";
      cvIcon.className = "fa-solid fa-arrow-down cv-icon";
      cvLabel.textContent = "Download CV";
      isCvDownloading = false;
    }, 2000);
  });
}

/* ---------- 6. Hero Job Title Typing Effect ---------- */
const heroJobText = document.getElementById("heroJobText");

if (heroJobText) {
  const STATIC_JOB_TITLE = "Data Engineer & Frontend Developer";
  const TYPING_TITLES = ["Data Engineer", "Frontend Developer"];
  const TYPE_SPEED_MS = 80;
  const DELETE_SPEED_MS = 45;
  const WORD_PAUSE_MS = 1500;
  const BETWEEN_WORDS_MS = 350;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let typingTimerId = null;
  let titleIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  function stopTypingEffect() {
    if (typingTimerId !== null) {
      clearTimeout(typingTimerId);
      typingTimerId = null;
    }
    heroJobText.textContent = STATIC_JOB_TITLE;
  }

  function tickTypingEffect() {
    if (reducedMotionQuery.matches) {
      stopTypingEffect();
      return;
    }

    const currentTitle = TYPING_TITLES[titleIndex];

    if (!isDeleting) {
      charIndex += 1;
      heroJobText.textContent = currentTitle.slice(0, charIndex);

      if (charIndex === currentTitle.length) {
        isDeleting = true;
        typingTimerId = setTimeout(tickTypingEffect, WORD_PAUSE_MS);
        return;
      }
      typingTimerId = setTimeout(tickTypingEffect, TYPE_SPEED_MS);
    } else {
      charIndex -= 1;
      heroJobText.textContent = currentTitle.slice(0, charIndex);

      if (charIndex === 0) {
        isDeleting = false;
        titleIndex = (titleIndex + 1) % TYPING_TITLES.length;
        typingTimerId = setTimeout(tickTypingEffect, BETWEEN_WORDS_MS);
        return;
      }
      typingTimerId = setTimeout(tickTypingEffect, DELETE_SPEED_MS);
    }
  }

  function startTypingEffect() {
    if (reducedMotionQuery.matches) {
      stopTypingEffect();
      return;
    }
    if (typingTimerId !== null) {
      clearTimeout(typingTimerId);
    }
    titleIndex = 0;
    charIndex = 0;
    isDeleting = false;
    heroJobText.textContent = "";
    typingTimerId = setTimeout(tickTypingEffect, TYPE_SPEED_MS);
  }

  startHeroTypingCallback = startTypingEffect;

  if (isPreloaderActive) {
    heroJobText.textContent = reducedMotionQuery.matches ? STATIC_JOB_TITLE : "";
  } else {
    startTypingEffect();
  }

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", event => {
      if (event.matches) {
        stopTypingEffect();
      } else if (!isPreloaderActive) {
        startTypingEffect();
      }
    });
  }
}

/* ---------- 7. Footer WhatsApp Link Config (Edit number & message here) ---------- */
const WHATSAPP_NUMBER = "201550771655";
const WHATSAPP_MESSAGE = "Hello Afnan, I visited your portfolio and I'd like to get in touch with you.";
const whatsappLink = document.getElementById("whatsappLink");

if (whatsappLink) {
  whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;
}

/* ---------- 8. Work Experience Logo 3D Coin-Spin (GCI & DEPE only) ---------- */
const workLogoBoxes = Array.from(
  document.querySelectorAll(".experience1 .exp-logo-box, .experience2 .exp-logo-box")
);

if (workLogoBoxes.length) {
  const logoMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const desktopHoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

  function triggerLogoSpin(box) {
    if (!box || logoMotionQuery.matches || box.classList.contains("is-spinning")) return;
    box.classList.add("is-spinning");
    const clearSpin = () => box.classList.remove("is-spinning");
    box.addEventListener("animationend", clearSpin, { once: true });
    setTimeout(clearSpin, 1100);
  }

  workLogoBoxes.forEach(box => {
    // Desktop hover replay
    box.addEventListener("pointerenter", e => {
      if (e.pointerType === "mouse" && desktopHoverQuery.matches) {
        triggerLogoSpin(box);
      }
    });

    // Touch tap replay
    box.addEventListener("click", () => {
      if (!desktopHoverQuery.matches) {
        triggerLogoSpin(box);
      }
    });
  });

  function startWorkLogoObserver() {
    if (logoMotionQuery.matches) return;

    if (!("IntersectionObserver" in window)) {
      workLogoBoxes.forEach(triggerLogoSpin);
      return;
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            triggerLogoSpin(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );

    workLogoBoxes.forEach(box => observer.observe(box));
  }

  if (isPreloaderActive) {
    initWorkLogosCallback = startWorkLogoObserver;
  } else {
    startWorkLogoObserver();
  }
}
