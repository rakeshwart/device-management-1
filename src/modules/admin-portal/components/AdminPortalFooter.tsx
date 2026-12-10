import { ModusWcLogo, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';

const FOOTER_LINKS = [
  'Legal Terms and Conditions',
  'Website Terms of Use',
  'Privacy Center',
  'Privacy Notice',
  'California Notice at Collection',
  'Your Privacy Choices (Opt-Out)',
] as const;

export function AdminPortalFooter() {
  return (
    <footer className="admin-portal-footer">
      <div className="admin-portal-footer-lead">
        <ModusWcLogo alt="Trimble" customClass="admin-portal-footer-logo" name="trimble" />
        <ModusWcTypography
          customClass="admin-portal-footer-copy"
          hierarchy="p"
          label="© 2025 Trimble Inc."
          size="xs"
        />
      </div>
      <ModusWcTypography
        customClass="admin-portal-footer-about"
        hierarchy="p"
        label="Trimble is a global technology company that connects the physical and digital worlds, transforming the ways work gets done."
        size="xs"
      />
      <ul className="admin-portal-footer-links">
        {FOOTER_LINKS.map((label) => (
          <li key={label}>
            <ModusWcTypography hierarchy="p" label={label} size="xs" />
          </li>
        ))}
      </ul>
    </footer>
  );
}