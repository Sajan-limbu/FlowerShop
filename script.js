const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a");
const revealItems = document.querySelectorAll("[data-reveal]");
const counters = document.querySelectorAll("[data-counter]");
const filterButtons = document.querySelectorAll(".filter-btn");
const productCards = document.querySelectorAll(".product-card");
const modal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const modalCaption = document.getElementById("modalCaption");
const imageTriggers = document.querySelectorAll(".product-image-trigger");
const closeModalButton = document.querySelector(".modal-close");
const reviewCards = document.querySelectorAll(".review-card");
const reviewDots = document.querySelectorAll(".review-dot");
const contactForm = document.querySelector(".contact-form-panel");
const formStatus = document.querySelector(".form-status");
const backToTopLink = document.querySelector(".back-to-top");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.classList.toggle("active");
    siteNav.classList.toggle("open");
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (!menuToggle || !siteNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.classList.remove("active");
    siteNav.classList.remove("open");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (counter) => {
  const target = Number(counter.dataset.counter);
  const duration = 1400;
  const startTime = performance.now();

  const update = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const value = Math.floor(progress * target);
    counter.textContent = `${value}${target < 10 ? "+" : ""}`;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      counter.textContent = `${target}+`;
    }
  };

  requestAnimationFrame(update);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.7 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const updateCollectionFilter = (selected) => {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === selected;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  productCards.forEach((card) => {
    const cardCategory = card.dataset.category;
    const shouldShow = selected === "all" || selected === cardCategory;

    card.classList.toggle("hidden", !shouldShow);

    if (shouldShow) {
      card.classList.add("visible");
      card.removeAttribute("aria-hidden");
    } else {
      card.setAttribute("aria-hidden", "true");
    }
  });
};

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    updateCollectionFilter(button.dataset.filter);
  });
});

if (filterButtons.length && productCards.length) {
  updateCollectionFilter("all");
}

const openModal = (src, title) => {
  modalImage.src = src;
  modalImage.alt = title;
  modalCaption.textContent = title;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
};

const closeModal = () => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
};

imageTriggers.forEach((trigger) => {
  trigger.addEventListener("click", () => {
    openModal(trigger.dataset.image, trigger.dataset.title);
  });
});

if (closeModalButton) {
  closeModalButton.addEventListener("click", closeModal);
}

if (modal) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});

let activeReview = 0;

const setActiveReview = (index) => {
  reviewCards.forEach((card, cardIndex) => {
    card.classList.toggle("active", cardIndex === index);
  });

  reviewDots.forEach((dot, dotIndex) => {
    dot.classList.toggle("active", dotIndex === index);
  });

  activeReview = index;
};

reviewDots.forEach((dot, index) => {
  dot.addEventListener("click", () => setActiveReview(index));
});

if (reviewCards.length > 1) {
  setInterval(() => {
    const next = (activeReview + 1) % reviewCards.length;
    setActiveReview(next);
  }, 5000);
}

if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(contactForm);
    const name = String(formData.get("name") || "").trim();
    const email = String(formData.get("email") || "").trim();
    const phone = String(formData.get("phone") || "").trim();
    const message = String(formData.get("message") || "").trim();

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneValid = /^[+\d\s-]{7,}$/.test(phone);

    if (!name || !email || !phone || !message) {
      formStatus.textContent = "Please fill in all required fields before sending.";
      return;
    }

    if (!emailValid) {
      formStatus.textContent = "Please enter a valid email address.";
      return;
    }

    if (!phoneValid) {
      formStatus.textContent = "Please enter a valid phone number.";
      return;
    }

    const contactEmail = contactForm.dataset.contactEmail;

    if (!contactEmail || contactEmail === "your@email.com") {
      formStatus.textContent = "Set your real email in the contact form before uploading the site.";
      return;
    }

    const occasion = String(formData.get("occasion") || "").trim();
    const subject = encodeURIComponent(`Flower inquiry from ${name}`);
    const body = encodeURIComponent(
      [
        `Name: ${name}`,
        `Email: ${email}`,
        `Phone: ${phone}`,
        `Occasion: ${occasion || "Not specified"}`,
        "",
        "Message:",
        message,
      ].join("\n")
    );

    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    formStatus.textContent = "Your email app is opening with the completed inquiry.";
    contactForm.reset();
  });
}

if (backToTopLink) {
  backToTopLink.addEventListener("click", (event) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  });
}
