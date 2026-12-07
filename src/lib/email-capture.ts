/**
 * Email capture switch. Forms render only when PUBLIC_EMAIL_CAPTURE is "on" AND a Formspree form id
 * for the capture list is set. Both stay unset until the Privacy Policy wording that covers email
 * capture is approved and merged (owner decision, 2026-12-07; see docs/STRATEGY.md).
 */
const on = import.meta.env.PUBLIC_EMAIL_CAPTURE === 'on';
export const CAPTURE_FORM_ID: string = (on && import.meta.env.PUBLIC_FORMSPREE_CAPTURE_ID) || '';
