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
  supervisoryAuthority: { name: string; url: string } | null;
  /** Hosting provider stated in the privacy policy. */
  hosting: { name: string; address: string; privacyUrl: string };
  /** Set to true only after the final legal texts were reviewed by a qualified person. */
  reviewed: boolean;
  /** Date (YYYY-MM-DD) of the last content update of the privacy policy. */
  privacyLastUpdated: string;
}

export const legal: LegalConfig = {
  ownerName: 'Dominik Hahn',
  businessName: 'DH Agentic Consulting',
  address: null,
  email: null,
  phone: null,
  vatId: null,
  hasVatId: null,
  economicId: null,
  register: null,
  isRegistered: null,
  editorialResponsible: { name: 'Dominik Hahn', address: null },
  supervisoryAuthority: null,
  hosting: {
    name: 'Cloudflare, Inc.',
    address: '101 Townsend St, San Francisco, CA 94107, USA',
    privacyUrl: 'https://www.cloudflare.com/privacypolicy/',
  },
  reviewed: false,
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
  if (config.hasVatId === null) issues.push({ field: 'hasVatId', message: 'Angabe fehlt, ob eine USt-IdNr. vorhanden ist.' });
  if (config.hasVatId === true && !config.vatId)
    issues.push({ field: 'vatId', message: 'USt-IdNr. als vorhanden markiert, aber nicht eingetragen.' });
  if (config.isRegistered === null) issues.push({ field: 'isRegistered', message: 'Angabe fehlt, ob ein Registereintrag besteht.' });
  if (config.isRegistered === true && !config.register)
    issues.push({ field: 'register', message: 'Registereintrag als vorhanden markiert, aber nicht eingetragen.' });
  if (!config.editorialResponsible?.address)
    issues.push({
      field: 'editorialResponsible',
      message: 'Anschrift der verantwortlichen Person nach § 18 Abs. 2 MStV fehlt.',
    });
  if (!config.supervisoryAuthority)
    issues.push({ field: 'supervisoryAuthority', message: 'Zuständige Datenschutz-Aufsichtsbehörde fehlt.' });
  if (!config.reviewed) issues.push({ field: 'reviewed', message: 'Rechtstexte sind nicht als geprüft markiert (reviewed: false).' });
  return issues;
}

export const legalComplete = legalIssues().length === 0;
