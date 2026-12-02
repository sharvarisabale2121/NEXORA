const API_BASE_URL = "http://192.168.1.8:5000";
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navItems = document.querySelectorAll(".nav-links a");
const cursorGlow = document.querySelector(".cursor-glow");
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");
const submitButton = document.getElementById("submitButton");

// Mobile navigation
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Close navigation" : "Open navigation",
  );
  menuToggle.textContent = isOpen ? "✕" : "☰";
});

navItems.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    menuToggle.textContent = "☰";
  });
});

// Reveal sections as they enter the screen
const revealElements = document.querySelectorAll(
  ".section-heading, .about-content, .tech-card, .innovation-content, .innovation-visual, .contact",
);

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          currentObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );

  revealElements.forEach((element) => {
    element.classList.add("reveal");
    observer.observe(element);
  });
} else {
  revealElements.forEach((element) => element.classList.add("show"));
}

// Highlight the navigation item for the visible section
const pageSections = document.querySelectorAll("main section[id]");

function updateActiveLink() {
  let currentSection = "home";

  pageSections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 170) {
      currentSection = section.id;
    }
  });

  navItems.forEach((link) => {
    link.classList.toggle(
      "active",
      link.getAttribute("href") === `#${currentSection}`,
    );
  });
}

window.addEventListener("scroll", updateActiveLink, { passive: true });
updateActiveLink();

// Desktop cursor glow
if (window.matchMedia("(pointer: fine)").matches) {
  window.addEventListener("mousemove", (event) => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });
}

// Update copyright year
document.getElementById("footerText").textContent =
  `© ${new Date().getFullYear()} NEXORA. Exploring the future.`;

// Contact form -> Express API -> MongoDB
contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  formStatus.textContent = "";
  formStatus.className = "form-status";
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";

  const formData = new FormData(contactForm);
  const payload = {
    name: formData.get("name").trim(),
    email: formData.get("email").trim(),
    subject: formData.get("subject").trim(),
    message: formData.get("message").trim(),
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to send your message.");
    }

    formStatus.textContent =
      result.message || "Your message was sent successfully.";
    formStatus.classList.add("success");
    contactForm.reset();
  } catch (error) {
    formStatus.textContent =
      error.message === "Failed to fetch"
        ? "Cannot connect to the server. Make sure the backend is running."
        : error.message;
    formStatus.classList.add("error");
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Send Message ↗";
  }
});
