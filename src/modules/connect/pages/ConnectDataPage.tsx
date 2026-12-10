import {
  ModusWcBreadcrumbs,
  ModusWcButton,
  ModusWcChip,
  ModusWcDropdownMenu,
  ModusWcIcon,
  ModusWcMenuItem,
  ModusWcTable,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import type { IBreadcrumb, ITableColumn } from '@trimble-oss/moduswebcomponents';
import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import designsIcon from '../../../assets/custom-icons/designs.svg';
import {
  CONNECT_SAMPLE_FILES,
  connectDesignObjects,
  connectFolder,
  connectItemTypeLabel,
  type ConnectFile,
  type ConnectFileKind,
  type ConnectObjectType,
} from '../../../data/connectFiles';
import { PROJECT_RECORDS } from '../../../data/projects';
import { useExperiment } from '../../../experiments/ExperimentContext';
import { ConnectFilePanel } from '../components/ConnectFilePanel';
import { connectDataPath, connectFolderPath } from '../nav';

const OBJECT_ICONS: Record<ConnectObjectType, string> = {
  design: designsIcon,
};

type ExplorerView = 'folders' | 'designs';

const EXPLORER_VIEWS: readonly { id: ExplorerView; label: string }[] = [
  { id: 'folders', label: 'Folders' },
  { id: 'designs', label: 'All designs' },
];

type LocationLink = {
  label: string;
  /** Absent when the segment opens the explorer root. */
  folderId?: string;
};

type ExplorerRow = {
  id: string;
  name: string;
  kind: ConnectFileKind;
  objectType?: ConnectObjectType;
  typeLabel: string;
  modifiedBy: string;
  modifiedOn: string;
  size: string;
  tags: string;
  location?: string;
  locationLinks?: LocationLink[];
  selected: boolean;
};

const openFolderRef: { current: (id: string) => void } = {
  current: () => {},
};

const openLocationRef: { current: (folderId?: string) => void } = {
  current: () => {},
};

const EMPTY_FILES: readonly ConnectFile[] = [];

function isExplorerRow(row: unknown): row is ExplorerRow {
  return (
    typeof row === 'object' &&
    row != null &&
    'id' in row &&
    'kind' in row &&
    'name' in row &&
    'selected' in row
  );
}

function paintFileLabel(
  label: HTMLElement,
  selected: boolean,
  hovered: boolean,
  openable: boolean,
) {
  label.style.color =
    hovered || selected
      ? 'var(--modus-wc-color-primary)'
      : 'var(--modus-wc-color-base-content)';
  label.style.textDecoration = hovered ? 'underline' : 'none';
  label.style.textUnderlineOffset = '0.15em';
  label.style.cursor = hovered || openable ? 'pointer' : 'inherit';
}

function renderFileName(value: unknown, row: unknown): HTMLElement {
  const kind = isExplorerRow(row) ? row.kind : 'file';
  const selected = isExplorerRow(row) && row.selected;
  const wrap = document.createElement('span');
  wrap.className = selected
    ? 'connect-file-name connect-file-open connect-file-selected'
    : 'connect-file-name connect-file-open';
  wrap.style.display = 'inline-flex';
  wrap.style.alignItems = 'center';
  wrap.style.gap = '0.5rem';

  const objectIcon = isExplorerRow(row) && row.objectType ? OBJECT_ICONS[row.objectType] : undefined;
  if (kind === 'object' && objectIcon) {
    const icon = document.createElement('img');
    icon.className = 'connect-design-icon';
    icon.alt = '';
    icon.src = objectIcon;
    icon.width = 24;
    icon.height = 24;
    wrap.append(icon);
  } else {
    const icon = document.createElement('modus-wc-icon');
    icon.setAttribute('decorative', '');
    icon.setAttribute('name', kind === 'folder' ? 'folder_closed' : 'file');
    icon.setAttribute('size', 'sm');
    wrap.append(icon);
  }

  const label = document.createElement(kind === 'folder' ? 'a' : 'span');
  label.className = 'connect-file-label';
  label.textContent = typeof value === 'string' ? value : '';
  const openable = kind === 'folder';
  paintFileLabel(label, selected, false, openable);
  if (label instanceof HTMLAnchorElement) {
    label.href = '#';
  }
  label.addEventListener('mouseenter', () => paintFileLabel(label, selected, true, openable));
  label.addEventListener('mouseleave', () => paintFileLabel(label, selected, false, openable));
  label.addEventListener('click', (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (isExplorerRow(row) && row.kind === 'folder') {
      openFolderRef.current(row.id);
    }
  });

  wrap.append(label);
  return wrap;
}

function renderLocation(_value: unknown, row: unknown): HTMLElement {
  const path = document.createElement('span');
  path.className = 'connect-location-path';
  if (!isExplorerRow(row)) {
    return path;
  }

  const appendSeparator = () => {
    const separator = document.createElement('span');
    separator.className = 'connect-location-sep';
    separator.setAttribute('aria-hidden', 'true');
    separator.textContent = '>';
    path.append(separator);
  };

  row.locationLinks?.forEach((segment, index) => {
    if (index > 0) {
      appendSeparator();
    }
    const link = document.createElement('a');
    link.className = 'connect-location-link';
    link.href = '#';
    link.textContent = segment.label;
    link.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      openLocationRef.current(segment.folderId);
    });
    path.append(link);
  });

  if (row.locationLinks?.length) {
    appendSeparator();
  }
  const current = document.createElement('span');
  current.className = 'connect-location-current';
  current.textContent = row.name;
  path.append(current);
  return path;
}

const COLUMNS: ITableColumn[] = [
  {
    id: 'name',
    accessor: 'name',
    header: 'Name',
    sortable: true,
    cellRenderer: renderFileName,
  },
  {
    id: 'type',
    accessor: 'typeLabel',
    header: 'Type',
  },
  {
    id: 'modifiedBy',
    accessor: 'modifiedBy',
    header: 'Modified by',
  },
  {
    id: 'modifiedOn',
    accessor: 'modifiedOn',
    header: 'Modified on',
  },
  {
    id: 'size',
    accessor: 'size',
    header: 'Size',
  },
  {
    id: 'tags',
    accessor: 'tags',
    header: 'Tags',
  },
];

const LOCATION_COLUMN: ITableColumn = {
  id: 'location',
  accessor: 'location',
  header: 'Location',
  cellRenderer: renderLocation,
};

function explorerRow(
  file: ConnectFile,
  selectedId: string | null,
  location?: { projectName: string; folders: readonly ConnectFile[] },
): ExplorerRow {
  const locationLinks = location
    ? [
        { label: location.projectName },
        ...location.folders.map((folder) => ({ label: folder.name, folderId: folder.id })),
      ]
    : undefined;
  const locationLabel = locationLinks
    ? [...locationLinks.map((segment) => segment.label), file.name].join(' > ')
    : undefined;
  return {
    id: file.id,
    name: file.name,
    kind: file.kind,
    objectType: file.objectType,
    typeLabel: connectItemTypeLabel(file),
    modifiedBy: file.modifiedBy,
    modifiedOn: file.modifiedOn,
    size: file.size,
    tags: file.tags,
    location: locationLabel,
    locationLinks,
    selected: file.id === selectedId,
  };
}

export function ConnectDataPage() {
  const { projectId = '', folderId = '' } = useParams();
  const { config } = useExperiment();
  const showObjectFilter = config.products.connect.explorerObjects === 'filter';
  const navigate = useNavigate();
  const folder = folderId ? connectFolder(folderId) : undefined;
  const files = folder ? (folder.children ?? EMPTY_FILES) : CONNECT_SAMPLE_FILES;
  const designObjects = useMemo(() => connectDesignObjects(), []);
  const projectName =
    PROJECT_RECORDS.find((record) => record.id === projectId)?.name ?? 'Project';
  const [explorerView, setExplorerView] = useState<ExplorerView>('folders');
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const showingDesigns = explorerView === 'designs';
  const selectedFile = showingDesigns
    ? (designObjects.find((item) => item.file.id === selectedId)?.file ?? null)
    : (files.find((file) => file.id === selectedId) ?? null);
  openFolderRef.current = (id: string) => {
    setExplorerView('folders');
    setSelectedId(null);
    navigate(connectFolderPath(projectId, id));
  };
  openLocationRef.current = (folderId?: string) => {
    setExplorerView('folders');
    setSelectedId(null);
    navigate(folderId ? connectFolderPath(projectId, folderId) : connectDataPath(projectId));
  };
  const rows = useMemo(
    () =>
      showingDesigns
        ? designObjects.map((item) =>
            explorerRow(item.file, selectedId, { projectName, folders: item.folders }),
          )
        : files.map((file) => explorerRow(file, selectedId)),
    [designObjects, files, projectName, selectedId, showingDesigns],
  );
  const columns = useMemo(
    () =>
      showingDesigns
        ? [
            { ...COLUMNS[0], width: '20%' },
            { ...LOCATION_COLUMN, width: '20%' },
            ...COLUMNS.slice(1),
          ]
        : COLUMNS,
    [showingDesigns],
  );

  const chooseView = (next: ExplorerView) => {
    setMenuOpen(false);
    if (next === explorerView) {
      return;
    }
    setSelectedId(null);
    setExplorerView(next);
  };

  const followCrumb = (event: MouseEvent<HTMLDivElement>) => {
    const link = (event.target as Element).closest('a[href]');
    if (
      !link ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    const href = link.getAttribute('href');
    if (!href) {
      return;
    }
    setExplorerView('folders');
    setSelectedId(null);
    navigate(href);
  };

  useEffect(() => {
    setSelectedId(null);
  }, [folderId]);

  useEffect(() => {
    if (folderId && !folder) {
      navigate(connectDataPath(projectId), { replace: true });
    }
  }, [folder, folderId, navigate, projectId]);
  const crumbs = useMemo<IBreadcrumb[]>(() => {
    if (!folder) {
      return [];
    }
    return [
      { label: 'Explorer', url: connectDataPath(projectId) },
      { label: folder.name },
    ];
  }, [folder, projectId]);
  const designCrumbs = useMemo<IBreadcrumb[]>(
    () => [{ label: 'Explorer', url: connectDataPath(projectId) }],
    [projectId],
  );
  const viewLabel = showingDesigns ? 'All designs' : 'Folders';

  if (folderId && !folder) {
    return null;
  }

  return (
    <div className={selectedFile ? 'connect-explorer connect-explorer-open' : 'connect-explorer'}>
      <div className="connect-explorer-main">
      <div className="connect-explorer-toolbar">
        {showingDesigns ? (
          <div className="connect-explorer-path connect-explorer-heading" onClickCapture={followCrumb}>
            <ModusWcTypography hierarchy="h1" label="All designs" size="lg" weight="semibold">
              <span>All designs</span>
            </ModusWcTypography>
            <ModusWcTypography
              customClass="connect-explorer-note"
              hierarchy="p"
              label="Designs from every folder"
              size="sm"
            >
              <span>Designs from every folder</span>
            </ModusWcTypography>
            <ModusWcBreadcrumbs aria-label="Explorer path" items={designCrumbs} size="sm" />
          </div>
        ) : folder ? (
          <div className="connect-explorer-path" onClickCapture={followCrumb}>
            <div className="connect-explorer-title">
              <ModusWcTypography hierarchy="h1" label={folder.name}>
                <span>{folder.name}</span>
              </ModusWcTypography>
            </div>
            <ModusWcBreadcrumbs aria-label="Explorer path" items={crumbs} size="sm" />
          </div>
        ) : (
          <ModusWcTypography hierarchy="h1" label="Explorer" size="lg" weight="semibold">
            <span>Explorer</span>
          </ModusWcTypography>
        )}
        <div className="connect-explorer-actions">
          {showObjectFilter ? (
            <div className="connect-explorer-filters" role="group" aria-label="Objects in explorer">
              {EXPLORER_VIEWS.map((view) => (
                <ModusWcChip
                  key={view.id}
                  active={explorerView === view.id}
                  label={view.label}
                  size="sm"
                  onChipClick={() => chooseView(view.id)}
                />
              ))}
            </div>
          ) : (
            <ModusWcDropdownMenu
              buttonAriaLabel={viewLabel}
              buttonColor="tertiary"
              buttonSize="sm"
              buttonVariant="outlined"
              menuPlacement="bottom-end"
              menuSize="sm"
              menuStrategy="fixed"
              menuVisible={menuOpen}
              onMenuVisibilityChange={(event) => setMenuOpen(event.detail.isVisible)}
            >
              <div className="connect-explorer-view" slot="button">
                <span>{viewLabel}</span>
                <ModusWcIcon decorative name="expand_more" size="xs" />
              </div>
              <div slot="menu">
                {EXPLORER_VIEWS.map((view) => (
                  <ModusWcMenuItem
                    key={view.id}
                    label={view.label}
                    selected={explorerView === view.id}
                    size="sm"
                    value={view.id}
                    onItemSelect={() => chooseView(view.id)}
                  />
                ))}
              </div>
            </ModusWcDropdownMenu>
          )}
          <ModusWcButton
            aria-label="Grid"
            aria-pressed="false"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="view_grid" size="sm" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="List"
            aria-pressed="true"
            color="tertiary"
            shape="square"
            size="sm"
            variant="outlined"
          >
            <ModusWcIcon decorative name="view_list" size="sm" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="3D"
            aria-pressed="false"
            color="tertiary"
            size="sm"
            variant="borderless"
          >
            3D
          </ModusWcButton>
          <ModusWcButton
            aria-label="More"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="more_vertical" size="sm" />
          </ModusWcButton>
          <span className="connect-explorer-add">
            <ModusWcButton color="primary" size="sm" variant="filled">
              Add
            </ModusWcButton>
          </span>
        </div>
      </div>
      <div className="connect-explorer-list">
        <ModusWcTable
          key={showingDesigns ? 'designs' : (folder?.id ?? 'explorer')}
          caption={showingDesigns ? 'All designs' : folder ? folder.name : 'Explorer'}
          columns={columns}
          data={rows}
          hover
          selectable="single"
          selectedRowIds={selectedFile ? [selectedFile.id] : []}
          onRowClick={(event) => {
            const id = event.detail?.row?.id;
            if (typeof id === 'string') {
              setSelectedId(id);
            }
          }}
          onRowSelectionChange={(event) => {
            const id = event.detail?.selectedRowIds?.[0];
            setSelectedId(id ?? null);
          }}
        />
      </div>
      </div>
      <ConnectFilePanel file={selectedFile} onClose={() => setSelectedId(null)} />
    </div>
  );
}
