/**
 * Legally required business information (Impressum per § 5 DDG, § 18 Abs. 2 MStV) and privacy settings.
 *
 * IMPORTANT
 * - Never invent values here. `null` means "not supplied yet" and is rendered as a visible
 *   placeholder in development/preview and blocks `pnpm check:production`.
 * - The generated legal texts are drafts. They are NOT legally reviewed. Set `reviewed: true`
 *   only after a qualified review of the final texts.
 * See docs/legal-configuration.md.
 */
export interface PostalAddress {
  street: string;
  postalCode: string;
  city: string;
  country: string;
}

export interface LegalConfig {
  /** Full name of the owner of the individual business. */
  ownerName: string;
  /** Business designation used in addition to the owner's name. */
  businessName: string;
  /** Ladungsfähige Anschrift — mandatory. */
  address: PostalAddress | null;
  /** E-mail for fast electronic contact — mandatory. */
  email: string | null;
  /** Contact e-mail of the controller in the privacy policy. Falls back to `email`. */
  privacyEmail: string | null;
  /** Phone number or another fast, direct communication channel — commonly expected. */
  phone: string | null;
  /** USt-IdNr. per § 27a UStG — only if one has been issued. */
  vatId: string | null;
  /** Whether a VAT ID exists. `null` = not answered yet (blocks production). */
  hasVatId: boolean | null;
  /** Wirtschafts-Identifikationsnummer — only if issued. */
  economicId: string | null;
  /** Commercial register entry — individual businesses are usually not registered. */
  register: { court: string; number: string } | null;
  /** Whether the business is registered in a commercial register. `null` = not answered yet. */
  isRegistered: boolean | null;
  /** Person responsible for editorial content per § 18 Abs. 2 MStV (name + address). */
  editorialResponsible: { name: string; address: PostalAddress | null } | null;
  /** Data protection supervisory authority competent for the business location. */
  supervisoryAuthority: { name: string; url: string; address?: PostalAddress; email?: string } | null;
  /** Provider that processes e-mail sent to the published addresses. `null` = not supplied yet (blocks production). */
  emailProvider: { name: string; address: string; privacyUrl: string } | null;
  /** Hosting provider stated in the privacy policy. */
  hosting: { name: string; address: string; privacyUrl: string };
  /** Set to true once the owner has approved the final legal texts. This is not a professional legal review. */
  reviewed: boolean;
  /**
   * Questions the owner has explicitly postponed. A postponed field that is still `null` does not block
   * production and is not rendered, but the readiness check keeps listing it as an open item.
   */
  deferred: Array<'hasVatId' | 'isRegistered'>;
  /** Date (YYYY-MM-DD) of the last content update of the privacy policy. */
  privacyLastUpdated: string;
}

export const legal: LegalConfig = {
  ownerName: 'Dominik Hahn',
  businessName: 'DH Agentic Consulting',
  address: { street: 'Raiffeisenstraße 4B', postalCode: '55491', city: 'Büchenbeuren', country: 'Deutschland' },
  email: 'info@dominikhahn.io',
  privacyEmail: 'dominik.hahn@dominikhahn.io',
  phone: '+49 151 56065285',
  vatId: null,
  hasVatId: null,
  economicId: null,
  register: null,
  isRegistered: null,
  editorialResponsible: {
    name: 'Dominik Hahn',
    address: { street: 'Raiffeisenstraße 4B', postalCode: '55491', city: 'Büchenbeuren', country: 'Deutschland' },
  },
  supervisoryAuthority: {
    name: 'Der Landesbeauftragte für den Datenschutz und die Informationsfreiheit Rheinland-Pfalz',
    url: 'https://www.datenschutz.rlp.de/',
    address: { street: 'Hintere Bleiche 34', postalCode: '55116', city: 'Mainz', country: 'Deutschland' },
    email: 'poststelle@datenschutz.rlp.de',
  },
  // Same setup as the owner's published privacy policy on agenticstack.eu — confirm for dominikhahn.io.
  emailProvider: {
    name: 'Google Ireland Limited (Gmail)',
    address: 'Gordon House, Barrow Street, Dublin 4, Irland',
    privacyUrl: 'https://policies.google.com/privacy',
  },
  hosting: {
    name: 'Cloudflare, Inc.',
    address: '101 Townsend St, San Francisco, CA 94107, USA',
    privacyUrl: 'https://www.cloudflare.com/de-de/privacypolicy/',
  },
  // Approved by the owner on 2026-12-04 (owner approval, not a professional legal review).
  reviewed: true,
  // The owner postponed the VAT ID and register questions on 2026-12-04. Answer them before relying on the Impressum.
  deferred: ['hasVatId', 'isRegistered'],
  privacyLastUpdated: '2026-12-03',
};

export interface LegalIssue {
  field: string;
  message: string;
}

/** Returns the list of missing mandatory legal settings. Empty list = ready. */
export function legalIssues(config: LegalConfig = legal): LegalIssue[] {
  const issues: LegalIssue[] = [];
  if (!config.address) issues.push({ field: 'address', message: 'Ladungsfähige Anschrift fehlt.' });
  if (!config.email) issues.push({ field: 'email', message: 'E-Mail-Adresse fehlt.' });
  if (!config.phone) issues.push({ field: 'phone', message: 'Telefonnummer (oder anderer schneller Kontaktweg) fehlt.' });
  if (config.hasVatId === null && !config.deferred.includes('hasVatId'))
    issues.push({ field: 'hasVatId', message: 'Angabe fehlt, ob eine USt-IdNr. vorhanden ist.' });
  if (config.hasVatId === true && !config.vatId)
    issues.push({ field: 'vatId', message: 'USt-IdNr. als vorhanden markiert, aber nicht eingetragen.' });
  if (config.isRegistered === null && !config.deferred.includes('isRegistered'))
    issues.push({ field: 'isRegistered', message: 'Angabe fehlt, ob ein Registereintrag besteht.' });
  if (config.isRegistered === true && !config.register)
    issues.push({ field: 'register', message: 'Registereintrag als vorhanden markiert, aber nicht eingetragen.' });
  if (!config.editorialResponsible?.address)
    issues.push({
      field: 'editorialResponsible',
      message: 'Anschrift der verantwortlichen Person nach § 18 Abs. 2 MStV fehlt.',
    });
  if (!config.emailProvider) issues.push({ field: 'emailProvider', message: 'E-Mail-Anbieter für die Datenschutzerklärung fehlt.' });
  if (!config.supervisoryAuthority)
    issues.push({ field: 'supervisoryAuthority', message: 'Zuständige Datenschutz-Aufsichtsbehörde fehlt.' });
  if (!config.reviewed) issues.push({ field: 'reviewed', message: 'Rechtstexte sind nicht als geprüft markiert (reviewed: false).' });
  return issues;
}

/** Postponed questions that are still unanswered. They do not block production. */
export function legalOpenItems(config: LegalConfig = legal): LegalIssue[] {
  const open: LegalIssue[] = [];
  if (config.hasVatId === null && config.deferred.includes('hasVatId'))
    open.push({ field: 'hasVatId', message: 'Zurückgestellt: Angabe, ob eine USt-IdNr. vorhanden ist.' });
  if (config.isRegistered === null && config.deferred.includes('isRegistered'))
    open.push({ field: 'isRegistered', message: 'Zurückgestellt: Angabe, ob ein Registereintrag besteht.' });
  return open;
}

export const legalComplete = legalIssues().length === 0;
