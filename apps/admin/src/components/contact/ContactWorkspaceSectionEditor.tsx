import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calendar,
  Globe,
  ImagePlus,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  User,
  Users,
} from 'lucide-react';
import {
  ContactNextStepItem,
  ContactPlanningLink,
  ContactSupportPerson,
  ContactWorkspaceData,
  DEFAULT_CONTACT_WORKSPACE_DATA,
  normalizeContactWorkspaceData,
  resolveContactPreviewUrl,
  serializeContactWorkspaceContent,
} from '../../lib/contactPresets';
import { MediaPickerModal, PickableMedia } from '../ui/MediaPickerModal';
import type { ContactSectionEditorBaseProps } from './ContactHeroSectionEditor';
import { RichTextarea } from '../ui/RichTextEditor';

type WorkspaceTab = 'form' | 'team' | 'steps' | 'links';

export function ContactWorkspaceSectionEditor({
  heading,
  subheading,
  contentJson,
  onChange,
  allowModeSwitch = false,
  onSwitchToStandard,
}: ContactSectionEditorBaseProps) {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('form');
  const [avatarPickerIdx, setAvatarPickerIdx] = useState<number | null>(null);

  const data = useMemo(
    () => normalizeContactWorkspaceData(contentJson, heading, subheading),
    [contentJson, heading, subheading]
  );

  function commit(next: ContactWorkspaceData) {
    onChange({
      heading: next.formHeading,
      subheading: next.formSubheading,
      contentJson: serializeContactWorkspaceContent(contentJson, next),
    });
  }

  function update(patch: Partial<ContactWorkspaceData>) {
    commit({ ...data, ...patch });
  }

  function updatePerson(idx: number, patch: Partial<ContactSupportPerson>) {
    update({
      teamMembers: data.teamMembers.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
    });
  }

  function updateStep(idx: number, patch: Partial<ContactNextStepItem>) {
    update({
      steps: data.steps.map((s, i) => (i === idx ? { ...s, ...patch } : s)),
    });
  }

  function moveStep(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= data.steps.length) return;
    const copy = [...data.steps];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    update({ steps: copy });
  }

  function updateLink(idx: number, patch: Partial<ContactPlanningLink>) {
    update({
      planningLinks: data.planningLinks.map((l, i) => (i === idx ? { ...l, ...patch } : l)),
    });
  }

  function handleAvatarPick(item: PickableMedia) {
    if (avatarPickerIdx === null) return;
    updatePerson(avatarPickerIdx, {
      photoUrl: item.secureUrl,
      photoAlt: item.altText || item.title || data.teamMembers[avatarPickerIdx]?.photoAlt || '',
    });
    setAvatarPickerIdx(null);
  }

  return (
    <div className="home-hero-studio about-studio-wrap contact-studio-wrap">
      <div className="home-hero-studio-head">
        <div>
          <div className="home-hero-studio-kicker">
            <Sparkles size={13} />
            <span>Section 3 · Contact Form &amp; Human Trust Sidebar Workspace</span>
          </div>
          <p className="home-hero-studio-desc">
            Mirrors <code>#contact-form-section</code> on <code>contact.html</code> — asymmetric 1.45fr / 1fr split with the interactive Direct Message Form on the left and 3 stacked sticky sidebar cards on the right (Founding Team, What Happens Next dark card, and Useful Planning Links). Click any zone to edit.
          </p>
        </div>
        <div className="home-hero-studio-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              commit({
                ...DEFAULT_CONTACT_WORKSPACE_DATA,
                teamMembers: DEFAULT_CONTACT_WORKSPACE_DATA.teamMembers.map((m) => ({ ...m })),
                steps: DEFAULT_CONTACT_WORKSPACE_DATA.steps.map((s) => ({ ...s })),
                planningLinks: DEFAULT_CONTACT_WORKSPACE_DATA.planningLinks.map((l) => ({ ...l })),
              })
            }
          >
            <RotateCcw size={13} /> Load Contact Defaults
          </button>
          {allowModeSwitch && onSwitchToStandard && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToStandard}>
              Standard Contact Block
            </button>
          )}
        </div>
      </div>

      {/* Live Preview: 1.45fr / 1fr Split */}
      <div className="about-studio-surface about-studio-surface--tint">
        <div className="contact-studio-workspace-grid">
          {/* Left Column: Direct Message Form Card */}
          <div
            role="button"
            tabIndex={0}
            className={`contact-studio-form-card about-studio-zone${activeTab === 'form' ? ' is-active' : ''}`}
            onClick={() => setActiveTab('form')}
            onKeyDown={(e) => e.key === 'Enter' && setActiveTab('form')}
          >
            <h3 className="contact-studio-heading-bar">{data.formHeading}</h3>
            <p className="contact-studio-form-sub">{data.formSubheading}</p>

            <div className="contact-studio-mock-grid">
              <div className="contact-studio-mock-field">
                <span className="contact-studio-mock-lbl">
                  <User size={11} /> Full Name <em>*</em>
                </span>
                <div className="contact-studio-mock-box">Enter your full name</div>
              </div>
              <div className="contact-studio-mock-field">
                <span className="contact-studio-mock-lbl">
                  <Mail size={11} /> Email Address <em>*</em>
                </span>
                <div className="contact-studio-mock-box">Enter your email address</div>
              </div>
              <div className="contact-studio-mock-field">
                <span className="contact-studio-mock-lbl">
                  <Phone size={11} /> Phone / WhatsApp <em>*</em>
                </span>
                <div className="contact-studio-mock-phone">
                  <span className="contact-studio-mock-code">{data.defaultCountryCode || '+977'}</span>
                  <span className="contact-studio-mock-box" style={{ flex: 1 }}>
                    Enter phone number
                  </span>
                </div>
              </div>
              {data.showCountryField && (
                <div className="contact-studio-mock-field">
                  <span className="contact-studio-mock-lbl">
                    <Globe size={11} /> Country <em>*</em>
                  </span>
                  <div className="contact-studio-mock-box">Select your country ▾</div>
                </div>
              )}
              {data.showDestinationPicker && (
                <div className="contact-studio-mock-field is-span-2">
                  <span className="contact-studio-mock-lbl">
                    <MapPin size={11} /> Destination / Trip <em>*</em>
                  </span>
                  <div className="contact-studio-mock-box">Select your destination ▾</div>
                </div>
              )}
              {data.showTravelDateField && (
                <div className="contact-studio-mock-field">
                  <span className="contact-studio-mock-lbl">
                    <Calendar size={11} /> Preferred Travel Date
                  </span>
                  <div className="contact-studio-mock-box">Select date</div>
                </div>
              )}
              {data.showTravelersField && (
                <div className="contact-studio-mock-field">
                  <span className="contact-studio-mock-lbl">
                    <Users size={11} /> Number of Travelers
                  </span>
                  <div className="contact-studio-mock-box">Select number ▾</div>
                </div>
              )}
              <div className="contact-studio-mock-field is-span-2">
                <span className="contact-studio-mock-lbl">
                  <MessageSquare size={11} /> Your Message <em>*</em>
                </span>
                <div className="contact-studio-mock-box is-textarea">
                  {data.messagePlaceholder}
                </div>
              </div>
            </div>

            <div className="contact-studio-submit-preview">
              <Send size={13} />
              <span>{data.submitLabel}</span>
            </div>
            <div className="contact-studio-privacy-preview">
              <Lock size={11} />
              <span>{data.privacyNote}</span>
            </div>
          </div>

          {/* Right Column: Sticky Human Trust Sidebar */}
          <div className="contact-studio-sidebar-col">
            {/* Sidebar Card 1: Team */}
            <div
              role="button"
              tabIndex={0}
              className={`contact-studio-side-card about-studio-zone${activeTab === 'team' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('team')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('team')}
            >
              <div className="contact-studio-side-title">{data.teamTitle}</div>
              <p className="contact-studio-side-sub">{data.teamSubtitle}</p>
              <div className="contact-studio-person-list">
                {data.teamMembers.map((person, idx) => {
                  const avatar = resolveContactPreviewUrl(person.photoUrl);
                  return (
                    <div key={idx} className="contact-studio-person-row">
                      {avatar ? (
                        <img src={avatar} alt={person.photoAlt || person.name} className="contact-studio-avatar" />
                      ) : (
                        <div className="contact-studio-avatar is-placeholder">
                          <User size={18} />
                        </div>
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div className="contact-studio-person-name">{person.name}</div>
                        <div className="contact-studio-person-role">{person.role}</div>
                        <div className="contact-studio-person-meta">{person.meta}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sidebar Card 2: Dark Navy "What Happens Next" */}
            <div
              role="button"
              tabIndex={0}
              className={`contact-studio-side-card is-dark about-studio-zone${activeTab === 'steps' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('steps')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('steps')}
            >
              <div className="contact-studio-side-title">{data.stepsTitle}</div>
              <p className="contact-studio-side-sub">{data.stepsSubtitle}</p>
              <div className="contact-studio-steps-list">
                {data.steps.map((step, idx) => (
                  <div key={idx} className="contact-studio-step-item">
                    <span className="contact-studio-step-num">{idx + 1}</span>
                    <div>
                      <div className="contact-studio-step-head">{step.heading}</div>
                      <div className="contact-studio-step-desc">{step.description}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sidebar Card 3: Useful Planning Links */}
            <div
              role="button"
              tabIndex={0}
              className={`contact-studio-side-card about-studio-zone${activeTab === 'links' ? ' is-active' : ''}`}
              onClick={() => setActiveTab('links')}
              onKeyDown={(e) => e.key === 'Enter' && setActiveTab('links')}
            >
              <div className="contact-studio-side-title" style={{ marginBottom: 8 }}>
                {data.linksTitle}
              </div>
              <div className="contact-studio-alt-links">
                {data.planningLinks.map((lnk, idx) => (
                  <div key={idx} className="contact-studio-alt-link">
                    <span>{lnk.label}</span>
                    <ArrowRight size={13} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="about-studio-tabs">
        {([
          ['form', 'Left · Message Form'],
          ['team', `Right 1 · Support Team (${data.teamMembers.length})`],
          ['steps', `Right 2 · What Happens Next (${data.steps.length})`],
          ['links', `Right 3 · Planning Links (${data.planningLinks.length})`],
        ] as Array<[WorkspaceTab, string]>).map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={`about-studio-tab${activeTab === key ? ' active' : ''}`}
            onClick={() => setActiveTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab 1: Direct Message Form */}
      {activeTab === 'form' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Form Section Heading</label>
              <input
                value={data.formHeading}
                onChange={(e) => update({ formHeading: e.target.value })}
                placeholder="Send Us a Message"
              />
            </div>
            <div className="form-field">
              <label>Default Calling Code</label>
              <input
                value={data.defaultCountryCode}
                onChange={(e) => update({ defaultCountryCode: e.target.value })}
                placeholder="+977"
              />
            </div>
          </div>

          <div className="form-field">
            <label>Form Subheading</label>
            <input
              value={data.formSubheading}
              onChange={(e) => update({ formSubheading: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Message Textarea Placeholder</label>
            <input
              value={data.messagePlaceholder}
              onChange={(e) => update({ messagePlaceholder: e.target.value })}
            />
          </div>

          <div className="cms-form-grid">
            <div className="form-field">
              <label>Submit Button Label</label>
              <input
                value={data.submitLabel}
                onChange={(e) => update({ submitLabel: e.target.value })}
                placeholder="Send Message"
              />
            </div>
            <div className="form-field">
              <label>Privacy Lock Note</label>
              <input
                value={data.privacyNote}
                onChange={(e) => update({ privacyNote: e.target.value })}
                placeholder="Your information is safe with us."
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showCountryField}
                onChange={(e) => update({ showCountryField: e.target.checked })}
              />
              <span>Show Country Picker</span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showDestinationPicker}
                onChange={(e) => update({ showDestinationPicker: e.target.checked })}
              />
              <span>Show Destination / Trip Picker</span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showTravelDateField}
                onChange={(e) => update({ showTravelDateField: e.target.checked })}
              />
              <span>Show Preferred Travel Date Calendar</span>
            </label>
            <label className="about-studio-check">
              <input
                type="checkbox"
                checked={data.showTravelersField}
                onChange={(e) => update({ showTravelersField: e.target.checked })}
              />
              <span>Show Number of Travelers Stepper</span>
            </label>
          </div>
        </div>
      )}

      {/* Tab 2: Who You'll Actually Speak With */}
      {activeTab === 'team' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Card Title</label>
              <input
                value={data.teamTitle}
                onChange={(e) => update({ teamTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Card Subtitle</label>
              <input
                value={data.teamSubtitle}
                onChange={(e) => update({ teamSubtitle: e.target.value })}
              />
            </div>
          </div>

          <div className="about-studio-repeat-grid">
            {data.teamMembers.map((person, idx) => {
              const avatarUrl = resolveContactPreviewUrl(person.photoUrl);
              return (
                <div key={idx} className="nht-repeat-item">
                  <div className="nht-repeat-item-head">
                    <span>Contact Person #{idx + 1}</span>
                    <button
                      type="button"
                      className="nht-icon-btn"
                      onClick={() =>
                        update({ teamMembers: data.teamMembers.filter((_, i) => i !== idx) })
                      }
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="cms-form-grid">
                    <div className="form-field">
                      <label>Name</label>
                      <input
                        value={person.name}
                        onChange={(e) => updatePerson(idx, { name: e.target.value })}
                        placeholder="Lal Gurung"
                      />
                    </div>
                    <div className="form-field">
                      <label>Profile Link URL</label>
                      <input
                        value={person.profileUrl}
                        onChange={(e) => updatePerson(idx, { profileUrl: e.target.value })}
                        placeholder="team/lal-gurung"
                      />
                    </div>
                  </div>
                  <div className="form-field">
                    <label>Role / Title</label>
                    <input
                      value={person.role}
                      onChange={(e) => updatePerson(idx, { role: e.target.value })}
                      placeholder="Founder & Head of Trekking Operations"
                    />
                  </div>
                  <div className="form-field">
                    <label>Experience Highlight Meta</label>
                    <input
                      value={person.meta}
                      onChange={(e) => updatePerson(idx, { meta: e.target.value })}
                      placeholder="20+ years Himalayan guiding →"
                    />
                  </div>
                  <div className="form-field" style={{ marginBottom: 0 }}>
                    <label>Avatar Portrait</label>
                    <div className="nht-img-field-row">
                      {avatarUrl && (
                        <img
                          src={avatarUrl}
                          alt={person.photoAlt || person.name}
                          className="nht-img-preview"
                          style={{ borderRadius: '50%', width: 42, height: 42, objectFit: 'cover' }}
                        />
                      )}
                      <input
                        value={person.photoUrl}
                        onChange={(e) => updatePerson(idx, { photoUrl: e.target.value })}
                        placeholder="images/team/lal-gurung-2.jpeg"
                        style={{ flex: 1 }}
                      />
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setAvatarPickerIdx(idx)}
                      >
                        <ImagePlus size={13} /> Pick
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({
                teamMembers: [
                  ...data.teamMembers,
                  {
                    name: '',
                    role: '',
                    meta: '',
                    photoUrl: '',
                    photoAlt: '',
                    profileUrl: 'team',
                  },
                ],
              })
            }
          >
            <Plus size={14} /> Add Team Contact
          </button>
        </div>
      )}

      {/* Tab 3: What Happens Next */}
      {activeTab === 'steps' && (
        <div className="about-studio-panel">
          <div className="cms-form-grid">
            <div className="form-field">
              <label>Dark Card Title</label>
              <input
                value={data.stepsTitle}
                onChange={(e) => update({ stepsTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Dark Card Subtitle</label>
              <input
                value={data.stepsSubtitle}
                onChange={(e) => update({ stepsSubtitle: e.target.value })}
              />
            </div>
          </div>

          {data.steps.map((step, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Step #{idx + 1}</span>
                <div style={{ display: 'flex', gap: 4 }}>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === 0}
                    onClick={() => moveStep(idx, -1)}
                  >
                    <ArrowUp size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    disabled={idx === data.steps.length - 1}
                    onClick={() => moveStep(idx, 1)}
                  >
                    <ArrowDown size={13} />
                  </button>
                  <button
                    type="button"
                    className="nht-icon-btn"
                    onClick={() => update({ steps: data.steps.filter((_, i) => i !== idx) })}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div className="form-field">
                <label>Step Heading</label>
                <input
                  value={step.heading}
                  onChange={(e) => updateStep(idx, { heading: e.target.value })}
                />
              </div>
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label>Step Explanation</label>
                <RichTextarea
                  rows={2}
                  value={step.description}
                  onChange={(e) => updateStep(idx, { description: e.target.value })}
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => update({ steps: [...data.steps, { heading: '', description: '' }] })}
          >
            <Plus size={14} /> Add Step
          </button>
        </div>
      )}

      {/* Tab 4: Useful Planning Links */}
      {activeTab === 'links' && (
        <div className="about-studio-panel">
          <div className="form-field">
            <label>Card Title</label>
            <input
              value={data.linksTitle}
              onChange={(e) => update({ linksTitle: e.target.value })}
              placeholder="Useful Planning Links"
            />
          </div>

          {data.planningLinks.map((lnk, idx) => (
            <div key={idx} className="nht-repeat-item">
              <div className="nht-repeat-item-head">
                <span>Shortcut Link #{idx + 1}</span>
                <button
                  type="button"
                  className="nht-icon-btn"
                  onClick={() =>
                    update({ planningLinks: data.planningLinks.filter((_, i) => i !== idx) })
                  }
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Link Label</label>
                  <input
                    value={lnk.label}
                    onChange={(e) => updateLink(idx, { label: e.target.value })}
                    placeholder="Use the Tailor-Made Trip Builder"
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label>Target Path / URL</label>
                  <input
                    value={lnk.url}
                    onChange={(e) => updateLink(idx, { url: e.target.value })}
                    placeholder="custom-plan"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() =>
              update({ planningLinks: [...data.planningLinks, { label: '', url: '' }] })
            }
          >
            <Plus size={14} /> Add Planning Shortcut
          </button>
        </div>
      )}

      {avatarPickerIdx !== null && (
        <MediaPickerModal
          title="Select Team Member Portrait"
          onSelect={handleAvatarPick}
          onClose={() => setAvatarPickerIdx(null)}
        />
      )}
    </div>
  );
}
