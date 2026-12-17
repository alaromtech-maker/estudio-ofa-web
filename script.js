// =========================================================
// Olivas Flores & Abogados - Interactividad
// =========================================================

// ---------- Utilidades ----------
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

// ---------- Preloader ----------
window.addEventListener("load", () => {
  const preloader = $("#preloader");
  if (preloader) setTimeout(() => preloader.classList.add("hidden"), 400);
});

// Forzar ocultar tras un máximo de 3s (si load ya ocurrió o falló algo)
setTimeout(() => {
  const preloader = $("#preloader");
  if (preloader && !preloader.classList.contains("hidden")) {
    preloader.classList.add("hidden");
  }
}, 3000);

// ---------- Barra de progreso de lectura ----------
const progressBar = $("#progressBar");

function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  if (progressBar) progressBar.style.width = progress + "%";
}

// ---------- Header: sticky + sombra ----------
const header = $("#header");

function toggleHeader() {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 40);
}

// ---------- Menú móvil ----------
const navToggle = $("#navToggle");
const navMenu = $("#navMenu");

function closeMenu() {
  navMenu.classList.remove("show");
  navToggle.classList.remove("open");
  navToggle.setAttribute("aria-expanded", "false");
}

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("show");
    navToggle.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Cerrar al hacer clic en un enlace
  $$("a", navMenu).forEach(link => link.addEventListener("click", closeMenu));
  // Cerrar con tecla Esc
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeMenu();
  });
}

// ---------- Scroll suave (con offset del header) ----------
$$('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href");
    if (targetId.length < 2) return;
    const target = $(targetId);
    if (!target) return;
    e.preventDefault();
    const headerOffset = header ? header.offsetHeight : 0;
    const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top, behavior: "smooth" });
  });
});

// ---------- Menú activo según scroll (scrollspy) ----------
const sections = $$("main section[id]");

function setActiveNav() {
  const pos = window.scrollY + 120;
  let currentId = "";
  sections.forEach(sec => {
    if (pos >= sec.offsetTop) currentId = sec.id;
  });
  $$("nav ul a").forEach(link => {
    link.classList.toggle("active", link.getAttribute("href") === "#" + currentId);
  });
}

// ---------- Contadores animados ----------
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10) || 0;
  const duration = 1800;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target).toLocaleString("es");
    if (progress < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ---------- Reveal on scroll (IntersectionObserver) ----------
const revealEls = $$(".reveal, .reveal-left, .reveal-right");

const revealObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible");
    obs.unobserve(entry.target);

    // Contadores dentro de la zona visible
    $$(".counter", entry.target).forEach(animateCounter);
  });
}, { threshold: 0.15 });

revealEls.forEach(el => revealObserver.observe(el));

// Contadores de la sección stats
const statsSection = $("#stats");
if (statsSection) {
  const statsObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$(".counter", entry.target).forEach(animateCounter);
        statsObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  statsObserver.observe(statsSection);
}

// ---------- Carrusel de testimonios ----------
const slider = $("#slider");
if (slider) {
  const track = $(".slider-track", slider);
  const slides = $$(".slide", slider);
  const dots = $$(".slider-dot", slider);
  const prevBtn = $(".slider-arrow.prev", slider);
  const nextBtn = $(".slider-arrow.next", slider);
  let index = 0;
  let autoTimer;

  function goTo(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle("active", j === index));
  }

  function autoPlay() {
    autoTimer = setInterval(() => goTo(index + 1), 5000);
  }
  function stopAuto() {
    clearInterval(autoTimer);
  }

  dots.forEach(dot => dot.addEventListener("click", () => {
    goTo(parseInt(dot.dataset.index, 10));
    stopAuto();
    autoPlay();
  }));
  prevBtn.addEventListener("click", () => {
    goTo(index - 1);
    stopAuto();
    autoPlay();
  });
  nextBtn.addEventListener("click", () => {
    goTo(index + 1);
    stopAuto();
    autoPlay();
  });

  // Pausar al pasar el cursor
  slider.addEventListener("mouseenter", stopAuto);
  slider.addEventListener("mouseleave", autoPlay);
  // Soporte táctil
  let touchX = 0;
  slider.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  slider.addEventListener("touchend", e => {
    const diff = e.changedTouches[0].clientX - touchX;
    if (Math.abs(diff) > 50) {
      goTo(diff < 0 ? index + 1 : index - 1);
    }
  }, { passive: true });

  autoPlay();
}

// ---------- FAQ acordeón ----------
$$(".faq-item").forEach(item => {
  item.addEventListener("toggle", () => {
    $$(".faq-item").forEach(other => {
      if (other !== item) other.open = false;
    });
  });
});

// ---------- Botón volver arriba ----------
const backToTop = $("#backToTop");

function toggleBackToTop() {
  if (!backToTop) return;
  backToTop.classList.toggle("show", window.scrollY > 500);
}

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

// ---------- Slider de imágenes del hero (crossfade) ----------
const heroSlider = $("#heroSlider");
if (heroSlider) {
  const heroSlides = $$(".hero-slide", heroSlider);
  let heroIndex = 0;
  let heroTimer;

  function showHeroSlide(i) {
    const prev = heroSlides[heroIndex];
    const next = heroSlides[i];
    prev.classList.remove("active");
    // Forzar reflujo para reiniciar la animación de zoom
    void next.offsetWidth;
    next.classList.add("active", "zoom");
    heroIndex = i;
  }

  heroTimer = setInterval(() => {
    showHeroSlide((heroIndex + 1) % heroSlides.length);
  }, 6000);
}

// ---------- Formulario de contacto (EmailJS) ----------

// ==== CONFIGURACIÓN EmailJS ====
// Crea una cuenta gratis en https://www.emailjs.com, conecta tu correo
// (SMTP de Outlook/Hotmail) y crea una plantilla. Luego pega aquí los IDs:
const EMAILJS_PUBLIC_KEY = "-f3IpRivVSGUet5Lq";
const EMAILJS_SERVICE_ID = "service_t33qs0r";
const EMAILJS_TEMPLATE_ID = "template_gyhv17z";
// Buzón que recibirá los mensajes (cambiar luego por info@olivasabogados.com)
const EMAILJS_RECIPIENT = "astorgaventura@hotmail.com";

const contactForm = $("#contactForm");
if (contactForm) {
  const fields = {
    nombre: contactForm.querySelector("#nombre"),
    email: contactForm.querySelector("#email"),
    telefono: contactForm.querySelector("#telefono"),
    mensaje: contactForm.querySelector("#mensaje"),
  };

  const validators = {
    nombre: value => value.trim().length >= 2 ? "" : "Ingrese su nombre completo.",
    email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Ingrese un correo electrónico válido.",
    telefono: value => /^[+\d\s-]{7,}$/.test(value.trim()) ? "" : "Ingrese un teléfono válido (mín. 7 dígitos).",
    mensaje: value => value.trim().length >= 10 ? "" : "El mensaje debe tener al menos 10 caracteres.",
  };

  function validateField(name) {
    const field = fields[name];
    const errorEl = field.closest(".form-field").querySelector(".form-error");
    const message = validators[name](field.value);
    field.closest(".form-field").classList.toggle("has-error", !!message);
    errorEl.textContent = message || "";
    return !message;
  }

  Object.keys(fields).forEach(name => {
    fields[name].addEventListener("blur", () => validateField(name));
    fields[name].addEventListener("input", () => {
      if (fields[name].closest(".form-field").classList.contains("has-error")) {
        validateField(name);
      }
    });
  });

  function showSuccess() {
    const success = $("#formSuccess");
    success.classList.add("show");
    contactForm.reset();
    setTimeout(() => success.classList.remove("show"), 6000);
  }

  function showError() {
    alert("Hubo un error al enviar el mensaje. Por favor inténtelo nuevamente.");
  }

  contactForm.addEventListener("submit", e => {
    e.preventDefault();

    const isValid = Object.keys(fields).every(validateField);
    if (!isValid) return;

    const submitBtn = $(".btn-submit", contactForm);
    submitBtn.classList.add("loading");

    const data = {
      to_email: EMAILJS_RECIPIENT,
      from_name: fields.nombre.value.trim(),
      reply_to: fields.email.value.trim(),
      telefono: fields.telefono.value.trim(),
      message: fields.mensaje.value.trim(),
    };

    // Si EmailJS está cargado y configurado, envía el correo real.
    // De lo contrario, simula el envío para que la demo siga funcionando.
    const configured =
      typeof emailjs !== "undefined" &&
      !EMAILJS_PUBLIC_KEY.startsWith("REEMPLAZAR") &&
      !EMAILJS_SERVICE_ID.startsWith("REEMPLAZAR") &&
      !EMAILJS_TEMPLATE_ID.startsWith("REEMPLAZAR");

    const finish = () => {
      submitBtn.classList.remove("loading");
    };

    if (configured) {
      emailjs
        .send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, data, { publicKey: EMAILJS_PUBLIC_KEY })
        .then(() => {
          finish();
          showSuccess();
        })
        .catch(err => {
          console.error("EmailJS error:", err);
          finish();
          showError();
        });
    } else {
      console.warn("EmailJS no configurado: envío simulado. Configura EMAILJS_* en script.js");
      setTimeout(() => {
        finish();
        showSuccess();
      }, 1400);
    }
  });
}

// ---------- Evento global de scroll ----------
let ticking = false;
window.addEventListener("scroll", () => {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateProgress();
    toggleHeader();
    setActiveNav();
    toggleBackToTop();
    ticking = false;
  });
});

// Inicializar estado inicial
updateProgress();
toggleHeader();
setActiveNav();
toggleBackToTop();
