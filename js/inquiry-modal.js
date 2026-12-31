/**
 * Custom Itinerary & Inquiry Modal Handler
 * Renders the unified "Plan Your Himalayan Adventure" inquiry form inside #inquiry-modal
 * on every page, auto-preselects the clicked trek/tour when applicable, and delivers
 * all modal inquiries to info@namastehikingtrek.com via NamasteFormDelivery.
 */

import {
  injectInquiryWidgetStyles,
  buildInquiryFormFieldsHTML,
  initInquiryFormWidget
} from './inquiry-form-widget.js';

let currentTrekTitle = '';
let globalDelegationAttached = false;

function getActiveTrekTitle(triggerBtn) {
  const explicit = triggerBtn
    ? (triggerBtn.getAttribute('data-trek-title') || triggerBtn.getAttribute('data-inquiry-type'))
    : '';
  if (explicit) return explicit;

  const isDetailPage = /\/(treks?|tour)\//i.test(window.location.pathname);
  const pageH1 = document.querySelector('h1');
  if (isDetailPage && pageH1 && pageH1.textContent.trim()) {
    return pageH1.textContent.trim();
  }
  return 'Custom Himalayan Trip';
}

function renderModalContents(modalOverlay, closeModalFn, onRestoreFn) {
  injectInquiryWidgetStyles();
  modalOverlay.innerHTML = `
    <div class="modal-card nht-inquiry-modal-card">
      <button id="modal-close-btn" class="modal-close" aria-label="Close Modal">&times;</button>
      <div class="nht-modal-header">
        <h3 id="modal-trek-title" class="nht-modal-title">Plan Your Himalayan Adventure</h3>
        <p class="nht-modal-subtitle">Tell us a little about your trip. Our team will help you plan the right journey.</p>
      </div>
      <form id="custom-inquiry-form" novalidate>
        ${buildInquiryFormFieldsHTML('modal-inq')}
      </form>
    </div>
  `;

  const closeBtn = modalOverlay.querySelector('#modal-close-btn');
  if (closeBtn) closeBtn.addEventListener('click', closeModalFn);

  const formEl = modalOverlay.querySelector('#custom-inquiry-form');
  const widgetApi = initInquiryFormWidget('modal-inq', formEl);
  bindModalForm(formEl, closeModalFn, onRestoreFn);

  return widgetApi;
}

function bindModalForm(formEl, closeModalFn, restoreFn) {
  if (!formEl) return;
  const delivery = window.NamasteFormDelivery;
  if (!delivery) return;

  const card = formEl.closest('.modal-card, .modal-box');

  delivery.bindForm(formEl, {
    sourceName: 'Website Inquiry Modal (' + formEl.id + ')',
    subjectPrefix: 'Trip Inquiry',
    getContext: () => {
      const destField = formEl.querySelector('#modal-inq-destination');
      const selectedDest = destField && destField.value ? destField.value.trim() : '';
      const modalTitleEl = document.getElementById('modal-trek-title');
      const rawModalTitle = modalTitleEl ? modalTitleEl.textContent.trim() : '';
      const explicitModalTitle = /^Inquire about:\s*/i.test(rawModalTitle)
        ? rawModalTitle.replace(/^Inquire about:\s*/i, '').trim()
        : '';
      return {
        trekTitle: selectedDest || currentTrekTitle || explicitModalTitle || 'Custom Himalayan Trip'
      };
    },
    onSuccess: (ctx) => {
      if (!card) {
        delivery.showStatus(
          ctx.feedbackEl,
          'is-success',
          '<strong>Inquiry sent to ' + delivery.TARGET_EMAIL + '!</strong> Our Kathmandu team will reply within 4 hours.'
        );
        formEl.reset();
        return;
      }

      const safeName = ctx.visitorName ? `, ${ctx.visitorName.replace(/[<>&"]/g, '')}` : '';

      card.innerHTML = `
        <div style="text-align: center; padding: 40px 24px; animation: fadeIn 0.4s ease;">
          <div style="width: 72px; height: 72px; background: rgba(16, 185, 129, 0.1); color: #10B981; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px auto; font-size: 2.2rem; font-weight: bold;">✓</div>
          <h3 style="font-size: 1.8rem; margin-bottom: 12px; color: var(--color-primary-navy);">Inquiry Received!</h3>
          <p style="color: var(--color-neutral-600); margin-bottom: 28px; font-size: 1.05rem; line-height: 1.6;">
            Thank you${safeName}! Your inquiry has been delivered to <strong>${delivery.TARGET_EMAIL}</strong>. A Senior Travel Expert from <strong>Namaste Hiking Trek</strong> will contact you within 4 hours.
          </p>
          <button type="button" class="btn btn-primary" id="success-done-btn" style="padding: 12px 36px; border-radius: var(--radius-full); width: auto; font-weight: 600;">Back to Page</button>
        </div>
      `;

      const doneBtn = card.querySelector('#success-done-btn');
      if (doneBtn) {
        doneBtn.addEventListener('click', () => {
          closeModalFn();
          setTimeout(() => {
            if (typeof restoreFn === 'function') restoreFn();
          }, 350);
        });
      }
    }
  });
}

export function setupInquiryModal() {
  let modalOverlay = document.getElementById('inquiry-modal');
  if (!modalOverlay) {
    modalOverlay = document.createElement('div');
    modalOverlay.id = 'inquiry-modal';
    modalOverlay.className = 'modal-overlay';
    document.body.appendChild(modalOverlay);
  } else {
    modalOverlay.classList.add('modal-overlay');
  }

  let widgetApi = null;

  const closeModal = () => {
    currentTrekTitle = '';
    if (widgetApi) widgetApi.closeAllMenus();
    modalOverlay.classList.remove('active');
    document.body.style.removeProperty('overflow');
  };

  const restoreModal = () => {
    widgetApi = renderModalContents(modalOverlay, closeModal, restoreModal);
  };

  widgetApi = renderModalContents(modalOverlay, closeModal, restoreModal);

  const openModal = (title = 'Custom Himalayan Trip', opts = {}) => {
    const mode = opts.bookingMode || '';
    const startDate = opts.startDate || '';
    const rangeLabel = opts.departureRange || '';
    const priceLabel = opts.departurePrice || '';

    currentTrekTitle = rangeLabel ? `${title} (${rangeLabel})` : title;

    const modalTitleEl = modalOverlay.querySelector('#modal-trek-title');
    if (modalTitleEl) {
      if (mode === 'hold' && title && title !== 'Custom Himalayan Trip') {
        modalTitleEl.textContent = `24-Hour Free Hold: ${title}`;
      } else if (mode === 'book' && title && title !== 'Custom Himalayan Trip') {
        modalTitleEl.textContent = `Book Fixed Departure: ${title}`;
      } else {
        modalTitleEl.textContent = title && title !== 'Custom Himalayan Trip'
          ? `Inquire about: ${title}`
          : 'Plan Your Himalayan Adventure';
      }
    }

    if (widgetApi && title && title !== 'Custom Himalayan Trip') {
      widgetApi.setDestinationByTitle(title);
    }

    if (widgetApi && startDate && typeof widgetApi.setDateByIso === 'function') {
      widgetApi.setDateByIso(startDate);
    }

    if (widgetApi && (mode === 'hold' || mode === 'book') && typeof widgetApi.setInterestValue === 'function') {
      widgetApi.setInterestValue('Group or Private Departure', 'Group or Private Departure');
    }

    if (widgetApi && (mode === 'hold' || mode === 'book') && typeof widgetApi.setMessageValue === 'function') {
      const priceBit = priceLabel ? ` at ${priceLabel} per person` : '';
      const dateBit = rangeLabel ? ` (${rangeLabel})` : (startDate ? ` starting ${startDate}` : '');
      const prefillMsg = mode === 'hold'
        ? `Hi Namaste Hiking Trek team, please place a free 24-hour hold (no deposit) for the fixed departure of ${title}${dateBit}${priceBit}. I'd like to confirm seat availability before paying the deposit.`
        : `Hi Namaste Hiking Trek team, I would like to book the fixed departure of ${title}${dateBit}${priceBit}. Please send me seat confirmation and booking instructions.`;
      widgetApi.setMessageValue(prefillMsg);
    }

    modalOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  };

  if (!globalDelegationAttached) {
    globalDelegationAttached = true;

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('.open-inquiry-btn, .open-inquiry-modal-btn, .open-inquiry-modal-trigger, .btn-journey-pill, [data-inquiry-type]');
      if (btn) {
        e.preventDefault();
        openModal(getActiveTrekTitle(btn), {
          startDate: btn.getAttribute('data-start-date') || '',
          bookingMode: btn.getAttribute('data-booking-mode') || '',
          departureRange: btn.getAttribute('data-departure-range') || '',
          departurePrice: btn.getAttribute('data-departure-price') || '',
        });
      }
    });

    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOverlay.classList.contains('active')) {
        if (widgetApi && widgetApi.hasOpenMenu()) return;
        closeModal();
      }
    });

    window.addEventListener('pageshow', () => {
      if (!modalOverlay.classList.contains('active')) {
        document.body.style.removeProperty('overflow');
      }
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupInquiryModal);
} else {
  setupInquiryModal();
}
