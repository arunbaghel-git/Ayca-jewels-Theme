document.addEventListener("DOMContentLoaded", function () {
  // footer tabber for mobile

  const headings = document.querySelectorAll(
    ".footer-block--menu > .footer-block__heading",
  );

  headings.forEach((heading) => {
    heading.addEventListener("click", function () {
      if (window.innerWidth < 768) {
        const content = this.nextElementSibling;
        if (!content) return;

        const isOpen = content.classList.contains("open");

        // document.querySelectorAll('.footer-block--menu .footer-block__details-content.open').forEach(el => {
        //   if (el !== content) {
        //     collapse(el);
        //     el.previousElementSibling.classList.remove('active');
        //   }
        // });

        if (isOpen) {
          collapse(content);
          this.classList.remove("active");
        } else {
          expand(content);
          this.classList.add("active");
        }
      }
    });
  });

  function expand(element) {
    element.classList.add("open");
    element.style.maxHeight = element.scrollHeight + "px";
    element.style.transition = "max-height 0.4s ease, opacity 0.3s ease";
    element.style.opacity = "1";
  }

  function collapse(element) {
    element.style.maxHeight = element.scrollHeight + "px";
    element.style.transition = "max-height 0.4s ease, opacity 0.3s ease";
    element.style.opacity = "0";
    requestAnimationFrame(() => {
      element.style.maxHeight = "0";
    });

    element.addEventListener("transitionend", function handler(e) {
      if (e.propertyName === "max-height") {
        element.classList.remove("open");
        element.removeEventListener("transitionend", handler);
      }
    });
  }

  // tabber tab change for recent view products
  const buttons = document.querySelectorAll(".tab-buttons li");
  const panels = document.querySelectorAll(".tab-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("active"));
      panels.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      document.querySelector(`#tab-${btn.dataset.tab}`).classList.add("active");
    });
  });
  // recent viewed products load
  var RecentlyViewedProducts = class extends HTMLElement {
    async connectedCallback() {
      if (this.searchQueryString === "") return;

      const url = `${window.Shopify.routes.root}search?type=product&q=${this.searchQueryString}&section_id=${this.sectionId}`;
      const response = await fetch(url);
      const div = document.createElement("div");
      div.innerHTML = await response.text();

      const section = div.querySelector(
        `recently-viewed-products[section-id="${this.sectionId}"]`,
      );
      if (section && section.hasChildNodes()) {
        this.innerHTML = section.innerHTML;
      }
    }

    get searchQueryString() {
      const items = JSON.parse(
        localStorage.getItem("theme:recently-viewed-products") || "[]",
      );
      if (this.hasAttribute("exclude-product-id")) {
        const excludeId = parseInt(this.getAttribute("exclude-product-id"));
        const idx = items.indexOf(excludeId);
        if (idx > -1) items.splice(idx, 1);
      }
      return items
        .map((id) => "id:" + id)
        .slice(0, this.productsCount)
        .join(" OR ");
    }

    get sectionId() {
      return this.getAttribute("section-id");
    }

    get productsCount() {
      return this.getAttribute("products-count") || Infinity;
    }
  };
  window.customElements.define(
    "recently-viewed-products",
    RecentlyViewedProducts,
  );
  // slider for tabbed products recently view and related
  let swiperInstances = new Map();

  function initSwiper() {
    const sliders = document.querySelectorAll(
      ".recently-carousel, .related-carousel",
    );
    const windowWidth = window.innerWidth;

    sliders.forEach((slider) => {
      const isMobile = windowWidth < 768;
      const existingSwiper = swiperInstances.get(slider);

      if (isMobile) {
        if (existingSwiper) {
          existingSwiper.destroy(true, true);
          swiperInstances.delete(slider);
          slider.classList.remove("swiper-initialized");
        }
        return;
      }

      // If Swiper exists, update slidesPerView instead of skipping
      if (existingSwiper) {
        const newSlidesPerView = windowWidth >= 1000 ? 5 : 3;
        if (existingSwiper.params.slidesPerView !== newSlidesPerView) {
          existingSwiper.params.slidesPerView = newSlidesPerView;
          existingSwiper.update(); // Recalculate layout
        }
        return;
      }

      // Initialize new Swiper
      const swiper = new Swiper(slider, {
        slidesPerView: windowWidth >= 1000 ? 5 : 3,
        spaceBetween: 16,
        loop: false,
        navigation: {
          nextEl: slider.querySelector(".swiper-button-next"),
          prevEl: slider.querySelector(".swiper-button-prev"),
        },
      });
      swiperInstances.set(slider, swiper);
    });
  }

  window.addEventListener("load", initSwiper);
  window.addEventListener("resize", initSwiper);

  // Observe dynamic content for both recently viewed & recommendations
  ["recently-viewed-products", "product-recommendations"].forEach((tag) => {
    const container = document.querySelector(tag);
    if (container) {
      const observer = new MutationObserver(() => initSwiper());
      observer.observe(container, { childList: true, subtree: true });
    }
  });
});

// accordion of product page
document.querySelectorAll(".accordion details").forEach((detail) => {
  const summary = detail.querySelector("summary");
  const content = detail.querySelector(".accordion__content");

  content.style.overflow = "hidden";
  content.style.transition =
    "max-height 0.5s ease, opacity 0.4s ease, transform 0.4s ease";
  content.style.maxHeight = detail.open ? content.scrollHeight + "px" : "0";
  content.style.opacity = detail.open ? "1" : "0";
  content.style.transform = detail.open ? "translateY(0)" : "translateY(-10px)";

  summary.addEventListener("click", (e) => {
    e.preventDefault();
    const isOpen = detail.hasAttribute("open");

    if (isOpen) {
      content.style.maxHeight = content.scrollHeight + "px";
      requestAnimationFrame(() => {
        content.style.maxHeight = "0";
        content.style.opacity = "0";
        content.style.transform = "translateY(-10px)";
      });

      // Wait for animation to end, THEN remove `open`
      const onTransitionEnd = (event) => {
        if (event.propertyName === "max-height") {
          detail.removeAttribute("open");
          content.removeEventListener("transitionend", onTransitionEnd);
        }
      };
      content.addEventListener("transitionend", onTransitionEnd);
    } else {
      // Start opening
      detail.setAttribute("open", "");
      const height = content.scrollHeight;
      content.style.maxHeight = "0";
      content.style.opacity = "0";
      content.style.transform = "translateY(-10px)";

      requestAnimationFrame(() => {
        content.style.maxHeight = height + "px";
        content.style.opacity = "1";
        content.style.transform = "translateY(0)";
      });
    }
  });
});

// header menu dropdown open

const DESKTOP_BREAKPOINT = 990;

function enableHoverMenus() {
  if (window.innerWidth < DESKTOP_BREAKPOINT) return;

  document.querySelectorAll("header-menu details").forEach((details) => {
    const submenu = details.querySelector(".header__submenu");
    if (!submenu) return;

    submenu.style.transition =
      "height 0.2s ease, opacity 0.2s ease, transform 0.2s ease";
    submenu.style.overflow = "hidden";
    submenu.style.height = "0";
    submenu.style.opacity = "0";
    submenu.style.transform = "translateY(-10px)";

    details.addEventListener("mouseenter", () => {
      details.setAttribute("open", "");

      const fullHeight = submenu.scrollHeight;
      submenu.style.height = fullHeight + "px";
      submenu.style.opacity = "1";
      submenu.style.transform = "translateY(10)";
    });
    details.addEventListener("mouseleave", () => {
      const fullHeight = submenu.scrollHeight;
      submenu.style.height = fullHeight + "px";
      requestAnimationFrame(() => {
        submenu.style.height = "0";
        submenu.style.opacity = "0";
        submenu.style.transform = "translateY(-10px)";
      });
      submenu.addEventListener("transitionend", function handler() {
        details.removeAttribute("open");
        submenu.removeEventListener("transitionend", handler);
      });
    });
  });
}
enableHoverMenus();

window.addEventListener("resize", () => {
  document.querySelectorAll("header-menu details").forEach((details) => {
    details.removeAttribute("open");
    const submenu = details.querySelector(".header__submenu");
    if (submenu) {
      submenu.style.height = "0";
      submenu.style.opacity = "0";
      submenu.style.transform = "translateY(-10px)";
    }
  });
  enableHoverMenus();
});

// collection accordion for filter
/**
 * Smooth Accordion for Shopify Facets
 * Works on load and after AJAX updates (add/remove filters)
 */
(function () {
  "use strict";

  /**
   * Initialize smooth accordion transitions for facet filters
   */
  function initSmoothAccordion() {
    document.querySelectorAll(".facets__summary").forEach((summary) => {
      const details = summary.closest("details");
      const content = details.querySelector(
        ".facets__disclosure, .facets-wrap, .facets__list,.price-facets-verticle",
      );

      if (!content || summary.dataset.accordionInit) return;
      summary.dataset.accordionInit = "true";

      // Setup initial state
      content.style.overflow = "hidden";
      content.style.transition = "max-height 0.5s ease, transform 0.5s ease";
      content.style.maxHeight = details.open
        ? content.scrollHeight + "px"
        : "0";
      content.style.transform = details.open
        ? "translateY(0)"
        : "translateY(-8px)";

      // Smooth open/close toggle
      summary.addEventListener("click", (e) => {
        e.preventDefault();
        const isOpen = details.hasAttribute("open");

        if (!isOpen) {
          details.setAttribute("open", "");
          content.style.maxHeight = content.scrollHeight + "px";
          content.style.transform = "translateY(0)";
          summary.setAttribute("aria-expanded", "true");
        } else {
          // Start closing animation
          content.style.maxHeight = content.scrollHeight + "px";
          requestAnimationFrame(() => {
            content.style.maxHeight = "0";
            content.style.transform = "translateY(-8px)";
          });

          content.addEventListener("transitionend", function handler() {
            details.removeAttribute("open");
            summary.setAttribute("aria-expanded", "false");
            content.removeEventListener("transitionend", handler);
          });
        }
      });
    });
  }
  /**
   * Hook into Shopify FacetFiltersForm updates
   * to reinitialize accordion after AJAX content replacement
   */
  function patchFacetFilters() {
    const originalRenderFilters = FacetFiltersForm.renderFilters;
    FacetFiltersForm.renderFilters = function (html, event) {
      try {
        originalRenderFilters.call(this, html, event);
      } catch (err) {
        console.warn("FacetFiltersForm.renderFilters error:", err);
      }
      initSmoothAccordion();
    };
  }

  // Run on page load
  document.addEventListener("DOMContentLoaded", () => {
    initSmoothAccordion();
    // patchFacetFilters();
  });
})();

//
