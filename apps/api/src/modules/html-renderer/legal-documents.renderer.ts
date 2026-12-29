/**
 * Dedicated HTML renderer for the 6 structured Legal Documents page sections
 * (`layoutStyle: 'legal_*'`) used when previewing/rendering `legal-documents` from CMS.
 */

interface RenderHelpers {
  escapeHtml: (val: unknown) => string;
  escapeAttr: (val: unknown) => string;
  resolveAssetUrl: (raw: string | null | undefined, rootPrefix: string, fallback: string) => string;
}

function renderLegalSvgIcon(icon: string, size = 18, stroke = 'currentColor'): string {
  const base = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  switch (icon) {
    case 'building':
      return `<svg ${base}><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/></svg>`;
    case 'compass':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`;
    case 'receipt':
      return `<svg ${base}><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M14 8H8"/><path d="M16 12H8"/><path d="M13 16H8"/></svg>`;
    case 'factory':
      return `<svg ${base}><path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/></svg>`;
    case 'landmark':
      return `<svg ${base}><line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/></svg>`;
    case 'map_pin':
      return `<svg ${base}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`;
    case 'users':
      return `<svg ${base}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    case 'mountain':
      return `<svg ${base}><path d="m8 3 4 8 5-5 5 15H2L8 3z"/><path d="M4.14 15.08c2.62-1.57 5.24-1.43 7.86.42 2.74 1.94 5.49 2 8.23.19"/></svg>`;
    case 'leaf':
      return `<svg ${base}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`;
    case 'credit_card':
      return `<svg ${base}><rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/></svg>`;
    case 'file_text':
      return `<svg ${base}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" x2="8" y1="13" y2="13"/><line x1="16" x2="8" y1="17" y2="17"/></svg>`;
    case 'globe':
      return `<svg ${base}><circle cx="12" cy="12" r="10"/><line x1="2" x2="22" y1="12" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
    case 'award':
      return `<svg ${base}><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`;
    case 'check_circle':
      return `<svg ${base}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`;
    case 'shield_check':
    default:
      return `<svg ${base}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`;
  }
}

export function renderLegalDocumentsStructuredSection(
  section: {
    sectionKey: string;
    blockType: string;
    heading: string | null;
    subheading: string | null;
    contentJson: unknown;
  },
  rootPrefix: string,
  helpers: RenderHelpers
): string | null {
  const data =
    section.contentJson && typeof section.contentJson === 'object'
      ? (section.contentJson as Record<string, any>)
      : {};
  const style = String(data.layoutStyle || data.heroStyle || '');
  if (!style.startsWith('legal_')) return null;

  const { escapeHtml, escapeAttr, resolveAssetUrl } = helpers;
  const secId = escapeAttr(section.sectionKey || style);

  switch (style) {
    case 'legal_hero_showcase': {
      const trustCards = Array.isArray(data.trustCards) ? data.trustCards : [];
      const pillHtml =
        data.showEyebrowPill && data.eyebrowPill
          ? `<div class="legal-hero-pill">${escapeHtml(data.eyebrowPill)}</div>`
          : '';
      return `<section id="${secId}" class="legal-hero-section">
        <div class="container text-center">
          ${pillHtml}
          <h1 class="legal-hero-title">${escapeHtml(data.title || section.heading || '')}</h1>
          <p class="legal-hero-desc">${escapeHtml(data.description || section.subheading || '')}</p>
          ${
            trustCards.length
              ? `<div class="legal-trust-strip">${trustCards
                  .map(
                    (c: any) => `<div class="legal-trust-card">
                      <span class="legal-trust-number">${escapeHtml(c.value || '')}</span>
                      <span class="legal-trust-label">${escapeHtml(c.label || '')}</span>
                    </div>`
                  )
                  .join('')}</div>`
              : ''
          }
        </div>
      </section>`;
    }

    case 'legal_license_matrix': {
      const columns = Array.isArray(data.columns) && data.columns.length >= 5
        ? data.columns
        : [
            'Governing Body / Institution',
            'Official Document Name',
            'Issuing Authority & Ministry',
            'Registered Statutory Scope',
            'Status',
          ];
      const rows = Array.isArray(data.matrixRows) ? data.matrixRows : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 780px; margin: 10px auto 0; font-size: 0.98rem; line-height: 1.7;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="matrix-table-wrap">
            <div style="overflow-x: auto;">
              <table class="matrix-table">
                <thead>
                  <tr>
                    <th>${escapeHtml(columns[0])}</th>
                    <th>${escapeHtml(columns[1])}</th>
                    <th>${escapeHtml(columns[2])}</th>
                    <th>${escapeHtml(columns[3])}</th>
                    <th style="text-align: right;">${escapeHtml(columns[4])}</th>
                  </tr>
                </thead>
                <tbody>
                  ${rows
                    .map((r: any) => {
                      const isIndigo = r.tone === 'indigo' || r.statusTone === 'indigo';
                      const statusStyle = isIndigo
                        ? ' style="background: #eef2ff; color: #4338ca; border-color: #c7d2fe;"'
                        : '';
                      return `<tr>
                        <td>
                          <div class="matrix-auth-cell">
                            <span class="matrix-icon-badge${isIndigo ? ' matrix-icon-badge--indigo' : ''}" aria-hidden="true">${renderLegalSvgIcon(String(r.icon || 'shield_check'), 18)}</span>
                            <div>
                              <div class="matrix-auth-title">${escapeHtml(r.authorityTitle || '')}</div>
                              ${r.authoritySubtitle ? `<div style="font-size: 0.8rem; color: #64748b;">${escapeHtml(r.authoritySubtitle)}</div>` : ''}
                            </div>
                          </div>
                        </td>
                        <td>
                          <div class="matrix-doc-name">${escapeHtml(r.documentName || '')}</div>
                          ${r.documentSubtitle ? `<div style="font-size: 0.78rem; color: #64748b;">${escapeHtml(r.documentSubtitle)}</div>` : ''}
                        </td>
                        <td>${escapeHtml(r.issuingMinistry || '')}</td>
                        <td>${escapeHtml(r.statutoryScope || '')}</td>
                        <td style="text-align: right;">
                          <span class="doc-status-badge"${statusStyle}>
                            ${renderLegalSvgIcon(String(r.statusIcon || 'check_circle'), 12)}
                            <span>${escapeHtml(r.statusLabel || '')}</span>
                          </span>
                        </td>
                      </tr>`;
                    })
                    .join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'legal_document_scans': {
      const cards = Array.isArray(data.cards) ? data.cards : [];
      const waUrl = escapeAttr(data.modalWhatsappUrl || 'https://wa.me/9779849009919');
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 40px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 800px; margin: 10px auto 0; font-size: 0.98rem; line-height: 1.7;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="doc-cards-grid">
            ${cards
              .map((c: any) => {
                const imgUrl = resolveAssetUrl(
                  String(c.imageUrl || ''),
                  rootPrefix,
                  'images/associations/logo-nepal-gov.svg'
                );
                const mode = String(c.thumbMode || 'scan');
                const badgeStyle =
                  c.thumbBadgeTone === 'indigo'
                    ? ' style="background: rgba(67, 56, 202, 0.9);"'
                    : '';
                const dataAttrs = [
                  `data-doc-title="${escapeAttr(c.modalTitle || c.cardTitle || '')}"`,
                  `data-doc-authority="${escapeAttr(c.modalAuthority || c.authorityTag || '')}"`,
                  `data-doc-num="${escapeAttr(c.docNumber || '')}"`,
                  `data-doc-valid="${escapeAttr(c.validityStatus || 'Verified Government Record')}"`,
                  `data-doc-img="${escapeAttr(imgUrl)}"`,
                  c.pdfUrl ? `data-doc-pdf="${escapeAttr(resolveAssetUrl(String(c.pdfUrl), rootPrefix, ''))}"` : '',
                  `data-doc-desc="${escapeAttr(c.modalDescription || c.cardDescription || '')}"`,
                ]
                  .filter(Boolean)
                  .join(' ');
                const visualHtml =
                  mode === 'icon'
                    ? `<div style="padding: 24px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, #1e1b4b 0%, #071526 100%);">${renderLegalSvgIcon('credit_card', 68, '#818cf8')}</div>`
                    : mode === 'logo'
                      ? `<div style="padding: 24px; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: radial-gradient(circle, #0e2a4a 0%, #071526 100%);"><img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(c.imageAlt || c.cardTitle || '')}" class="doc-thumb-img" style="max-height: 120px; width: auto;" loading="lazy"></div>`
                      : `<img src="${escapeAttr(imgUrl)}" alt="${escapeAttr(c.imageAlt || c.cardTitle || '')}" class="doc-thumb-img" style="object-fit: cover; object-position: top center;" loading="lazy">`;
                const points = Array.isArray(c.points) ? c.points : [];
                return `<div class="doc-card">
                  <div class="doc-thumb-container doc-open-trigger" ${dataAttrs}>
                    <span class="doc-thumb-badge"${badgeStyle}>${escapeHtml(c.thumbBadge || '')}</span>
                    ${visualHtml}
                    <div class="doc-thumb-overlay">
                      <span>${escapeHtml(c.overlayLabel || 'Inspect High-Res Scan')}</span>
                    </div>
                  </div>
                  <div class="doc-content-body">
                    <span class="doc-authority-tag">${escapeHtml(c.authorityTag || '')}</span>
                    <h3 class="doc-card-title">${escapeHtml(c.cardTitle || '')}</h3>
                    <p class="doc-card-desc">${escapeHtml(c.cardDescription || '')}</p>
                    <ul class="doc-card-points">${points.map((pt: string) => `<li>${escapeHtml(pt)}</li>`).join('')}</ul>
                    <div class="doc-actions-row">
                      <button type="button" class="doc-btn-inspect doc-open-trigger" ${dataAttrs}>${escapeHtml(c.buttonLabel || 'Inspect Scan')}</button>
                    </div>
                  </div>
                </div>`;
              })
              .join('')}
          </div>
          <div id="doc-modal" class="doc-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-doc-title">
            <div class="doc-modal-card">
              <div class="doc-modal-header">
                <div class="doc-modal-title-col">
                  <span id="modal-authority-tag" class="doc-modal-auth-badge">Authority</span>
                  <h3 id="modal-doc-title" class="doc-modal-heading">Document Title</h3>
                </div>
                <button type="button" id="doc-modal-close-btn" class="doc-modal-close" aria-label="Close document inspection modal">✕</button>
              </div>
              <div class="doc-modal-body">
                <div class="doc-modal-img-col">
                  <img id="modal-doc-img" src="${escapeAttr(resolveAssetUrl('images/associations/logo-nepal-gov.svg', rootPrefix, 'images/associations/logo-nepal-gov.svg'))}" alt="Official Document Scan" loading="lazy">
                </div>
                <div class="doc-modal-info-col">
                  <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 12px;">
                    <span id="modal-doc-status" class="doc-status-badge">Verified Government Record</span>
                  </div>
                  <h4 class="doc-modal-info-heading">Statutory Authority &amp; Jurisdiction</h4>
                  <p id="modal-doc-auth-desc" class="doc-modal-info-desc">Authority information</p>
                  <h4 class="doc-modal-info-heading">License / Registration Scope</h4>
                  <p id="modal-doc-desc" class="doc-modal-info-desc">Document description</p>
                  <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; margin-top: auto;">
                    <div style="font-size: 0.78rem; font-weight: 700; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">${escapeHtml(data.modalVerificationTitle || 'Independent Verification')}</div>
                    <div style="font-size: 0.85rem; color: #334155; line-height: 1.5;">${escapeHtml(data.modalVerificationText || '')}</div>
                    <div style="margin-top: 10px; display: flex; gap: 12px; flex-wrap: wrap;">
                      <a id="modal-view-full-btn" href="#" target="_blank" rel="noopener" style="font-size: 0.82rem; font-weight: 700; color: #0284c7; text-decoration: none;">${escapeHtml(data.modalFullScanLabel || 'Open Full Scan Image ↗')}</a>
                      <a href="${waUrl}" target="_blank" rel="noopener" style="font-size: 0.82rem; font-weight: 700; color: #059669; text-decoration: none;">${escapeHtml(data.modalWhatsappLabel || 'Chat on WhatsApp for Official Verification Details →')}</a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'legal_traveler_protection': {
      const pillars = Array.isArray(data.pillars) ? data.pillars : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 800px; margin: 10px auto 0; font-size: 0.98rem; line-height: 1.7;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="protection-grid">
            ${pillars
              .map(
                (p: any) => `<div class="protection-card">
                  <div class="protection-icon-wrap">${renderLegalSvgIcon(String(p.icon || 'shield_check'), 26, '#059669')}</div>
                  <h3 style="font-size: 1.18rem; font-weight: 800; color: #0f172a; margin-bottom: 10px; font-family: var(--font-heading);">${escapeHtml(p.title || '')}</h3>
                  <p style="color: #475569; font-size: 0.9rem; line-height: 1.65; margin: 0;">${escapeHtml(p.description || '')}</p>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    case 'legal_headquarters': {
      const appointmentBtn =
        data.appointmentOpensInquiry !== false
          ? `<button class="btn btn-primary open-inquiry-btn" style="border-radius: 9999px; padding: 10px 22px; font-size: 0.88rem; font-weight: 700;">${escapeHtml(data.appointmentCtaLabel || 'Book Office Appointment')}</button>`
          : `<a href="${escapeAttr(data.appointmentCtaUrl || '/contact')}" class="btn btn-primary" style="border-radius: 9999px; padding: 10px 22px; font-size: 0.88rem; font-weight: 700; text-decoration: none;">${escapeHtml(data.appointmentCtaLabel || 'Book Office Appointment')}</a>`;
      return `<section id="${secId}" class="section-padding" style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;">
        <div class="container">
          <div class="text-center" style="margin-bottom: 32px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; max-width: 760px; margin: 10px auto 0; font-size: 0.98rem; line-height: 1.7;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="hq-grid">
            <div class="hq-info-card">
              <div style="font-size: 0.8rem; font-weight: 800; color: #059669; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px;">${escapeHtml(data.premisesEyebrow || 'Physical Commercial Premises')}</div>
              <h3 style="font-size: 1.6rem; font-weight: 800; color: #0f172a; margin-bottom: 14px; font-family: var(--font-heading);">${escapeHtml(data.companyName || 'Namaste Hiking Trek Pvt. Ltd.')}</h3>
              <p style="color: #475569; font-size: 0.95rem; line-height: 1.7; margin-bottom: 22px;">${escapeHtml(data.officeDescription || '')}</p>
              <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 26px; font-size: 0.92rem; color: #334155;">
                <div><strong>${escapeHtml(data.addressLabel || 'Address')}:</strong> ${escapeHtml(data.address || '')}</div>
                <div><strong>${escapeHtml(data.hoursLabel || 'Office Hours')}:</strong> ${escapeHtml(data.officeHours || '')}</div>
                <div><strong>${escapeHtml(data.phoneLabel || 'Direct / WhatsApp')}:</strong> <a href="${escapeAttr(data.whatsappUrl || 'https://wa.me/9779849009919')}" style="color: #059669; font-weight: 700; text-decoration: none;">${escapeHtml(data.phoneDisplay || '')}</a></div>
                <div><strong>${escapeHtml(data.emailLabel || 'Email')}:</strong> <a href="mailto:${escapeAttr(data.email || '')}" style="color: #059669; font-weight: 700; text-decoration: none;">${escapeHtml(data.email || '')}</a></div>
              </div>
              <div style="display: flex; gap: 12px; flex-wrap: wrap;">
                ${data.whatsappUrl ? `<a href="${escapeAttr(data.whatsappUrl)}" target="_blank" rel="noopener" class="btn btn-outline" style="border-radius: 9999px; padding: 10px 22px; font-size: 0.88rem; font-weight: 700; text-decoration: none; border: 1.5px solid #cbd5e1; color: #0f172a; background: #ffffff;">${escapeHtml(data.whatsappCtaLabel || 'Connect on WhatsApp')}</a>` : ''}
                ${appointmentBtn}
              </div>
            </div>
            <div class="hq-map-card">
              ${data.mapEmbedUrl ? `<iframe title="${escapeAttr(data.mapTitle || 'Namaste Hiking Trek Kathmandu Location')}" src="${escapeAttr(data.mapEmbedUrl)}" width="100%" height="100%" style="border:0; min-height: 380px;" allowfullscreen="" loading="lazy"></iframe>` : ''}
            </div>
          </div>
        </div>
      </section>`;
    }

    case 'legal_faq_showcase': {
      const items = Array.isArray(data.items) ? data.items : [];
      return `<section id="${secId}" class="section-padding" style="background: #ffffff; border-bottom: 1px solid #e2e8f0;">
        <div class="container" style="max-width: 860px;">
          <div class="text-center" style="margin-bottom: 36px;">
            <h2 class="section-title">${escapeHtml(data.heading || section.heading || '')}</h2>
            ${data.subheading || section.subheading ? `<p style="color: #64748b; font-size: 0.95rem; margin-top: 8px;">${escapeHtml(data.subheading || section.subheading)}</p>` : ''}
          </div>
          <div class="faq-frame-container">
            ${items
              .map(
                (it: any, idx: number) => `<div class="faq-accordion-item${idx === 0 ? ' active' : ''}">
                  <button type="button" class="faq-accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
                    <span class="faq-header-left">
                      <span class="faq-icon-bubble" aria-hidden="true">?</span>
                      <span class="faq-question-title">${escapeHtml(it.question || '')}</span>
                    </span>
                    <span class="faq-chevron" aria-hidden="true">▼</span>
                  </button>
                  <div class="faq-accordion-body">
                    <p style="margin: 0;">${escapeHtml(it.answer || '')}</p>
                  </div>
                </div>`
              )
              .join('')}
          </div>
        </div>
      </section>`;
    }

    default:
      return null;
  }
}
