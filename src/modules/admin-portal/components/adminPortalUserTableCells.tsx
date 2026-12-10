import type { AdminPortalUser } from '../../../data/adminPortalUsers';

export type AdminPortalUserRow = AdminPortalUser & {
  displayName: string;
};

function el(tag: string, className?: string, text?: string): HTMLElement {
  const node = document.createElement(tag);
  if (className) {
    node.className = className;
  }
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function button(className: string, text?: string): HTMLButtonElement {
  const node = document.createElement('button');
  node.type = 'button';
  node.className = className;
  if (text !== undefined) {
    node.textContent = text;
  }
  return node;
}

function asAdminRow(row: unknown): AdminPortalUserRow {
  return row as AdminPortalUserRow;
}

export function renderAdminUserName(_value: unknown, row: unknown): HTMLElement {
  const user = asAdminRow(row);
  const wrap = el('div', 'admin-portal-user-name');
  wrap.append(el('span', 'admin-portal-user-name-primary', user.displayName));
  wrap.append(el('span', 'admin-portal-user-name-email', user.email));
  return wrap;
}

export function renderAdminUserStatus(_value: unknown, row: unknown): HTMLElement {
  const user = asAdminRow(row);
  const wrap = el(
    'div',
    user.status === 'Error'
      ? 'admin-portal-user-status admin-portal-user-status--error'
      : 'admin-portal-user-status',
  );
  const label = el('span', '', user.status);
  wrap.append(label);
  if (user.status === 'Error') {
    wrap.append(button('admin-portal-user-status-retry', 'Try again'));
  }
  return wrap;
}

export function renderAdminUserCredits(value: unknown): string | HTMLElement {
  if (!value) {
    return '';
  }
  const icon = document.createElement('modus-wc-icon');
  icon.setAttribute('name', 'check_circle');
  icon.setAttribute('decorative', '');
  icon.setAttribute('size', 'sm');
  return icon;
}

export function renderAdminUserLicenses(_value: unknown, row: unknown): HTMLElement {
  const user = asAdminRow(row);
  const wrap = el('div', 'admin-portal-user-licenses');
  if (user.licenseActionNeeded) {
    wrap.append(el('span', 'admin-portal-license-action', 'Action needed'));
    wrap.append(
      el(
        'span',
        'admin-portal-license-pending',
        user.licensePendingMessage ?? 'Licenses pending contract activation',
      ),
    );
    wrap.append(button('admin-portal-license-contract', 'View contract'));
    if (user.licenses) {
      wrap.append(el('hr', 'admin-portal-license-divider'));
      wrap.append(el('p', 'admin-portal-license-copy', user.licenses));
    }
    return wrap;
  }
  wrap.append(el('p', 'admin-portal-license-copy', user.licenses || '—'));
  return wrap;
}

export function renderAdminUserActions(): HTMLElement {
  const host = button('admin-portal-row-actions');
  host.setAttribute('aria-label', 'Row actions');
  const icon = document.createElement('modus-wc-icon');
  icon.setAttribute('name', 'more_vertical');
  icon.setAttribute('decorative', '');
  icon.setAttribute('size', 'sm');
  host.append(icon);
  return host;
}