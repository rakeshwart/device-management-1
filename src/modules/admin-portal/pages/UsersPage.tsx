import type { ITableColumn } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcButton,
  ModusWcCard,
  ModusWcIcon,
  ModusWcPagination,
  ModusWcTable,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { useMemo, useState } from 'react';

import { ADMIN_PORTAL_USERS } from '../../../data/adminPortalUsers';
import { usePageTitle } from '../../../hooks/usePageTitle';
import { AdminConsoleSideNav } from '../components/AdminConsoleSideNav';
import { AdminPortalFooter } from '../components/AdminPortalFooter';
import {
  type AdminPortalUserRow,
  renderAdminUserActions,
  renderAdminUserCredits,
  renderAdminUserLicenses,
  renderAdminUserName,
  renderAdminUserStatus,
} from '../components/adminPortalUserTableCells';

/** Design reference: https://www.figma.com/design/N6olL65qySN6S5eywlZkcq/Untitled?node-id=331-38073 */
const FIGMA_NODE = '331:38073';
const PAGE_SIZE = 20;

const COLUMNS: ITableColumn[] = [
  {
    id: 'displayName',
    accessor: 'displayName',
    header: 'Name',
    sortable: true,
    cellRenderer: renderAdminUserName,
  },
  { id: 'role', accessor: 'role', header: 'Role', sortable: true },
  {
    id: 'status',
    accessor: 'status',
    header: 'Status',
    sortable: true,
    cellRenderer: renderAdminUserStatus,
  },
  { id: 'lastLogin', accessor: 'lastLogin', header: 'Last login', sortable: true },
  {
    id: 'trimbleCredits',
    accessor: 'trimbleCredits',
    header: 'Trimble Credits',
    cellRenderer: renderAdminUserCredits,
  },
  {
    id: 'licenses',
    accessor: 'licenses',
    header: 'Licenses',
    cellRenderer: renderAdminUserLicenses,
  },
  {
    id: 'actions',
    accessor: 'id',
    header: '',
    cellRenderer: () => renderAdminUserActions(),
  },
];

function readInputValue(event: CustomEvent): string {
  const target = event.detail?.target;
  if (target instanceof HTMLInputElement) {
    return target.value;
  }
  return '';
}

function matchesQuery(row: AdminPortalUserRow, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) {
    return true;
  }
  return (
    row.displayName.toLowerCase().includes(needle) || row.email.toLowerCase().includes(needle)
  );
}

export function AdminUsersPage() {
  usePageTitle('Users', 'Admin Console');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  const allRows = useMemo<AdminPortalUserRow[]>(
    () =>
      ADMIN_PORTAL_USERS.map((user) => ({
        ...user,
        displayName: `${user.firstName} ${user.lastName}`,
      })),
    [],
  );

  const filteredRows = useMemo(
    () => allRows.filter((row) => matchesQuery(row, query)),
    [allRows, query],
  );

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredRows.slice(start, start + PAGE_SIZE);
  }, [filteredRows, safePage]);

  const rangeStart = filteredRows.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(safePage * PAGE_SIZE, filteredRows.length);

  return (
    <div className="admin-portal-shell" data-figma-node={FIGMA_NODE}>
      <AdminConsoleSideNav activeItem="users" />
      <div className="admin-portal-main">
        <div className="admin-portal-content">
          <ModusWcTypography
            hierarchy="h1"
            label={`Users (${ADMIN_PORTAL_USERS.length})`}
            size="2xl"
            weight="bold"
          />
          <div className="admin-portal-toolbar">
            <ModusWcTextInput
              customClass="admin-portal-search"
              label="Search by name or email"
              placeholder="Search by name or email"
              value={query}
              onInputChange={(event) => {
                setQuery(readInputValue(event));
                setPage(1);
              }}
            />
            <div className="admin-portal-toolbar-actions">
              <ModusWcButton color="tertiary" size="sm" variant="outlined">
                <ModusWcIcon decorative name="filter_list" size="xs" />
                Filter
              </ModusWcButton>
              <ModusWcButton color="tertiary" size="sm" variant="outlined">
                <ModusWcIcon decorative name="export" size="xs" />
                Export
              </ModusWcButton>
              <ModusWcButton color="primary" size="sm" variant="filled">
                <ModusWcIcon decorative name="add_circle" size="xs" />
                Add users
              </ModusWcButton>
            </div>
          </div>
          <ModusWcCard bordered padding="compact">
            <ModusWcTable
              caption="Account users"
              columns={COLUMNS}
              data={pageRows}
              density="compact"
              hover
              selectable="multi"
            />
            <div className="admin-portal-table-footer">
              <ModusWcTypography
                hierarchy="p"
                label={`Showing ${rangeStart}-${rangeEnd} / ${filteredRows.length}`}
                size="sm"
              />
              <ModusWcPagination
                count={totalPages}
                page={safePage}
                size="sm"
                onPageChange={(event) => {
                  setPage(event.detail.newPage);
                }}
              />
            </div>
          </ModusWcCard>
        </div>
        <AdminPortalFooter />
      </div>
    </div>
  );
}