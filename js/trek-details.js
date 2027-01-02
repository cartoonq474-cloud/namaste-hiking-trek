/**
 * Reusable Trek Details Page Interactive Controller
 * Handles: Scroll-Spy navigation, Smooth anchor scrolling, Collapsible itinerary, Gear checklist, Booking calculator
 */

// Setup Anchor Scroll & Scroll Spy
function setupSubNavScrollSpy() {
  const subNavButtons = document.querySelectorAll('.trek-sub-nav-btn');
  const sections = document.querySelectorAll('.trek-detail-section');
  
  if (!subNavButtons.length) return;

  const getStickyOffset = () => {
    const headerEl = document.querySelector('.main-header');
    const subNavEl = document.querySelector('.trek-sub-nav');
    const headerHeight = headerEl ? headerEl.offsetHeight : 80;
    const subNavHeight = subNavEl ? subNavEl.offsetHeight : 54;
    return headerHeight + subNavHeight + 20;
  };

  // Smooth scroll to section on button click
  subNavButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tabId = btn.getAttribute('data-tab');
      let targetSection = document.getElementById(`section-${tabId}`);
      if (!targetSection && tabId === 'altitude') {
        targetSection = document.getElementById('section-altitude-profile');
      }
      
      if (targetSection) {
        // Temporarily detach scroll spy during manual scroll to prevent stutter
        window.removeEventListener('scroll', handleScrollSpy);
        
        subNavButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const elementPosition = targetSection.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = elementPosition - getStickyOffset();

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        // Re-attach scroll listener after smooth scroll completes
        setTimeout(() => {
          window.addEventListener('scroll', handleScrollSpy);
        }, 800);
      }
    });
  });

  // Scroll spy active state switcher
  function handleScrollSpy() {
    let activeTabId = '';
    const scrollPos = window.scrollY || document.documentElement.scrollTop;
    const offset = getStickyOffset();

    sections.forEach(sec => {
      const idAttr = sec.getAttribute('id');
      if (!idAttr) return;
      const secTop = sec.getBoundingClientRect().top + scrollPos - offset;
      const secHeight = sec.offsetHeight;
      if (scrollPos >= secTop - 10 && scrollPos < secTop + secHeight) {
        activeTabId = idAttr.replace('section-', '');
        if (activeTabId === 'altitude-profile') {
          activeTabId = 'altitude';
        }
      }
    });


    // Fallback: if we are at the bottom of the page, activate the last tab (FAQs)
    if ((window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 60) {
      activeTabId = 'faqs';
    }

    if (activeTabId) {
      subNavButtons.forEach(btn => {
        if (btn.getAttribute('data-tab') === activeTabId) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });
    }
  }

  window.addEventListener('scroll', handleScrollSpy);
  handleScrollSpy();
}

// Setup Itinerary & FAQs Accordions
function setupAccordions() {
  const accordionHeaders = document.querySelectorAll('.itinerary-header');
  accordionHeaders.forEach(header => {
    header.addEventListener('click', () => {
      const card = header.closest('.itinerary-card, .itinerary-accordion-card');
      if (!card) return;
      const content = card.querySelector('.itinerary-content');
      if (!content) return;

      if (content.style.display === 'none') {
        content.style.display = '';
      }

      const isExpanded = card.classList.contains('active');

      if (isExpanded) {
        card.classList.remove('active');
        content.style.maxHeight = '';
      } else {
        // Collapse other cards first to make it a clean accordion
        const otherCards = document.querySelectorAll('.itinerary-card.active, .itinerary-accordion-card.active');
        otherCards.forEach(c => {
          if (c !== card) {
            c.classList.remove('active');
            const otherContent = c.querySelector('.itinerary-content');
            if (otherContent) otherContent.style.maxHeight = '';
          }
        });

        card.classList.add('active');
        const height = content.scrollHeight > 0 ? content.scrollHeight : 2000;
        content.style.maxHeight = height + 'px';
      }
    });
  });

  // Automatically compute and set initial heights for active items on page load
  setTimeout(() => {
    const activeContents = document.querySelectorAll('.itinerary-card.active .itinerary-content, .itinerary-accordion-card.active .itinerary-content');
    activeContents.forEach(content => {
      if (content.style.display === 'none') content.style.display = '';
      const height = content.scrollHeight > 0 ? content.scrollHeight : 2000;
      content.style.maxHeight = height + 'px';
    });
  }, 300);

  // Global Expand All / Collapse All for Itinerary
  const toggleAllBtn = document.getElementById('toggle-all-itinerary') || document.getElementById('itin-expand-all-btn') || document.getElementById('itineraryExpandAllBtn');
  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const allCards = document.querySelectorAll('.itinerary-card, .itinerary-accordion-card');
      const allActive = Array.from(allCards).every(c => c.classList.contains('active'));
      allCards.forEach(c => {
        const content = c.querySelector('.itinerary-content');
        if (content && content.style.display === 'none') {
          content.style.display = '';
        }
        if (allActive) {
          c.classList.remove('active');
          if (content) content.style.maxHeight = '';
        } else {
          c.classList.add('active');
          const height = content ? (content.scrollHeight > 0 ? content.scrollHeight : 2000) : 2000;
          if (content) content.style.maxHeight = height + 'px';
        }
      });
      const span = toggleAllBtn.querySelector('span');
      if (span) {
        span.textContent = allActive ? 'Expand All' : 'Collapse All';
      } else {
        toggleAllBtn.textContent = allActive ? 'Expand All' : 'Collapse All';
      }
      toggleAllBtn.classList.toggle('expanded', !allActive);
    });
  }
}

// Setup Interactive Gear Checklist
function setupGearChecklist(trekKey) {
  const checkboxes = document.querySelectorAll('#section-packing .gear-item-checkbox');
  const countDisplay = document.querySelector('.gear-checked-count');
  const totalDisplay = document.querySelector('.gear-total-count');

  const storageKey = `namaste-gear-${trekKey || 'default'}`;
  
  // Load saved checklist states
  let savedStates = {};
  try {
    const data = localStorage.getItem(storageKey);
    if (data) savedStates = JSON.parse(data);
  } catch (e) {
    console.error("Error reading gear states:", e);
  }

  // Gear category tab switching (for tabbed layouts like Gokyo)
  const gearTabs = document.querySelectorAll('.gear-tab-btn');
  const gearPanels = document.querySelectorAll('.gear-tab-panel');
  if (gearTabs.length && gearPanels.length) {
    gearTabs.forEach(btn => {
      btn.addEventListener('click', () => {
        gearTabs.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const targetTab = btn.getAttribute('data-gear-tab');
        gearPanels.forEach(p => {
          if (p.id === `gear-panel-${targetTab}`) {
            p.style.display = 'block';
            p.classList.add('active');
          } else {
            p.style.display = 'none';
            p.classList.remove('active');
          }
        });
      });
    });
  }

  // Initialize checks
  if (checkboxes.length) {
    checkboxes.forEach((cb, index) => {
      const id = cb.getAttribute('id') || cb.getAttribute('data-gear-id') || `gear-item-${index}`;
      if (savedStates[id]) {
        cb.checked = true;
        const row = cb.closest('.gear-item-row, .gear-checklist-item');
        if (row) row.classList.add('packed');
      }

      cb.addEventListener('change', () => {
        const parentRow = cb.closest('.gear-item-row, .gear-checklist-item');
        if (parentRow) {
          if (cb.checked) {
            parentRow.classList.add('packed');
            savedStates[id] = true;
          } else {
            parentRow.classList.remove('packed');
            delete savedStates[id];
          }
        }
        
        // Save to localStorage
        try {
          localStorage.setItem(storageKey, JSON.stringify(savedStates));
        } catch (e) {
          console.error("Error saving gear states:", e);
        }
        
        updatePackedCount();
      });
    });

    function updatePackedCount() {
      const packedCount = document.querySelectorAll('#section-packing .gear-item-checkbox:checked').length;
      if (countDisplay) countDisplay.textContent = packedCount;
      if (totalDisplay) totalDisplay.textContent = checkboxes.length;
    }

    updatePackedCount();
  }
}

// Setup Sticky Booking Live Calculator
function setupBookingCalculator() {
  const calcContainer = document.getElementById('booking-calculator');
  if (!calcContainer) return;

  const groupSizeInput = document.getElementById('calc-group-size');
  if (!groupSizeInput) return; // Exit early if we are not displaying the calculator inputs
  const heliCheckbox = document.getElementById('calc-upgrade-heli');
  const singleCheckbox = document.getElementById('calc-upgrade-single');
  
  const basePricePerPersonDisplay = document.getElementById('calc-display-base');
  const discountRateDisplay = document.getElementById('calc-display-discount');
  const heliPriceDisplay = document.getElementById('calc-display-heli');
  const singlePriceDisplay = document.getElementById('calc-display-single');
  const totalPerPersonDisplay = document.getElementById('calc-display-per-person');
  const totalPriceDisplay = document.getElementById('calc-display-total');

  // Load configuration from dataset values (default to EBC pricing if missing)
  const basePriceVal = parseFloat(calcContainer.getAttribute('data-base-price') || '1299');
  const heliPriceVal = parseFloat(calcContainer.getAttribute('data-heli-price') || '800');
  const singlePriceVal = parseFloat(calcContainer.getAttribute('data-single-price') || '250');

  function calculate() {
    const groupSize = parseInt(groupSizeInput.value) || 1;
    const isHeliChecked = heliCheckbox ? heliCheckbox.checked : false;
    const isSingleChecked = singleCheckbox ? singleCheckbox.checked : false;

    // Custom group discount model based on design:
    // 1 pax = $1,499
    // 2-7 pax = $1,299
    // 8-29 pax = $1,199
    let currentBasePrice = basePriceVal;
    
    const row1 = document.getElementById('discount-row-1');
    const row2 = document.getElementById('discount-row-2');
    const row3 = document.getElementById('discount-row-3');
    
    if (basePriceVal === 1299) { // New EBC pricing model
      if (row1) row1.classList.remove('active');
      if (row2) row2.classList.remove('active');
      if (row3) row3.classList.remove('active');

      if (groupSize === 1) {
        currentBasePrice = 1499;
        if (row1) row1.classList.add('active');
      } else if (groupSize >= 2 && groupSize <= 7) {
        currentBasePrice = 1299;
        if (row2) row2.classList.add('active');
      } else if (groupSize >= 8) {
        currentBasePrice = 1199;
        if (row3) row3.classList.add('active');
      }
    } else {
      // Standard progressive group discount percentages
      let discountPercent = 0;
      if (groupSize >= 2 && groupSize <= 4) {
        discountPercent = 0.05;
      } else if (groupSize >= 5 && groupSize <= 9) {
        discountPercent = 0.10;
      } else if (groupSize >= 10) {
        discountPercent = 0.15;
      }
      currentBasePrice = basePriceVal * (1 - discountPercent);
    }

    const addonsPerPerson = (isHeliChecked ? heliPriceVal : 0) + (isSingleChecked ? singlePriceVal : 0);
    const finalPerPerson = currentBasePrice + addonsPerPerson;

    // Set attributes for dynamic currency updates
    if (basePricePerPersonDisplay) {
      basePricePerPersonDisplay.setAttribute('data-price-usd', currentBasePrice);
      basePricePerPersonDisplay.textContent = formatPrice(currentBasePrice);
    }
    if (discountRateDisplay) {
      discountRateDisplay.textContent = `0%`; // Standard EBC uses direct price tiers instead of discount percent
    }
    if (heliPriceDisplay) {
      heliPriceDisplay.setAttribute('data-price-usd', heliPriceVal);
      heliPriceDisplay.textContent = `+${formatPrice(heliPriceVal)}`;
    }
    if (singlePriceDisplay) {
      singlePriceDisplay.setAttribute('data-price-usd', singlePriceVal);
      singlePriceDisplay.textContent = `+${formatPrice(singlePriceVal)}`;
    }

    const perPersonFormatted = formatPrice(finalPerPerson);
    if (totalPerPersonDisplay) {
      totalPerPersonDisplay.setAttribute('data-price-usd', finalPerPerson);
      totalPerPersonDisplay.textContent = perPersonFormatted;
    }

    if (totalPriceDisplay) {
      // Calculate total based on the displayed per person price to prevent rounding visual discrepancies
      const cleanNum = parseInt(perPersonFormatted.replace(/[^0-9]/g, '')) || 0;
      const finalTotalConverted = cleanNum * groupSize;

      const currencySymbols = {
        USD: "$",
        EUR: "€",
        GBP: "£",
        NPR: "Rs."
      };
      const activeCurr = typeof getCurrentCurrency === 'function' ? getCurrentCurrency() : 'USD';
      const symbol = currencySymbols[activeCurr] || "$";

      totalPriceDisplay.removeAttribute('data-price-usd');
      totalPriceDisplay.textContent = `${symbol}${finalTotalConverted.toLocaleString()}`;
    }
  }

  // Attach change listeners
  if (groupSizeInput) groupSizeInput.addEventListener('input', calculate);
  if (heliCheckbox) heliCheckbox.addEventListener('change', calculate);
  if (singleCheckbox) singleCheckbox.addEventListener('change', calculate);

  // Listen to external currency switcher events to re-render local prices
  window.addEventListener('currencychange', calculate);

  // Initial render
  calculate();
}

// Setup Interactive Read Tracker (Trip Details)
function setupReadTracker(trekKey) {
  const cards = document.querySelectorAll('.detail-accordion-card');
  const bar = document.querySelector('.details-progress-ring-bar');
  const countText = document.querySelector('.details-progress-count');
  const statusText = document.querySelector('.details-progress-status');
  
  if (!cards.length) return;

  const storageKey = `namaste-read-${trekKey || 'default'}`;
  
  // Load read states
  let readStates = {};
  try {
    const data = localStorage.getItem(storageKey);
    if (data) readStates = JSON.parse(data);
  } catch (e) {
    console.error("Error reading read states:", e);
  }

  // Initial setup of classes
  cards.forEach(card => {
    const id = card.getAttribute('data-detail-id') || card.id;
    if (readStates[id]) {
      card.classList.add('read');
    }
  });

  function updateProgress() {
    const totalCount = cards.length;
    const readCount = document.querySelectorAll('.detail-accordion-card.read').length;
    
    // Update count display
    if (countText) {
      countText.textContent = `${readCount}/${totalCount} read`;
    }

    // Update status subtext
    if (statusText) {
      if (readCount === 0) {
        statusText.textContent = 'Nice start — keep going';
      } else if (readCount <= Math.floor(totalCount / 3)) {
        statusText.textContent = 'Doing great — learning more';
      } else if (readCount < totalCount) {
        statusText.textContent = 'Almost there — well prepared!';
      } else {
        statusText.textContent = 'All read — you are ready to trek!';
      }
    }

    // Update progress ring SVG
    if (bar) {
      const radius = 18;
      const circumference = 2 * Math.PI * radius; // 113.1
      const percent = (readCount / totalCount) * 100;
      const offset = circumference - (percent / 100) * circumference;
      bar.style.strokeDashoffset = offset;
    }
  }

  // Click handler to expand/collapse and mark as read
  cards.forEach(card => {
    const header = card.querySelector('.detail-accordion-header');
    const content = card.querySelector('.detail-accordion-content');
    const id = card.getAttribute('data-detail-id') || card.id;

    if (!header || !content) return;

    header.addEventListener('click', () => {
      if (content.style.display === 'none') {
        content.style.display = '';
      }

      const isExpanded = card.classList.contains('active');

      if (isExpanded) {
        card.classList.remove('active');
        content.style.maxHeight = '';
      } else {
        // Collapse other cards first to make it a clean accordion
        const otherCards = document.querySelectorAll('.detail-accordion-card.active');
        otherCards.forEach(c => {
          if (c !== card) {
            c.classList.remove('active');
            const otherContent = c.querySelector('.detail-accordion-content');
            if (otherContent) otherContent.style.maxHeight = '';
          }
        });

        // Expand this card
        card.classList.add('active');
        const height = content.scrollHeight > 0 ? content.scrollHeight : 3000;
        content.style.maxHeight = height + 'px';

        // Mark as read if not already read
        if (!card.classList.contains('read')) {
          card.classList.add('read');
          readStates[id] = true;
          try {
            localStorage.setItem(storageKey, JSON.stringify(readStates));
          } catch (e) {
            console.error("Error saving read states:", e);
          }
          updateProgress();
        }
      }
    });

    // Make sure initial active content is sized properly (if any starts expanded)
    if (card.classList.contains('active')) {
      if (content.style.display === 'none') content.style.display = '';
      const height = content.scrollHeight > 0 ? content.scrollHeight : 3000;
      content.style.maxHeight = height + 'px';
    }
  });

  // Setup Guide Category Filters, Live Search & Expand/Collapse Toggle
  const categoryBtns = document.querySelectorAll('.guide-pill-btn');
  const searchInput = document.getElementById('guideSearchInput');
  const clearBtn = document.getElementById('guideSearchClearBtn');
  const toggleAllBtn = document.getElementById('guidesToggleAllBtn');
  const accordionWrapper = document.getElementById('detailsAccordionWrapper');

  let noResultsMsg = document.getElementById('guideSearchNoResults');
  if (!noResultsMsg && accordionWrapper) {
    noResultsMsg = document.createElement('div');
    noResultsMsg.id = 'guideSearchNoResults';
    noResultsMsg.style.cssText = 'display: none; text-align: center; padding: 36px 20px; background: #f8fafc; border: 1.5px dashed #cbd5e1; border-radius: 14px; margin-bottom: 24px;';
    noResultsMsg.innerHTML = '<p style="font-size: 1.05rem; font-weight: 700; color: var(--color-primary-navy); margin-bottom: 6px;">No guides found</p><p style="font-size: 0.9rem; color: var(--color-neutral-500); margin: 0;">Try searching for a different keyword or switch to the "All Guides" tab.</p>';
    accordionWrapper.parentNode.insertBefore(noResultsMsg, accordionWrapper.nextSibling);
  }

  function applyGuideFilters() {
    const activeBtn = document.querySelector('.guide-pill-btn.active');
    const activeCat = activeBtn ? activeBtn.getAttribute('data-filter') : 'all';
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    cards.forEach(card => {
      const cardCat = card.getAttribute('data-guide-category');
      const matchesCat = (activeCat === 'all' || !activeCat || cardCat === activeCat);
      
      let matchesSearch = true;
      if (query) {
        const titleEl = card.querySelector('.detail-accordion-title');
        const textEl = card.querySelector('.detail-accordion-content');
        const titleText = titleEl ? titleEl.textContent.toLowerCase() : '';
        const bodyText = textEl ? textEl.textContent.toLowerCase() : '';
        matchesSearch = titleText.includes(query) || bodyText.includes(query);
      }

      if (matchesCat && matchesSearch) {
        card.style.display = 'block';
        visibleCount++;
      } else {
        card.style.display = 'none';
        if (card.classList.contains('active')) {
          card.classList.remove('active');
          const content = card.querySelector('.detail-accordion-content');
          if (content) content.style.maxHeight = '';
        }
      }
    });

    if (noResultsMsg) {
      noResultsMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  if (categoryBtns.length) {
    categoryBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        categoryBtns.forEach(b => {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        applyGuideFilters();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      if (clearBtn) {
        clearBtn.style.display = searchInput.value.length > 0 ? 'flex' : 'none';
      }
      applyGuideFilters();
    });
  }

  if (clearBtn && searchInput) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      clearBtn.style.display = 'none';
      applyGuideFilters();
      searchInput.focus();
    });
  }

  if (toggleAllBtn) {
    toggleAllBtn.addEventListener('click', () => {
      const isExpanded = toggleAllBtn.classList.toggle('expanded');
      const textSpan = toggleAllBtn.querySelector('span');
      if (textSpan) textSpan.textContent = isExpanded ? 'Collapse All' : 'Expand All';

      cards.forEach(card => {
        if (card.style.display === 'none') return;
        const content = card.querySelector('.detail-accordion-content');
        if (!content) return;

        if (content.style.display === 'none') content.style.display = '';

        if (isExpanded) {
          card.classList.add('active');
          const height = content.scrollHeight > 0 ? content.scrollHeight : 3000;
          content.style.maxHeight = height + 'px';
          if (!card.classList.contains('read')) {
            card.classList.add('read');
            const id = card.getAttribute('data-detail-id') || card.id;
            readStates[id] = true;
          }
        } else {
          card.classList.remove('active');
          content.style.maxHeight = '';
        }
      });

      if (isExpanded) {
        try {
          localStorage.setItem(storageKey, JSON.stringify(readStates));
        } catch (e) {}
        updateProgress();
      }
    });
  }

  // Run progress calculation on load
  updateProgress();
}

// Setup Collapsible Group Discount Accordion
function setupDiscountAccordion() {
  const toggleBtn = document.getElementById('booking-discount-toggle');
  const content = document.getElementById('booking-discount-content');
  const chevron = document.getElementById('booking-discount-chevron');

  if (toggleBtn && content && chevron) {
    toggleBtn.addEventListener('click', () => {
      const isOpen = content.classList.toggle('open');
      chevron.classList.toggle('open', isOpen);
    });
  }
}

// Setup Interactive Booking Dates & Availability Section
function setupDatesAndAvailability() {
  const modeBtns = document.querySelectorAll('.dates-mode-btn');
  const groupView = document.getElementById('dates-group-view');
  const privateView = document.getElementById('dates-private-view');

  if (!groupView || !privateView) return;

  const MONTH_CODES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const YEARS_TO_SHOW = 4;
  const INITIAL_VISIBLE = 4;
  const LIVE_SYNC_THROTTLE_MS = 5000;

  const escapeAttr = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  const getTodayMidnight = () => {
    const testVal = typeof window.__NAMASTE_TEST_TODAY__ === 'string' ? window.__NAMASTE_TEST_TODAY__.trim() : '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(testVal)) {
      const [y, m, d] = testVal.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  };

  const toDateKey = (dt) => `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;

  const resolveApiBase = () => {
    if (typeof window.NHT_API_BASE_URL === 'string' && window.NHT_API_BASE_URL.trim()) {
      return window.NHT_API_BASE_URL.trim().replace(/\/+$/, '');
    }
    const meta = document.querySelector('meta[name="nht-api-base"]');
    if (meta && meta.content && meta.content.trim()) {
      return meta.content.trim().replace(/\/+$/, '');
    }
    const host = window.location && window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return '';
    }
    return 'https://api.namastehikingtrek.com';
  };

  const detectPackageIdentity = () => {
    const attrEntity = (groupView.getAttribute('data-entity-type') || '').trim().toLowerCase();
    const attrSlug = (groupView.getAttribute('data-package-slug') || '').trim().toLowerCase();
    if ((attrEntity === 'trek' || attrEntity === 'tour') && attrSlug) {
      return { entityType: attrEntity, slug: attrSlug };
    }
    const path = String((window.location && window.location.pathname) || '')
      .replace(/\/+$/, '')
      .replace(/\.html$/i, '');
    const trekMatch = path.match(/(?:^|\/)treks\/([^/]+)$/i);
    if (trekMatch) {
      return { entityType: 'trek', slug: decodeURIComponent(trekMatch[1]).toLowerCase() };
    }
    const tourMatch = path.match(/(?:^|\/)tour\/([^/]+)$/i);
    if (tourMatch) {
      return { entityType: 'tour', slug: decodeURIComponent(tourMatch[1]).toLowerCase() };
    }
    return null;
  };

  // Extract trek metadata cleanly from the existing page DOM
  const calendarMount = document.getElementById('dual-calendar-mount');
  const durationDays = Math.max(1, parseInt((calendarMount && calendarMount.getAttribute('data-duration')) || '14', 10) || 14);
  const heroTitleEl = document.querySelector('.trek-hero-title, h1');
  const trekTitle = (heroTitleEl && heroTitleEl.textContent.trim()) || 'Himalayan Trek';
  const existingPriceEl = groupView.querySelector('.departure-price .price-val') ||
    document.querySelector('.sidebar-price-value, .booking-price-amount');
  const priceText = (existingPriceEl && existingPriceEl.textContent.trim()) || '$1,345';
  const packageIdentity = detectPackageIdentity();

  const mapApiDeparturesToRows = (pkg) => {
    const deps = Array.isArray(pkg && pkg.departures) ? pkg.departures : [];
    const pkgTitle = (pkg && pkg.title) || trekTitle;
    const pkgDuration = Math.max(1, Number(pkg && pkg.durationDays) || durationDays);
    const daysWord = pkgDuration === 1 ? 'Day' : 'Days';
    const pkgDefaultPrice = pkg && Number(pkg.priceUsd) > 0
      ? `$${Math.round(Number(pkg.priceUsd)).toLocaleString('en-US')}`
      : priceText;

    return deps.map((d) => {
      const startIso = String(d.startIso || '').trim();
      const endIso = String(d.endIso || '').trim();
      let startDt = null;
      let endDt = null;

      if (/^\d{4}-\d{2}-\d{2}$/.test(startIso)) {
        const [sy, sm, sd] = startIso.split('-').map(Number);
        startDt = new Date(sy, sm - 1, sd);
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(endIso)) {
        const [ey, em, ed] = endIso.split('-').map(Number);
        endDt = new Date(ey, em - 1, ed);
      } else if (startDt) {
        endDt = new Date(startDt.getFullYear(), startDt.getMonth(), startDt.getDate() + pkgDuration - 1);
      }

      let rangeText = '';
      if (startDt && endDt) {
        rangeText = startDt.getFullYear() === endDt.getFullYear()
          ? `${MONTH_SHORT[startDt.getMonth()]} ${startDt.getDate()} – ${MONTH_SHORT[endDt.getMonth()]} ${endDt.getDate()}, ${endDt.getFullYear()}`
          : `${MONTH_SHORT[startDt.getMonth()]} ${startDt.getDate()}, ${startDt.getFullYear()} – ${MONTH_SHORT[endDt.getMonth()]} ${endDt.getDate()}, ${endDt.getFullYear()}`;
      } else if (d.startDate && d.endDate) {
        rangeText = `${d.startDate} – ${d.endDate}`;
      } else {
        rangeText = d.startDate || d.endDate || 'Flexible Date';
      }

      const yearNum = startDt ? startDt.getFullYear() : (Number(d.year) || 0);
      const monthIndex = startDt
        ? startDt.getMonth()
        : (typeof d.monthIndex === 'number' && d.monthIndex >= 0 && d.monthIndex < 12 ? d.monthIndex : 99);
      const monthCode = monthIndex < 12
        ? MONTH_CODES[monthIndex]
        : String(d.monthCode || 'TBD').trim().toUpperCase();
      const dayPadded = startDt
        ? String(startDt.getDate()).padStart(2, '0')
        : (d.day ? String(d.day).padStart(2, '0') : '--');

      const toneRaw = String(d.statusTone || 'available').toLowerCase();
      const statusTone = toneRaw === 'available' ? '' : toneRaw;
      const statusText = String(d.status || 'AVAILABLE').trim().toUpperCase();
      const spotsLeft = String(d.spotsLeft || '').trim();
      const rowPrice = String(d.price || '').trim() || pkgDefaultPrice;
      const inquiryRange = rangeText.replace('–', '-');

      return {
        startIso,
        year: yearNum,
        yearKey: yearNum ? String(yearNum) : 'OPEN',
        monthIndex,
        monthCode,
        dayPadded,
        rangeLabel: `${rangeText} (${pkgDuration} ${daysWord})`,
        statusText,
        statusTone,
        spotsLeft,
        priceVal: rowPrice,
        inquiryTitle: `${pkgTitle} (${inquiryRange})`
      };
    });
  };

  // 1. Toggle between Group Joining & Private Date mode
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const mode = btn.getAttribute('data-mode');
      if (mode === 'group') {
        groupView.style.display = 'block';
        privateView.style.display = 'none';
      } else {
        groupView.style.display = 'none';
        privateView.style.display = 'block';
      }
    });
  });

  // 2. Group Joining: Rolling 4-Year Filter Pills + Auto-Expiring Months & Departures
  const topbar = groupView.querySelector('.dates-group-topbar');
  const legacyYearBadge = groupView.querySelector('.dates-year-badge');
  if (legacyYearBadge) legacyYearBadge.remove();

  let yearTabsContainer = groupView.querySelector('.dates-year-tabs');
  if (!yearTabsContainer) {
    yearTabsContainer = document.createElement('div');
    yearTabsContainer.className = 'dates-year-tabs';
    yearTabsContainer.setAttribute('role', 'tablist');
    yearTabsContainer.setAttribute('aria-label', 'Select departure year');
    if (topbar && topbar.parentNode) {
      topbar.parentNode.insertBefore(yearTabsContainer, topbar);
    } else {
      groupView.prepend(yearTabsContainer);
    }
  }

  let monthTabsContainer = groupView.querySelector('.dates-month-tabs');
  if (!monthTabsContainer && topbar) {
    monthTabsContainer = document.createElement('div');
    monthTabsContainer.className = 'dates-month-tabs';
    topbar.appendChild(monthTabsContainer);
  }

  let summaryEl = groupView.querySelector('.dates-upcoming-summary');
  if (!summaryEl && topbar) {
    summaryEl = document.createElement('span');
    summaryEl.className = 'dates-upcoming-summary';
    topbar.appendChild(summaryEl);
  }

  const departureListEl = groupView.querySelector('.dates-departure-list');
  const loadMoreWrapper = groupView.querySelector('.dates-load-more-wrapper');
  const loadMoreBtn = document.getElementById('btn-load-more-dates');
  let useCmsDepartures = groupView.getAttribute('data-cms-departures') === 'true';
  let liveDeparturesLoaded = useCmsDepartures;
  let lastLiveSyncMs = 0;

  const parseCmsDepartures = () => {
    if (!useCmsDepartures || !departureListEl) return [];
    const rows = Array.from(departureListEl.querySelectorAll('.departure-item-row'));
    const parsed = [];
    for (const row of rows) {
      const startIso = (row.getAttribute('data-start-date') || '').trim();
      const dayPadded = (row.querySelector('.calendar-day-num')?.textContent || '--').trim();
      const monthCode = (row.getAttribute('data-month') || row.querySelector('.calendar-month-txt')?.textContent || 'TBD').trim().toUpperCase();
      const yearAttr = (row.getAttribute('data-year') || '').trim();
      const yearNum = /^\d{4}$/.test(yearAttr) ? Number(yearAttr) : 0;
      const monthIndex = MONTH_CODES.indexOf(monthCode);
      const rangeLabel = (row.querySelector('.departure-title')?.textContent || '').trim();
      const statusText = (row.querySelector('.departure-status-pill')?.textContent || 'AVAILABLE').trim().toUpperCase();
      const statusTone = (row.getAttribute('data-status-tone') || '').trim();
      const spotsLeft = (row.getAttribute('data-spots-left') || row.querySelector('.departure-spots-meta')?.textContent || '').trim();
      const rowPrice = (row.querySelector('.departure-price .price-val')?.textContent || priceText).trim();
      const inquiryTitle = (row.querySelector('.btn-book-now')?.getAttribute('data-trek-title') || `${trekTitle} (${rangeLabel})`).trim();
      parsed.push({
        startIso,
        year: yearNum,
        yearKey: yearNum ? String(yearNum) : 'OPEN',
        monthIndex: monthIndex >= 0 ? monthIndex : 99,
        monthCode,
        dayPadded,
        rangeLabel,
        statusText,
        statusTone,
        spotsLeft,
        priceVal: rowPrice,
        inquiryTitle
      });
    }
    return parsed;
  };

  let cmsRawDepartures = parseCmsDepartures();

  const buildCmsSchedule = (todayMidnight) => {
    if (!cmsRawDepartures.length) return [];
    const todayTime = todayMidnight.getTime();

    const effectiveDeps = cmsRawDepartures.filter((dep) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dep.startIso)) return true;
      const [y, m, d] = dep.startIso.split('-').map(Number);
      const dt = new Date(y, m - 1, d);
      return dt.getTime() >= todayTime;
    });

    if (!effectiveDeps.length) return [];

    const yearMap = new Map();
    for (const dep of effectiveDeps) {
      const yKey = dep.year || 9999;
      if (!yearMap.has(yKey)) {
        yearMap.set(yKey, { year: dep.year, yearKey: dep.yearKey, monthsMap: new Map() });
      }
      const yearBucket = yearMap.get(yKey);
      if (!yearBucket.monthsMap.has(dep.monthIndex)) {
        yearBucket.monthsMap.set(dep.monthIndex, {
          monthIndex: dep.monthIndex,
          monthCode: dep.monthCode,
          monthShort: dep.monthIndex < 12 ? MONTH_SHORT[dep.monthIndex] : dep.monthCode,
          departures: []
        });
      }
      yearBucket.monthsMap.get(dep.monthIndex).departures.push(dep);
    }

    return Array.from(yearMap.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([, bucket]) => ({
        year: bucket.year,
        yearKey: bucket.yearKey,
        months: Array.from(bucket.monthsMap.values())
          .sort((a, b) => a.monthIndex - b.monthIndex)
          .map((m) => ({
            ...m,
            departures: m.departures.sort((a, b) => {
              const aDay = parseInt(a.dayPadded, 10) || 99;
              const bDay = parseInt(b.dayPadded, 10) || 99;
              return aDay - bDay;
            })
          }))
      }))
      .filter((y) => y.months.length > 0);
  };

  let lastDateKey = '';
  let schedule = [];
  let activeYear = null;
  let activeMonthCode = null;
  let expanded = false;

  function renderGroupSchedule() {
    if (!liveDeparturesLoaded && packageIdentity) {
      yearTabsContainer.innerHTML = '';
      if (monthTabsContainer) monthTabsContainer.innerHTML = '';
      if (summaryEl) summaryEl.textContent = 'Loading live departures…';
      if (departureListEl) {
        departureListEl.innerHTML = '<div style="text-align:center; padding: 28px 16px; color: var(--color-neutral-500);">Loading scheduled group departures…</div>';
      }
      if (loadMoreWrapper) loadMoreWrapper.style.display = 'none';
      return;
    }

    if (!schedule.length) {
      yearTabsContainer.innerHTML = '';
      if (monthTabsContainer) monthTabsContainer.innerHTML = '';
      if (summaryEl) summaryEl.textContent = '';
      if (departureListEl) {
        const hasPrivateBtn = Array.from(modeBtns).some((b) => b.getAttribute('data-mode') === 'private');
        departureListEl.innerHTML = `<div style="text-align:center; padding: 28px 16px; color: var(--color-neutral-500);">No upcoming group departures are currently scheduled for this trip.${hasPrivateBtn ? ' <button type="button" class="btn-switch-private-inline" style="background:none;border:none;color:#047857;font-weight:700;text-decoration:underline;cursor:pointer;padding:0;font-size:inherit;">Switch to Private Date</button> to pick your own dates.' : ' Click <strong>Make an Enquiry</strong> to pick your preferred dates.'}</div>`;
        const switchBtn = departureListEl.querySelector('.btn-switch-private-inline');
        if (switchBtn) {
          switchBtn.addEventListener('click', () => {
            const privateModeBtn = Array.from(modeBtns).find((b) => b.getAttribute('data-mode') === 'private');
            if (privateModeBtn) privateModeBtn.click();
          });
        }
      }
      if (loadMoreWrapper) loadMoreWrapper.style.display = 'none';
      return;
    }

    let yearObj = schedule.find(y => y.year === activeYear);
    if (!yearObj) {
      yearObj = schedule[0];
      activeYear = yearObj.year;
    }

    let monthObj = yearObj.months.find(m => m.monthCode === activeMonthCode);
    if (!monthObj) {
      monthObj = yearObj.months[0];
      activeMonthCode = monthObj.monthCode;
    }

    // Render year filter pills (skip placeholder year 0 for unparsed CMS dates)
    const realYears = schedule.filter(y => y.year > 0);
    yearTabsContainer.style.display = realYears.length ? '' : 'none';
    yearTabsContainer.innerHTML = realYears.map(y => {
      const isActive = y.year === activeYear;
      return `<button type="button" class="dates-year-btn${isActive ? ' active' : ''}" role="tab" aria-selected="${isActive}" aria-pressed="${isActive}" data-year="${y.year}">${y.year}</button>`;
    }).join('');

    yearTabsContainer.querySelectorAll('.dates-year-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const pickedYear = parseInt(btn.getAttribute('data-year'), 10);
        if (pickedYear === activeYear) return;
        activeYear = pickedYear;
        const nextYearObj = schedule.find(y => y.year === activeYear);
        activeMonthCode = nextYearObj && nextYearObj.months[0] ? nextYearObj.months[0].monthCode : null;
        expanded = false;
        renderGroupSchedule();
      });
    });

    // Render non-expired month tabs for active year
    if (monthTabsContainer) {
      monthTabsContainer.innerHTML = yearObj.months.map(m => {
        const isActive = m.monthCode === activeMonthCode;
        return `<button type="button" class="dates-month-tab${isActive ? ' active' : ''}" data-month="${m.monthCode}">${m.monthCode}</button>`;
      }).join('');

      monthTabsContainer.querySelectorAll('.dates-month-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          const pickedMonth = tab.getAttribute('data-month');
          if (pickedMonth === activeMonthCode) return;
          activeMonthCode = pickedMonth;
          expanded = false;
          renderGroupSchedule();
        });
      });
    }

    const totalCount = monthObj.departures.length;
    if (summaryEl) {
      const yearLabel = activeYear > 0 ? ` ${activeYear}` : '';
      summaryEl.textContent = `${totalCount} upcoming departure${totalCount === 1 ? '' : 's'} · ${monthObj.monthShort}${yearLabel}`;
    }

    // Render departure rows (first INITIAL_VISIBLE shown unless expanded)
    if (departureListEl) {
      departureListEl.innerHTML = monthObj.departures.map((dep, idx) => {
        const isExtra = idx >= INITIAL_VISIBLE;
        const hideAttr = isExtra && !expanded ? ' style="display: none;"' : '';
        const statusText = dep.statusText || 'AVAILABLE';
        const statusClass = dep.statusTone
          ? `departure-status-pill departure-status-pill--${dep.statusTone}`
          : 'departure-status-pill';
        const spotsHtml = dep.spotsLeft
          ? `\n                      <span class="departure-spots-meta">${escapeAttr(dep.spotsLeft)}</span>`
          : '';
        const rowPrice = dep.priceVal || priceText;
        const isSoldOut = dep.statusTone === 'soldout';
        const actionBtnHtml = isSoldOut
          ? `<button type="button" class="btn-book-now" disabled style="opacity:0.55;cursor:not-allowed;">Sold Out</button>`
          : `<button type="button" class="btn-book-now open-inquiry-btn" data-trek-title="${escapeAttr(dep.inquiryTitle)}">Book Now</button>`;
        return `
                  <div class="departure-item-row${isExtra ? ' extra-date' : ''}" data-year="${dep.yearKey || dep.year}" data-month="${dep.monthCode}"${dep.startIso ? ` data-start-date="${escapeAttr(dep.startIso)}"` : ''}${dep.statusTone ? ` data-status-tone="${escapeAttr(dep.statusTone)}"` : ''}${dep.spotsLeft ? ` data-spots-left="${escapeAttr(dep.spotsLeft)}"` : ''}${hideAttr}>
                    <div class="departure-date-badge">
                      <div class="calendar-ring-dots"><span></span><span></span><span></span></div>
                      <div class="calendar-day-num">${escapeAttr(dep.dayPadded)}</div>
                      <div class="calendar-month-txt">${escapeAttr(dep.monthCode)}</div>
                    </div>
                    <div class="departure-info">
                      <div class="departure-title">${escapeAttr(dep.rangeLabel)}</div>
                      <span class="${escapeAttr(statusClass)}">${escapeAttr(statusText)}</span>${spotsHtml}
                    </div>
                    <div class="departure-action">
                      <div class="departure-price"><span class="price-val">${escapeAttr(rowPrice)}</span> <span class="price-unit">pp</span></div>
                      ${actionBtnHtml}
                    </div>
                  </div>`;
      }).join('');
    }

    // Smart Load More visibility & copy
    if (loadMoreBtn && loadMoreWrapper) {
      if (totalCount > INITIAL_VISIBLE) {
        loadMoreWrapper.style.display = '';
        const hiddenCount = totalCount - INITIAL_VISIBLE;
        loadMoreBtn.textContent = expanded ? 'Show fewer dates' : `Load more dates (${hiddenCount} more)`;
      } else {
        loadMoreWrapper.style.display = 'none';
      }
    }
  }

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener('click', () => {
      expanded = !expanded;
      renderGroupSchedule();
    });
  }

  // 3. Private Date Interactive Dual Calendar Widget (auto-synced to today with expired dates blocked)
  const selectedText = document.getElementById('private-selected-date-text');
  const selectBtn = document.getElementById('btn-select-private-date');

  let todayMidnight = getTodayMidnight();
  let currentYear = todayMidnight.getFullYear();
  let currentMonth = todayMidnight.getMonth();
  let selectedStartDate = null;

  function renderCalendar() {
    if (!calendarMount) return;

    const minYear = todayMidnight.getFullYear();
    const minMonth = todayMidnight.getMonth();
    const maxTotalMonths = (minYear + YEARS_TO_SHOW) * 12 + minMonth;
    const currentTotalMonths = currentYear * 12 + currentMonth;
    const minTotalMonths = minYear * 12 + minMonth;

    if (currentTotalMonths < minTotalMonths) {
      currentYear = minYear;
      currentMonth = minMonth;
    }

    const disablePrev = (currentYear === minYear && currentMonth === minMonth);
    const disableNext = (currentYear * 12 + currentMonth + 1) >= maxTotalMonths;

    let html = '';

    // Render 2 side-by-side consecutive months
    for (let i = 0; i < 2; i++) {
      const mDate = new Date(currentYear, currentMonth + i, 1);
      const year = mDate.getFullYear();
      const month = mDate.getMonth();
      const monthName = MONTH_NAMES[month];

      const firstDayIndex = new Date(year, month, 1).getDay();
      const daysInMonth = new Date(year, month + 1, 0).getDate();

      const prevNavBtn = (i === 0) ? `
        <button type="button" class="calendar-nav-btn prev-month-btn" aria-label="Previous month"${disablePrev ? ' disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>` : '<span></span>';

      const nextNavBtn = (i === 1) ? `
        <button type="button" class="calendar-nav-btn next-month-btn" aria-label="Next month"${disableNext ? ' disabled' : ''}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>` : '<span></span>';

      html += `
        <div class="calendar-month-block">
          <div class="calendar-header-nav">
            ${prevNavBtn}
            <div class="calendar-month-title">
              ${monthName} ${year}
            </div>
            ${nextNavBtn}
          </div>
          <div class="calendar-weekdays-grid">
            <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
          </div>
          <div class="calendar-days-grid">
      `;

      for (let e = 0; e < firstDayIndex; e++) {
        html += `<div class="cal-day-cell empty"></div>`;
      }

      const todayTime = todayMidnight.getTime();
      const offsetDays = durationDays - 1;

      for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const thisDate = new Date(year, month, day);
        const thisTime = thisDate.getTime();
        const isPast = thisTime <= todayTime;

        const cellClasses = ['cal-day-cell'];
        if (isPast) {
          cellClasses.push('disabled');
        }

        if (selectedStartDate && !isPast) {
          const startTime = selectedStartDate.getTime();
          const endTime = startTime + offsetDays * 86400000;
          if (thisTime === startTime) {
            cellClasses.push('selected');
          } else if (thisTime > startTime && thisTime <= endTime) {
            cellClasses.push('in-range');
          }
        }

        html += `
          <div class="${cellClasses.join(' ')}" data-date="${dateStr}" ${isPast ? 'title="Past date unavailable"' : ''}>
            ${day}
          </div>
        `;
      }

      html += `
          </div>
        </div>
      `;
    }

    calendarMount.innerHTML = html;

    const prevBtn = calendarMount.querySelector('.prev-month-btn');
    const nextBtn = calendarMount.querySelector('.next-month-btn');

    if (prevBtn && !prevBtn.disabled) {
      prevBtn.addEventListener('click', () => {
        currentMonth--;
        if (currentMonth < 0) {
          currentMonth = 11;
          currentYear--;
        }
        renderCalendar();
      });
    }

    if (nextBtn && !nextBtn.disabled) {
      nextBtn.addEventListener('click', () => {
        currentMonth++;
        if (currentMonth > 11) {
          currentMonth = 0;
          currentYear++;
        }
        renderCalendar();
      });
    }

    calendarMount.querySelectorAll('.cal-day-cell:not(.disabled):not(.empty)').forEach(cell => {
      cell.addEventListener('click', () => {
        const dateVal = cell.getAttribute('data-date');
        const [y, m, d] = dateVal.split('-').map(Number);
        selectedStartDate = new Date(y, m - 1, d);

        const endDate = new Date(selectedStartDate);
        endDate.setDate(endDate.getDate() + durationDays - 1);

        const startTxt = `${MONTH_SHORT[selectedStartDate.getMonth()]} ${selectedStartDate.getDate()}`;
        const endTxt = `${MONTH_SHORT[endDate.getMonth()]} ${endDate.getDate()}, ${endDate.getFullYear()}`;
        const rangeString = `${startTxt} – ${endTxt}`;

        if (selectedText) {
          selectedText.innerHTML = `<strong>Selected Date:</strong> ${rangeString} (${durationDays} Days)`;
        }

        if (selectBtn) {
          selectBtn.removeAttribute('disabled');
          const baseTitle = selectBtn.getAttribute('data-base-title') || `${trekTitle} Private Trek`;
          selectBtn.setAttribute('data-trek-title', `${baseTitle} (${rangeString})`);
        }

        renderCalendar();
      });
    });
  }

  async function syncLivePackageDepartures() {
    if (!packageIdentity) {
      liveDeparturesLoaded = true;
      renderGroupSchedule();
      return;
    }
    lastLiveSyncMs = Date.now();
    try {
      const base = resolveApiBase();
      const qs = new URLSearchParams({
        entityType: packageIdentity.entityType,
        slug: packageIdentity.slug,
      }).toString();
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timeoutId = controller ? setTimeout(() => controller.abort(), 12000) : null;
      let json = null;
      try {
        const res = await fetch(`${base}/api/v1/departures?${qs}`, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
          signal: controller ? controller.signal : undefined,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        json = await res.json();
      } finally {
        if (timeoutId) clearTimeout(timeoutId);
      }

      const payload = (json && json.data) || json;
      const pkgs = Array.isArray(payload && payload.packages) ? payload.packages : [];
      const matched = pkgs.find((p) => String(p.slug || '').toLowerCase() === packageIdentity.slug) || pkgs[0];

      if (matched) {
        cmsRawDepartures = mapApiDeparturesToRows(matched);
        useCmsDepartures = true;
        groupView.setAttribute('data-cms-departures', 'true');
      }
      liveDeparturesLoaded = true;
      schedule = buildCmsSchedule(todayMidnight);
      renderGroupSchedule();
    } catch {
      // Keep any SSR CMS departures visible, or show clean empty state if none
      liveDeparturesLoaded = true;
      schedule = buildCmsSchedule(todayMidnight);
      renderGroupSchedule();
    }
  }

  function refreshIfDateChanged(force = false) {
    const freshToday = getTodayMidnight();
    const freshKey = toDateKey(freshToday);
    if (!force && freshKey === lastDateKey) return;

    todayMidnight = freshToday;
    lastDateKey = freshKey;
    schedule = buildCmsSchedule(todayMidnight);
    renderGroupSchedule();

    if (selectedStartDate && selectedStartDate.getTime() <= todayMidnight.getTime()) {
      selectedStartDate = null;
      if (selectedText) {
        selectedText.textContent = 'Select a start date from the calendar.';
      }
      if (selectBtn) {
        selectBtn.setAttribute('disabled', '');
      }
    }
    if (calendarMount) {
      const minTotal = todayMidnight.getFullYear() * 12 + todayMidnight.getMonth();
      if (currentYear * 12 + currentMonth < minTotal) {
        currentYear = todayMidnight.getFullYear();
        currentMonth = todayMidnight.getMonth();
      }
      renderCalendar();
    }
  }

  refreshIfDateChanged(true);
  syncLivePackageDepartures();

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      refreshIfDateChanged(false);
      if (Date.now() - lastLiveSyncMs >= LIVE_SYNC_THROTTLE_MS) {
        syncLivePackageDepartures();
      }
    }
  });
  setInterval(() => refreshIfDateChanged(false), 60000);
}

// Setup Best Himalayan Trekking Reviews Section
function setupHimalayanReviews() {
  const tabBtns = document.querySelectorAll('.review-tab-btn');
  const panes = document.querySelectorAll('.review-pane-content');

  // 1. Tab Switcher
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetId = btn.getAttribute('data-target');
      panes.forEach(pane => {
        if (pane.id === targetId) {
          pane.style.display = 'block';
          pane.classList.add('active');
        } else {
          pane.style.display = 'none';
          pane.classList.remove('active');
        }
      });
    });
  });

  // 2. Video Player Modal Lightbox
  const videoCards = document.querySelectorAll('.video-review-card');
  const modal = document.getElementById('video-review-modal');
  const closeBtn = document.getElementById('video-modal-close');
  const modalTitle = document.getElementById('video-modal-title');
  const modalSub = document.getElementById('video-modal-sub');
  const player = document.getElementById('video-modal-player');

  if (modal) {
    const openVideoModal = (card) => {
      const trekker = card.getAttribute('data-trekker') || 'Trekker';
      const trek = card.getAttribute('data-trek') || 'Himalayan Trek';
      const videoUrl = card.getAttribute('data-video-url') || 'https://www.w3schools.com/html/mov_bbb.mp4';
      const bgImg = card.querySelector('.video-card-bg');

      if (modalTitle) modalTitle.textContent = `${trekker}'s Experience`;
      if (modalSub) modalSub.textContent = trek;
      if (player) {
        if (bgImg) player.poster = bgImg.src;
        player.src = videoUrl;
        player.play().catch(() => {});
      }

      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeVideoModal = () => {
      modal.classList.remove('active');
      if (player) {
        player.pause();
        player.currentTime = 0;
      }
      document.body.style.removeProperty('overflow');
    };

    videoCards.forEach(card => {
      card.addEventListener('click', () => openVideoModal(card));
    });

    if (closeBtn) closeBtn.addEventListener('click', closeVideoModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeVideoModal();
    });
  }

  // 3. Helpful Vote Buttons
  const helpfulBtns = document.querySelectorAll('.helpful-vote-btn');
  helpfulBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const countSpan = btn.querySelector('.vote-count');
      let votes = parseInt(btn.getAttribute('data-votes') || '0', 10);
      const isVoted = btn.classList.contains('voted');

      if (isVoted) {
        votes -= 1;
        btn.classList.remove('voted');
      } else {
        votes += 1;
        btn.classList.add('voted');
      }

      btn.setAttribute('data-votes', votes);
      if (countSpan) countSpan.textContent = votes;
    });
  });

  // 4. Photo Lightbox Trigger
  const photoThumbs = document.querySelectorAll('.review-photo-thumb');
  photoThumbs.forEach(thumb => {
    thumb.addEventListener('click', (e) => {
      e.stopPropagation();
      if (modal) {
        if (modalTitle) modalTitle.textContent = "Trek Photo Gallery";
        if (modalSub) modalSub.textContent = "Customer Uploaded Memory";
        if (player) player.style.display = 'none';

        let imgPreview = modal.querySelector('#photo-modal-img');
        if (!imgPreview) {
          imgPreview = document.createElement('img');
          imgPreview.id = 'photo-modal-img';
          imgPreview.style.cssText = 'width: 100%; max-height: 70vh; border-radius: 12px; object-fit: contain;';
          if (player && player.parentNode) {
            player.parentNode.appendChild(imgPreview);
          }
        }
        imgPreview.src = thumb.src;
        imgPreview.style.display = 'block';

        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  // Reset modal elements when closed
  if (modal && closeBtn) {
    closeBtn.addEventListener('click', () => {
      if (player) player.style.display = 'block';
      const imgPreview = modal.querySelector('#photo-modal-img');
      if (imgPreview) imgPreview.style.display = 'none';
    });
  }

  // 5. Sub-Platform Tab Switcher
  const platformSubTabs = document.querySelectorAll('.platform-sub-tab');
  const platformCards = document.querySelectorAll('.platform-review-item');
  const summaryCount = document.getElementById('platform-summary-count');
  const summaryScore = document.getElementById('platform-summary-score') || document.querySelector('.platform-summary-card .summary-score');

  const platformCounts = {
    google: '(1,549 Verified Reviews)',
    tripadvisor: '(380 Verified Reviews)',
    trustpilot: '(250 Verified Reviews)',
    sourceforge: '(120 Verified Reviews)'
  };

  platformSubTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      platformSubTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const targetPlatform = tab.getAttribute('data-platform');
      const customCount = tab.getAttribute('data-count');
      const customScore = tab.getAttribute('data-score');
      if (summaryCount) {
        const nextCount = customCount || platformCounts[targetPlatform];
        if (nextCount) summaryCount.textContent = nextCount;
      }
      if (summaryScore && customScore) {
        summaryScore.textContent = customScore;
      }

      const leaveBtn = document.getElementById('platform-leave-review-btn');
      if (leaveBtn) {
        const customLabel = tab.getAttribute('data-leave-label');
        const customUrl = tab.getAttribute('data-leave-url');
        if (customLabel) leaveBtn.textContent = customLabel;
        if (leaveBtn.tagName === 'A' && customUrl) {
          leaveBtn.setAttribute('href', customUrl);
        }
      }

      platformCards.forEach(card => {
        const cardPlatform = card.getAttribute('data-platform');
        if (cardPlatform === targetPlatform) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // 6. Review "See more" / "See less" text expander (Delegated listener)
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.review-see-more-btn');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();
    const parent = btn.closest('.review-body-text');
    const textContent = parent ? parent.querySelector('.review-text-content') : null;
    if (!textContent) return;

    const isExpanded = textContent.classList.contains('expanded');
    if (isExpanded) {
      textContent.classList.remove('expanded');
      btn.textContent = 'See more';
    } else {
      textContent.classList.add('expanded');
      btn.textContent = 'See less';
    }
  });
}

// 6. Categorized FAQ Section Handler
function setupFaqSection() {
  const categoryBtns = document.querySelectorAll('.faq-category-btn');
  const categoryPanels = document.querySelectorAll('.faq-category-content, .faq-category-panel, .faq-pane');
  const currentCategoryTitle = document.getElementById('faq-current-category-title');
  const expandAllBtn = document.getElementById('faq-expand-all-btn');

  if (!categoryBtns.length) return;

  // Category Tab Switcher
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      categoryBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const targetCat = btn.getAttribute('data-category') || btn.getAttribute('data-faq-cat');
      const catText = btn.innerText.trim();

      if (currentCategoryTitle) {
        currentCategoryTitle.textContent = catText;
      }

      categoryPanels.forEach(panel => {
        const matches = (panel.id === `faq-cat-${targetCat}` || panel.id === `faq-panel-${targetCat}` || panel.id === `faq-pane-${targetCat}`);
        if (matches) {
          panel.classList.add('active');
          panel.style.display = 'block';
        } else {
          panel.classList.remove('active');
          panel.style.display = 'none';
        }
      });

      // Reset Expand All button label
      if (expandAllBtn) {
        expandAllBtn.textContent = 'Expand All';
      }
    });
  });

  // Accordion Item Toggle
  document.querySelectorAll('.faq-item-question, .faq-question').forEach(q => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      if (item) {
        item.classList.toggle('active');
      }
    });
  });

  // Expand All / Collapse All Button
  if (expandAllBtn) {
    expandAllBtn.addEventListener('click', () => {
      const activePanel = document.querySelector('.faq-category-content.active, .faq-category-panel.active, .faq-pane.active') ||
                          Array.from(categoryPanels).find(p => getComputedStyle(p).display !== 'none');
      if (!activePanel) return;

      const items = activePanel.querySelectorAll('.faq-item');
      const isExpanded = expandAllBtn.textContent.trim() === 'Collapse All';

      items.forEach(item => {
        if (isExpanded) {
          item.classList.remove('active');
        } else {
          item.classList.add('active');
        }
      });

      expandAllBtn.textContent = isExpanded ? 'Expand All' : 'Collapse All';
    });
  }
}

// Setup Intro "Learn more" Toggle
function setupIntroExpand() {
  const toggleBtn = document.querySelector('[data-intro-toggle]') || document.getElementById('trek-toggle-btn') || document.getElementById('ebc-toggle-btn');
  const moreText = document.querySelector('[data-intro-more]') || document.getElementById('trek-more-text') || document.getElementById('ebc-more-text');
  if (!toggleBtn || !moreText || toggleBtn.dataset.boundIntro === '1') return;
  toggleBtn.dataset.boundIntro = '1';

  toggleBtn.addEventListener('click', () => {
    const isHidden = getComputedStyle(moreText).display === 'none';
    const showValue = moreText.tagName === 'DIV' ? 'block' : 'inline';
    moreText.style.display = isHidden ? showValue : 'none';
    toggleBtn.innerHTML = isHidden
      ? 'Learn less <span style="font-size: 1.1rem; margin-left: 2px;">↑</span>'
      : 'Learn more <span style="font-size: 1.1rem; margin-left: 2px;">→</span>';
  });
}

// Setup Photo Gallery Lightbox ("See all photos" & collage clicks)
function setupPhotoGalleryLightbox() {
  const collageImgs = Array.from(document.querySelectorAll('.trek-gallery-collage img, .gallery-grid img'));
  const itineraryImgs = Array.from(document.querySelectorAll('.itinerary-photos-grid img'));
  const allImgs = [];
  const seenSrc = new Set();

  [...collageImgs, ...itineraryImgs].forEach((img) => {
    const src = img.getAttribute('src') || img.src;
    if (!src || seenSrc.has(src)) return;
    seenSrc.add(src);
    allImgs.push({
      src,
      alt: img.getAttribute('alt') || 'Himalayan Trek Photo'
    });
  });

  if (!allImgs.length) return;

  let modal = document.getElementById('trek-gallery-lightbox');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'trek-gallery-lightbox';
    modal.className = 'trek-gallery-lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-label', 'Trek Photo Gallery');
    modal.innerHTML = `
      <div class="trek-gallery-lightbox-card">
        <div class="trek-gallery-lightbox-top">
          <span class="trek-gallery-lightbox-counter">1 / ${allImgs.length}</span>
          <button type="button" class="trek-gallery-lightbox-close" aria-label="Close photo gallery">&times;</button>
        </div>
        <div class="trek-gallery-lightbox-stage">
          <button type="button" class="trek-gallery-lightbox-nav prev" aria-label="Previous photo">&#8249;</button>
          <img src="" alt="">
          <button type="button" class="trek-gallery-lightbox-nav next" aria-label="Next photo">&#8250;</button>
        </div>
        <div class="trek-gallery-lightbox-caption"></div>
      </div>
    `;
    document.body.appendChild(modal);
  }

  const counterEl = modal.querySelector('.trek-gallery-lightbox-counter');
  const stageImg = modal.querySelector('.trek-gallery-lightbox-stage img');
  const captionEl = modal.querySelector('.trek-gallery-lightbox-caption');
  const closeBtn = modal.querySelector('.trek-gallery-lightbox-close');
  const prevBtn = modal.querySelector('.trek-gallery-lightbox-nav.prev');
  const nextBtn = modal.querySelector('.trek-gallery-lightbox-nav.next');

  let currentIndex = 0;

  const showPhoto = (idx) => {
    currentIndex = (idx + allImgs.length) % allImgs.length;
    const item = allImgs[currentIndex];
    if (stageImg) {
      stageImg.src = item.src;
      stageImg.alt = item.alt;
    }
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${allImgs.length}`;
    if (captionEl) captionEl.textContent = item.alt;
  };

  const openGallery = (startIndex = 0) => {
    showPhoto(startIndex);
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  const closeGallery = () => {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('.trek-gallery-see-all-btn, .open-gallery-trigger').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const innerImg = trigger.querySelector('img');
      const idx = innerImg ? allImgs.findIndex((i) => i.src === innerImg.getAttribute('src')) : 0;
      openGallery(idx >= 0 ? idx : 0);
    });
  });

  collageImgs.forEach((img) => {
    img.addEventListener('click', (e) => {
      e.preventDefault();
      const idx = allImgs.findIndex((i) => i.src === img.getAttribute('src'));
      openGallery(idx >= 0 ? idx : 0);
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', closeGallery);
  if (prevBtn) prevBtn.addEventListener('click', () => showPhoto(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showPhoto(currentIndex + 1));
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeGallery();
  });
  document.addEventListener('keydown', (e) => {
    if (!modal.classList.contains('active')) return;
    if (e.key === 'Escape') closeGallery();
    if (e.key === 'ArrowLeft') showPhoto(currentIndex - 1);
    if (e.key === 'ArrowRight') showPhoto(currentIndex + 1);
  });
}

// Initialise everything on page load
function initTrekDetails() {
  const detailsWrapper = document.querySelector('[data-trek-details-wrapper]');
  const trekKey = detailsWrapper ? detailsWrapper.getAttribute('data-trek-key') : 'ebc';

  const safeRun = (fn, label) => {
    try {
      fn();
    } catch (e) {
      console.warn(`[initTrekDetails] Error initializing ${label}:`, e);
    }
  };

  safeRun(() => setupIntroExpand(), 'setupIntroExpand');
  safeRun(() => setupPhotoGalleryLightbox(), 'setupPhotoGalleryLightbox');
  safeRun(() => setupSubNavScrollSpy(), 'setupSubNavScrollSpy');
  safeRun(() => setupAccordions(), 'setupAccordions');
  safeRun(() => setupGearChecklist(trekKey), 'setupGearChecklist');
  safeRun(() => setupBookingCalculator(), 'setupBookingCalculator');
  safeRun(() => setupReadTracker(trekKey), 'setupReadTracker');
  safeRun(() => setupDiscountAccordion(), 'setupDiscountAccordion');
  safeRun(() => setupDatesAndAvailability(), 'setupDatesAndAvailability');
  safeRun(() => setupHimalayanReviews(), 'setupHimalayanReviews');
  safeRun(() => setupFaqSection(), 'setupFaqSection');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTrekDetails);
} else {
  initTrekDetails();
}


