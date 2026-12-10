import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcIcon,
  ModusWcMenu,
  ModusWcMenuItem,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';

import { ADMIN_PORTAL_ACCOUNT_NAME } from '../../../data/adminPortalUsers';

type AdminNavItem = {
  icon: string;
  label: string;
  value: string;
  badge?: string;
};

const PRIMARY_ITEMS: AdminNavItem[] = [
  { icon: 'home', label: 'Home', value: 'home' },
  { icon: 'settings', label: 'Account Settings', value: 'account-settings' },
  { icon: 'credit_card', label: 'Billing & Payment', value: 'billing' },
  { icon: 'document', label: 'Contracts', value: 'contracts' },
  { icon: 'apps', label: 'Products & Licenses', value: 'products' },
  { icon: 'people_group', label: 'Users', value: 'users' },
  { icon: 'people_couple', label: 'User Groups', value: 'user-groups' },
  { icon: 'in_field_device', label: 'Devices', value: 'devices' },
  { icon: 'code', label: 'Applications', value: 'applications', badge: 'BETA' },
  { icon: 'trimble_logo', label: 'Trimble Credits', value: 'credits' },
  { icon: 'server', label: 'Storage', value: 'storage' },
  { icon: 'bar_graph', label: 'Reports', value: 'reports' },
  { icon: 'shield', label: 'Security', value: 'security' },
  { icon: 'export', label: 'Exports', value: 'exports' },
];

const FOOTER_ITEMS = ['My Profile', 'My Products', 'Support'] as const;

type AdminConsoleSideNavProps = {
  activeItem?: string;
};

export function AdminConsoleSideNav({ activeItem = 'users' }: AdminConsoleSideNavProps) {
  return (
    <nav aria-label="Admin Console" className="admin-console-sidenav">
      <div className="admin-console-sidenav-account">
        <ModusWcTypography
          hierarchy="p"
          label={ADMIN_PORTAL_ACCOUNT_NAME}
          size="sm"
          weight="semibold"
        />
        <ModusWcButton color="tertiary" size="sm" variant="borderless">
          Change account
        </ModusWcButton>
      </div>
      <ModusWcTypography
        customClass="admin-console-sidenav-heading"
        hierarchy="p"
        label="Account"
        size="xs"
        weight="semibold"
      />
      <ModusWcMenu aria-label="Account navigation" customClass="admin-console-sidenav-menu" size="md">
        {PRIMARY_ITEMS.map((item) => {
          const selected = item.value === activeItem;
          return (
            <ModusWcMenuItem
              key={item.value}
              aria-current={selected ? 'page' : undefined}
              customClass={item.badge ? 'admin-console-sidenav-item--with-badge' : undefined}
              label={item.label}
              selected={selected}
              size="md"
              value={item.value}
            >
              <ModusWcIcon
                customClass="nav-icon"
                decorative
                name={item.icon}
                size="md"
                slot="start-icon"
              />
              {item.badge ? (
                <ModusWcBadge
                  color="primary"
                  customClass="admin-console-sidenav-beta"
                  size="sm"
                  slot="end"
                  variant="filled"
                >
                  {item.badge}
                </ModusWcBadge>
              ) : null}
            </ModusWcMenuItem>
          );
        })}
      </ModusWcMenu>
      <ul className="admin-console-sidenav-footer-list">
        {FOOTER_ITEMS.map((label) => (
          <li key={label}>
            <ModusWcButton color="tertiary" size="sm" variant="borderless">
              {label}
            </ModusWcButton>
          </li>
        ))}
      </ul>
    </nav>
  );
}