import type { IBreadcrumb, ITableColumn } from '@trimble-oss/moduswebcomponents';
import {
  ModusWcBreadcrumbs,
  ModusWcButton,
  ModusWcIcon,
  ModusWcTable,
  ModusWcTextInput,
  ModusWcTypography,
} from '@trimble-oss/moduswebcomponents-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { assetForDevice, assetsForProject } from '../../data/assets';
import {
  DEVICES,
  devicesForProject,
  type DeviceCategory,
  type RemoteAccessStatus,
} from '../../data/devices';
import { assetListIcon, deviceListIcon, remoteListIcon } from '../../data/listIcons';
import { reportedAtLabel } from '../../data/mapEntities';
import {
  assetMarkerUrl,
  combinedReporting,
  deviceMarkerUrl,
  deviceReportingState,
} from '../../data/mapMarkers';
import { PROJECT_RECORDS } from '../../data/projects';
import { showsProjectAssets } from '../../experiments/config';
import { useExperiment } from '../../experiments/ExperimentContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { connectDataPath } from '../connect/nav';
import { ProjectDevicePanel } from './ProjectDevicePanel';
import { ProjectDevicesMap, type ProjectDeviceMapPin } from './ProjectDevicesMap';

type ProjectProduct = 'connect' | 'worksmanager';

type ProjectAssetRow = {
  id: string;
  name: string;
  description: string;
  activeDesign: string;
  lastReported: string;
  lastReportedAt: number;
  assetType: string;
  latitude: number;
  longitude: number;
  markerUrl: string;
};

type ProjectDeviceRow = {
  id: string;
  name: string;
  description: string;
  activeDesign: string;
  lastReported: string;
  lastReportedAt: number;
  model: string;
  category: DeviceCategory;
  remoteAccessStatus: RemoteAccessStatus;
  icon: string;
  latitude: number;
  longitude: number;
  markerUrl: string;
};

const PRODUCT_LABEL: Record<ProjectProduct, string> = {
  connect: 'Trimble Connect',
  worksmanager: 'WorksManager',
};

const PROJECTS_PATH: Record<ProjectProduct, string> = {
  connect: '/connect/projects',
  worksmanager: '/worksmanager/projects',
};

const REPORT_REFERENCE = new Date(2026, 11, 9);

function reportedAt(value: string): number {
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

/** Age of a device report against 9 Dec 2026. Map and details keep the absolute timestamp. */
function relativeLastReported(value: string): string {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const reported = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const days = Math.round((REPORT_REFERENCE.getTime() - reported.getTime()) / 86_400_000);
  if (days === 1) {
    return 'a day ago';
  }
  if (days < 30) {
    return `${days} days ago`;
  }

  const months =
    (REPORT_REFERENCE.getFullYear() - reported.getFullYear()) * 12 +
    (REPORT_REFERENCE.getMonth() - reported.getMonth());
  return `${months} months ago`;
}

function boundaryPositions(geometry: string): [number, number][] {
  try {
    const parsed: unknown = JSON.parse(geometry);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (point): point is [number, number] =>
        Array.isArray(point) &&
        point.length >= 2 &&
        typeof point[0] === 'number' &&
        typeof point[1] === 'number',
    );
  } catch {
    return [];
  }
}

function assetReporting(deviceIds: string[]) {
  return combinedReporting(
    deviceIds.map((deviceId) => {
      const device = DEVICES.find((item) => item.id === deviceId);
      return device ? deviceReportingState(device) : 'notreporting';
    }),
  );
}

function mapPins(
  rows: { id: string; name: string; latitude: number; longitude: number; markerUrl: string }[],
): ProjectDeviceMapPin[] {
  return rows.flatMap((row) => {
    if (!Number.isFinite(row.latitude) || !Number.isFinite(row.longitude)) {
      return [];
    }

    return [
      {
        id: row.id,
        name: row.name,
        latitude: row.latitude,
        longitude: row.longitude,
        markerUrl: row.markerUrl,
      },
    ];
  });
}

function readInputValue(event: CustomEvent<InputEvent>): string {
  const target = event.detail?.target;
  if (target instanceof HTMLInputElement) {
    return target.value;
  }

  return '';
}

function isProjectDeviceRow(row: unknown): row is ProjectDeviceRow {
  return typeof row === 'object' && row != null && 'name' in row && 'model' in row;
}

function renderDeviceName(_value: unknown, row: unknown): HTMLElement {
  const wrap = document.createElement('span');
  wrap.className = 'project-devices-name';
  if (!isProjectDeviceRow(row)) {
    return wrap;
  }

  const icon = document.createElement('img');
  icon.alt = '';
  icon.src = row.icon;
  icon.width = 24;
  icon.height = 24;

  const label = document.createElement('span');
  label.textContent = row.name;

  wrap.append(icon, label);
  return wrap;
}

function renderLastReported(_value: unknown, row: unknown): string {
  return isProjectDeviceRow(row) ? row.lastReported : '';
}

function renderRemote(_value: unknown, row: unknown): HTMLElement | string {
  if (!isProjectDeviceRow(row)) {
    return '—';
  }

  const remote = remoteListIcon(row.remoteAccessStatus);
  if (!remote) {
    return '—';
  }

  const icon = document.createElement('img');
  icon.alt = remote.label;
  icon.src = remote.src;
  icon.width = 24;
  icon.height = 24;
  return icon;
}

function isProjectAssetRow(row: unknown): row is ProjectAssetRow {
  return typeof row === 'object' && row != null && 'assetType' in row;
}

function renderAssetName(_value: unknown, row: unknown): HTMLElement {
  const wrap = document.createElement('span');
  wrap.className = 'project-devices-name';
  if (!isProjectAssetRow(row)) {
    return wrap;
  }

  const icon = document.createElement('img');
  icon.alt = '';
  icon.src = assetListIcon(row.assetType);
  icon.width = 24;
  icon.height = 24;

  const label = document.createElement('span');
  label.textContent = row.name;
  wrap.append(icon, label);
  return wrap;
}

function renderAssetReported(_value: unknown, row: unknown): string {
  return isProjectAssetRow(row) ? row.lastReported : '';
}

function assetDescription(make: string | null, model: string | null, type: string): string {
  const parts = [make, model].filter((part): part is string => Boolean(part?.trim()));
  return parts.length > 0 ? parts.join(' ') : type;
}

const ASSET_COLUMNS: ITableColumn[] = [
  {
    id: 'name',
    accessor: 'name',
    header: 'Asset name',
    cellRenderer: renderAssetName,
  },
  {
    id: 'description',
    accessor: 'description',
    header: 'Description',
  },
  {
    id: 'activeDesign',
    accessor: 'activeDesign',
    header: 'Active design',
  },
  {
    id: 'lastReported',
    accessor: 'lastReportedAt',
    header: 'Last reported',
    sortable: true,
    cellRenderer: renderAssetReported,
  },
];

const COLUMNS: ITableColumn[] = [
  {
    id: 'name',
    accessor: 'name',
    header: 'Device name',
    cellRenderer: renderDeviceName,
  },
  {
    id: 'description',
    accessor: 'description',
    header: 'Description',
  },
  {
    id: 'activeDesign',
    accessor: 'activeDesign',
    header: 'Active design',
  },
  {
    id: 'lastReported',
    accessor: 'lastReportedAt',
    header: 'Last reported',
    sortable: true,
    cellRenderer: renderLastReported,
  },
  {
    id: 'remote',
    accessor: 'remoteAccessStatus',
    header: 'Remote',
    cellRenderer: renderRemote,
  },
];

type ProjectDevicesPageProps = {
  product: ProjectProduct;
  projectId: string;
};

export function ProjectDevicesPage({ product, projectId }: ProjectDevicesPageProps) {
  const navigate = useNavigate();
  const { config } = useExperiment();
  const project = PROJECT_RECORDS.find((record) => record.id === projectId) ?? null;
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<'list' | 'map'>('list');
  const appName = PRODUCT_LABEL[product];
  const assetView =
    product === 'connect' && showsProjectAssets(config.products.connect.projectDevices);
  const assetIcons =
    product === 'connect' &&
    !assetView &&
    config.products.connect.projectDeviceIcon === 'asset';
  const pageLabel = assetView ? 'Assets' : 'Devices';
  const searchLabel = assetView ? 'Search for an asset' : 'Search for a device';

  useEffect(() => {
    if (assetView) {
      setSelectedId(null);
    }
  }, [assetView]);

  usePageTitle(project ? pageLabel : 'Project not found', appName);

  const crumbs = useMemo<IBreadcrumb[]>(() => {
    const items: IBreadcrumb[] = [{ label: 'Projects', url: PROJECTS_PATH[product] }];
    if (!project) {
      return items;
    }

    items.push(
      product === 'connect'
        ? { label: project.name, url: connectDataPath(project.id) }
        : { label: project.name },
    );
    items.push({ label: pageLabel });
    return items;
  }, [pageLabel, product, project]);

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return devicesForProject(projectId)
      .filter((device) => {
        if (!needle) {
          return true;
        }

        return (
          device.name.toLowerCase().includes(needle) ||
          device.description.toLowerCase().includes(needle)
        );
      })
      .map((device) => {
        const asset = assetForDevice(device.id);
        const reporting = deviceReportingState(device);
        return {
          id: device.id,
          name: device.name,
          description: device.description,
          activeDesign: device.activeDesign,
          lastReported: relativeLastReported(device.lastReported),
          lastReportedAt: reportedAt(device.lastReported),
          model: device.model,
          category: device.category,
          remoteAccessStatus: device.remoteAccessStatus,
          icon: assetIcons && asset ? assetListIcon(asset.type) : deviceListIcon(device.model),
          latitude: Number(device.latitude),
          longitude: Number(device.longitude),
          markerUrl:
            assetIcons && asset
              ? assetMarkerUrl(asset.type, reporting)
              : deviceMarkerUrl(device.model, reporting),
        };
      })
      .sort((left, right) => right.lastReportedAt - left.lastReportedAt);
  }, [assetIcons, projectId, query]);

  const assetRows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return assetsForProject(projectId)
      .filter((asset) => {
        if (!needle) {
          return true;
        }

        return (
          asset.name.toLowerCase().includes(needle) ||
          assetDescription(asset.make, asset.model, asset.type).toLowerCase().includes(needle)
        );
      })
      .map((asset) => ({
        id: asset.id,
        name: asset.name,
        description: assetDescription(asset.make, asset.model, asset.type),
        activeDesign: '—',
        lastReported: reportedAtLabel(asset.lastReported),
        lastReportedAt: reportedAt(asset.lastReported ?? ''),
        assetType: asset.type,
        latitude: asset.latitude,
        longitude: asset.longitude,
        markerUrl: assetMarkerUrl(asset.type, assetReporting(asset.deviceIds)),
      }))
      .sort((left, right) => right.lastReportedAt - left.lastReportedAt);
  }, [projectId, query]);

  const boundary = useMemo(
    () => (project ? boundaryPositions(project.address.geometry) : []),
    [project],
  );
  const pins = useMemo(
    () => mapPins(assetView ? assetRows : rows),
    [assetRows, assetView, rows],
  );

  const selectedDevice =
    selectedId == null
      ? null
      : (devicesForProject(projectId).find((device) => device.id === selectedId) ?? null);
  const selectedAsset = selectedDevice ? assetForDevice(selectedDevice.id) : undefined;
  const selectedIcon = selectedDevice
    ? assetIcons && selectedAsset
      ? assetListIcon(selectedAsset.type)
      : deviceListIcon(selectedDevice.model)
    : '';

  if (!project) {
    return (
      <div className="project-devices">
        <ModusWcTypography hierarchy="h1" label="Project not found" size="xl">
          Project not found
        </ModusWcTypography>
        <ModusWcTypography
          customClass="app-muted"
          hierarchy="p"
          label="This project is not in the prototype."
        >
          This project is not in the prototype.
        </ModusWcTypography>
      </div>
    );
  }

  return (
    <div className={selectedDevice ? 'project-devices project-devices-open' : 'project-devices'}>
      <div className="project-devices-main">
      <div
        className="contents"
        onClickCapture={(event) => {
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
          if (href) {
            navigate(href);
          }
        }}
      >
        <ModusWcBreadcrumbs aria-label="Page path" items={crumbs} size="sm" />
      </div>
      <div className="project-devices-header">
        <div className="project-devices-title">
          <ModusWcTypography hierarchy="h1" label={pageLabel} size="lg" weight="semibold">
            <span>{pageLabel}</span>
          </ModusWcTypography>
          <div className="project-devices-search">
            <ModusWcTextInput
              aria-label={searchLabel}
              includeClear
              placeholder={searchLabel}
              size="sm"
              type="search"
              value={query}
              onClearClick={() => setQuery('')}
              onInputChange={(event) => setQuery(readInputValue(event))}
            />
          </div>
        </div>
        <div className="project-devices-toolbar">
          <ModusWcButton
            aria-label="List view"
            aria-pressed={view === 'list' ? 'true' : 'false'}
            color="tertiary"
            customClass="project-devices-view"
            shape="square"
            size="sm"
            variant="borderless"
            onButtonClick={() => setView('list')}
          >
            <ModusWcIcon decorative name="view_list" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Map view"
            aria-pressed={view === 'map' ? 'true' : 'false'}
            color="tertiary"
            customClass="project-devices-view"
            shape="square"
            size="sm"
            variant="borderless"
            onButtonClick={() => setView('map')}
          >
            <ModusWcIcon decorative name="map" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Filter"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="filter" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Columns"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="columns" size="xs" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Upload"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="upload" size="xs" />
          </ModusWcButton>
          <ModusWcButton color="primary" size="sm" variant="filled">
            <ModusWcIcon decorative name="add" size="xs" />
            Add
          </ModusWcButton>
        </div>
      </div>
      {view === 'map' ? (
        <ProjectDevicesMap
          pins={pins}
          positions={boundary}
          selectedId={assetView ? null : selectedId}
          onSelect={assetView ? undefined : setSelectedId}
        />
      ) : (
        <div className="project-devices-list">
          <ModusWcTable
            key={
              assetView
                ? 'assets'
                : `devices-${product === 'connect' ? config.products.connect.projectDeviceIcon : 'device'}`
            }
            caption={pageLabel}
            columns={assetView ? ASSET_COLUMNS : COLUMNS}
            data={assetView ? assetRows : rows}
            hover
            selectedRowIds={selectedId ? [selectedId] : []}
            onRowClick={(event) => {
              if (assetView) {
                return;
              }

              const id = event.detail?.row?.id;
              if (typeof id === 'string') {
                setSelectedId(id);
              }
            }}
          />
        </div>
      )}
      </div>
      <ProjectDevicePanel
        device={selectedDevice}
        iconSrc={selectedIcon}
        product={product}
        projectId={projectId}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}
