/* ==========================================================================
   SKY TOP — Fashion Stitching Center
   Main JavaScript
   --------------------------------------------------------------------------
   Contents
   01. Social media configuration
   02. Small helpers
   03. Header state & active navigation
   04. Mobile navigation behaviour
   05. Scroll reveal animations
   06. Back-to-top button
   07. Gallery filters & lightbox
   08. Contact form validation & success message
   ========================================================================== */

(function () {
  "use strict";

  /* ========================================================================
     01. SOCIAL MEDIA CONFIGURATION
     ------------------------------------------------------------------------
     Replace these values with SKY TOP's official details.
     - WhatsApp: country code + number, without +, spaces or dashes.
       Example: "919876543210"
     - Facebook / Instagram: the full profile URL.
     Once real values are added, every social link on the page updates
     automatically (navbar, contact, footer, floating button, etc.).
  ========================================================================= */
  var SOCIAL_LINKS = {
    whatsapp: "https://wa.me/XXXXXXXXXXX", // TODO: replace XXXXXXXXXXX with the SKY TOP number
    facebook: "",                          // TODO: add the SKY TOP Facebook page URL
    instagram: ""                          // TODO: add the SKY TOP Instagram profile URL
  };

  document.querySelectorAll("[data-social]").forEach(function (link) {
    var platform = link.getAttribute("data-social");
    var url = SOCIAL_LINKS[platform];

    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");

    if (url) {
      link.href = url;
    } else {
      link.setAttribute("aria-disabled", "true");
      link.setAttribute("title", "SKY TOP on " + platform.charAt(0).toUpperCase() + platform.slice(1) + " (link to be added)");
      link.addEventListener("click", function (event) {
        event.preventDefault();
        console.info("SKY TOP: add the official " + platform + " URL in js/script.js.");
      });
    }
  });

  /* ========================================================================
     02. SMALL HELPERS
  ========================================================================= */
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function scrollToElement(element) {
    if (!element) return;
    element.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start"
    });
  }

  function debounce(callback, wait) {
    var timer;
    return function () {
      var args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () {
        callback.apply(null, args);
      }, wait);
    };
  }

  /* ========================================================================
     03. HEADER STATE & ACTIVE NAVIGATION
  ========================================================================= */
  var header = document.getElementById("siteHeader");
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".navbar-nav .nav-link")
  );
  var sections = navLinks
    .map(function (link) {
      var id = link.getAttribute("href");
      return id && id.indexOf("#") === 0 ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 40);
  }

  function updateActiveNavigation() {
    if (!sections.length) return;

    var threshold = window.scrollY + 130;
    var currentId = sections[0].id;

    sections.forEach(function (section) {
      var top = section.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) {
        currentId = section.id;
      }
    });

    // Always highlight Contact when the visitor reaches the bottom of the page.
    var nearBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 8;
    if (nearBottom) {
      currentId = "contact";
    }

    navLinks.forEach(function (link) {
      var isActive = link.getAttribute("href") === "#" + currentId;
      link.classList.toggle("active", isActive);
      if (isActive) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  /* ========================================================================
     04. MOBILE NAVIGATION BEHAVIOUR
  ========================================================================= */
  var navCollapseElement = document.getElementById("primaryNav");
  var navCollapse =
    navCollapseElement && window.bootstrap
      ? bootstrap.Collapse.getOrCreateInstance(navCollapseElement, { toggle: false })
      : null;
  var pendingTarget = null;

  function isMobileNavigation() {
    return window.matchMedia("(max-width: 1199.98px)").matches;
  }

  function closeMobileNavigation() {
    if (navCollapse && navCollapseElement.classList.contains("show")) {
      navCollapse.hide();
    }
  }

  if (navCollapseElement) {
    navCollapseElement.addEventListener("show.bs.collapse", function () {
      header.classList.add("menu-open");
      document.body.classList.add("nav-open");
    });

    navCollapseElement.addEventListener("hidden.bs.collapse", function () {
      header.classList.remove("menu-open");
      document.body.classList.remove("nav-open");

      if (pendingTarget) {
        var target = pendingTarget;
        pendingTarget = null;
        // Wait for the menu (and page scroll lock) to be fully released.
        requestAnimationFrame(function () {
          scrollToElement(target);
        });
      }
    });
  }

  // Close the menu after choosing a link, then scroll to the destination.
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href");
      if (!href || href === "#") return;

      var target = document.querySelector(href);
      if (!target) return;

      if (isMobileNavigation() && navCollapseElement && navCollapseElement.classList.contains("show")) {
        event.preventDefault();
        pendingTarget = target;
        closeMobileNavigation();
      }
    });
  });

  // Escape closes the menu.
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && navCollapseElement && navCollapseElement.classList.contains("show")) {
      closeMobileNavigation();
    }
  });

  // Clicking outside the header closes the open menu.
  document.addEventListener("click", function (event) {
    if (!isMobileNavigation() || !navCollapseElement || !navCollapseElement.classList.contains("show")) {
      return;
    }
    if (header && !header.contains(event.target)) {
      closeMobileNavigation();
    }
  });

  // Close the menu if the window is resized to desktop width.
  window.addEventListener(
    "resize",
    debounce(function () {
      if (window.innerWidth >= 1200) {
        closeMobileNavigation();
        document.body.classList.remove("nav-open");
      }
      updateHeaderState();
      updateActiveNavigation();
    }, 150)
  );

  /* ========================================================================
     05. SCROLL REVEAL ANIMATIONS
  ========================================================================= */
  var revealElements = document.querySelectorAll("[data-reveal]");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
    );

    revealElements.forEach(function (element) {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  /* ========================================================================
     06. BACK TO TOP
  ========================================================================= */
  var toTopButton = document.getElementById("toTop");

  function updateToTopButton() {
    if (!toTopButton) return;
    toTopButton.classList.toggle("is-visible", window.scrollY > 600);
  }

  if (toTopButton) {
    toTopButton.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });
  }

  /* ========================================================================
     07. GALLERY FILTERS & LIGHTBOX
  ========================================================================= */
  var galleryGrid = document.getElementById("galleryGrid");
  var galleryItems = galleryGrid
    ? Array.prototype.slice.call(galleryGrid.querySelectorAll(".gallery-item"))
    : [];
  var galleryFilters = document.querySelectorAll(".gallery-filter");
  var visibleGalleryItems = galleryItems.slice();
  var activeGalleryIndex = 0;

  var lightboxElement = document.getElementById("lightboxModal");
  var lightboxImage = document.getElementById("lightboxImage");
  var lightboxTitle = document.getElementById("lightboxTitle");
  var lightboxCategory = document.getElementById("lightboxCategory");
  var lightboxCount = document.getElementById("lightboxCount");
  var lightboxPrev = document.getElementById("lightboxPrev");
  var lightboxNext = document.getElementById("lightboxNext");
  var lightboxModal =
    lightboxElement && window.bootstrap ? bootstrap.Modal.getOrCreateInstance(lightboxElement) : null;

  function renderLightbox() {
    var item = visibleGalleryItems[activeGalleryIndex];
    if (!item) return;

    var thumbnail = item.querySelector("img");
    var title = item.getAttribute("data-title") || "SKY TOP";
    var category = item.getAttribute("data-category-label") || "Gallery";

    lightboxImage.src = thumbnail ? thumbnail.currentSrc || thumbnail.src : "";
    lightboxImage.alt = thumbnail ? thumbnail.alt : title;
    lightboxTitle.textContent = title;
    lightboxCategory.textContent = category;
    lightboxCount.textContent =
      activeGalleryIndex + 1 + " / " + visibleGalleryItems.length;
  }

  function openLightbox(item) {
    if (!lightboxModal) return;

    var index = visibleGalleryItems.indexOf(item);
    if (index === -1) {
      visibleGalleryItems = galleryItems.filter(function (galleryItem) {
        return !galleryItem.hidden;
      });
      index = visibleGalleryItems.indexOf(item);
    }

    activeGalleryIndex = Math.max(0, index);
    renderLightbox();
    lightboxModal.show();
  }

  function showPreviousImage() {
    if (!visibleGalleryItems.length) return;
    activeGalleryIndex =
      (activeGalleryIndex - 1 + visibleGalleryItems.length) % visibleGalleryItems.length;
    renderLightbox();
  }

  function showNextImage() {
    if (!visibleGalleryItems.length) return;
    activeGalleryIndex = (activeGalleryIndex + 1) % visibleGalleryItems.length;
    renderLightbox();
  }

  galleryFilters.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");

      galleryFilters.forEach(function (filterButton) {
        var isActive = filterButton === button;
        filterButton.classList.toggle("is-active", isActive);
        filterButton.setAttribute("aria-pressed", String(isActive));
      });

      visibleGalleryItems = [];

      galleryItems.forEach(function (item) {
        var shouldShow = filter === "all" || item.getAttribute("data-category") === filter;
        item.hidden = !shouldShow;
        item.classList.remove("is-shown");

        if (shouldShow) {
          visibleGalleryItems.push(item);
          // Restart the small fade-in animation.
          void item.offsetWidth;
          item.classList.add("is-shown");
        }
      });
    });
  });

  galleryItems.forEach(function (item) {
    item.addEventListener("click", function () {
      openLightbox(item);
    });
  });

  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", showPreviousImage);
  }

  if (lightboxNext) {
    lightboxNext.addEventListener("click", showNextImage);
  }

  document.addEventListener("keydown", function (event) {
    if (!lightboxElement || !lightboxElement.classList.contains("show")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showPreviousImage();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showNextImage();
    }
  });

  /* ========================================================================
     08. CONTACT FORM VALIDATION & SUCCESS MESSAGE
     ------------------------------------------------------------------------
     This is front-end validation only. Connect the form to a real form
     handler or email service to receive the submissions.
  ========================================================================= */
  var contactForm = document.getElementById("contactForm");
  var formSuccess = document.getElementById("formSuccess");
  var formHead = document.querySelector(".contact-form-head");
  var successMessage = document.getElementById("successMessage");
  var resetFormButton = document.getElementById("resetForm");
  var messageCount = document.getElementById("messageCount");

  var nameInput = document.getElementById("name");
  var phoneInput = document.getElementById("phone");
  var emailInput = document.getElementById("email");
  var serviceInput = document.getElementById("service");
  var messageInput = document.getElementById("message");

  var formFields = [];

  function validName(value) {
    var trimmed = value.trim();
    if (!trimmed) return "Please enter your name.";
    if (!/^[A-Za-z\u00C0-\u024F\s.'-]{2,60}$/.test(trimmed)) {
      return "Please use letters only (2–60 characters).";
    }
    return "";
  }

  function validPhone(value) {
    var trimmed = value.trim();
    if (!trimmed) return "Please enter your phone number.";
    if (!/^[+\d\s().-]+$/.test(trimmed)) {
      return "Please enter a valid phone number.";
    }
    var digits = trimmed.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15) {
      return "A phone number should have 7–15 digits.";
    }
    return "";
  }

  function validEmail(value) {
    var trimmed = value.trim();
    if (!trimmed) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/.test(trimmed)) {
      return "Please enter a valid email address.";
    }
    return "";
  }

  function validService(value) {
    return value ? "" : "Please select the service you need.";
  }

  function validMessage(value) {
    if (value.trim().length < 10) {
      return "Please add a few details (at least 10 characters).";
    }
    return "";
  }

  if (contactForm) {
    formFields = [
      { input: nameInput, error: document.getElementById("nameError"), validate: validName },
      { input: phoneInput, error: document.getElementById("phoneError"), validate: validPhone },
      { input: emailInput, error: document.getElementById("emailError"), validate: validEmail },
      { input: serviceInput, error: document.getElementById("serviceError"), validate: validService },
      { input: messageInput, error: document.getElementById("messageError"), validate: validMessage }
    ];

    var setFieldState = function (field, errorMessage) {
      var hasError = Boolean(errorMessage);
      field.input.classList.toggle("is-invalid", hasError);
      field.input.setAttribute("aria-invalid", hasError ? "true" : "false");
      if (field.error) {
        field.error.textContent = errorMessage;
      }
    };

    var validateField = function (field) {
      var errorMessage = field.validate(field.input.value);
      setFieldState(field, errorMessage);
      return !errorMessage;
    };

    var clearField = function (field) {
      setFieldState(field, "");
    };

    // Live re-validation after a field has been flagged.
    formFields.forEach(function (field) {
      var eventName = field.input.tagName === "SELECT" ? "change" : "input";
      field.input.addEventListener(eventName, function () {
        if (field.input.classList.contains("is-invalid")) {
          validateField(field);
        }
      });
    });

    if (messageInput && messageCount) {
      messageInput.addEventListener("input", function () {
        messageCount.textContent = messageInput.value.length + " / 500";
      });
    }

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      var firstInvalidField = null;
      var isValid = true;

      formFields.forEach(function (field) {
        var fieldIsValid = validateField(field);
        if (!fieldIsValid && !firstInvalidField) {
          firstInvalidField = field;
        }
        isValid = isValid && fieldIsValid;
      });

      if (!isValid) {
        if (firstInvalidField) {
          firstInvalidField.input.focus();
          firstInvalidField.input.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "center"
          });
        }
        return;
      }

      // Show the professional success message.
      var firstName = nameInput.value.trim().split(/\s+/)[0];
      successMessage.textContent =
        "Thank you, " + firstName + ". Your stitching request has been received. " +
        "Our team will contact you using the details you provided.";

      contactForm.hidden = true;
      if (formHead) formHead.hidden = true;
      formSuccess.hidden = false;

      if (formSuccess) {
        formSuccess.focus({ preventScroll: true });
        formSuccess.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "center"
        });
      }
    });

    if (resetFormButton) {
      resetFormButton.addEventListener("click", function () {
        contactForm.reset();
        contactForm.hidden = false;
        if (formHead) formHead.hidden = false;
        formSuccess.hidden = true;

        formFields.forEach(clearField);
        if (messageCount) messageCount.textContent = "0 / 500";

        if (nameInput) nameInput.focus({ preventScroll: true });
      });
    }
  }

  /* ========================================================================
     SCROLL LISTENER (header, active nav, back-to-top)
  ========================================================================= */
  var scrollTicking = false;

  function onScroll() {
    updateHeaderState();
    updateActiveNavigation();
    updateToTopButton();

    var whatsappButton = document.querySelector(".whatsapp-float__btn");
    if (whatsappButton) {
      whatsappButton.setAttribute("aria-label", "Chat with SKY TOP on WhatsApp");
    }
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(function () {
          onScroll();
          scrollTicking = false;
        });
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  // Initial state
  updateHeaderState();
  updateActiveNavigation();
  updateToTopButton();
  if (messageCount) messageCount.textContent = "0 / 500";
})();
