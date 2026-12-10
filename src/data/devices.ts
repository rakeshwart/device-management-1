import deviceRecords from './devices.json' with { type: 'json' };

export const ALL_DEVICES_GROUP_ID = 'all';

export type DeviceGroup = {
  id: string;
  label: string;
  deviceIds: string[];
};

export type GroupNameError = 'empty' | 'duplicate';

/** Same ids as project locations in projects.json. */
export const SERVER_LOCATIONS = [
  { id: 'northAmerica', label: 'North America' },
  { id: 'europe', label: 'Europe' },
  { id: 'asia', label: 'Asia Pacific' },
] as const;

export type ServerLocationId = (typeof SERVER_LOCATIONS)[number]['id'];

const SERVER_LOCATION_IDS = new Set<string>(SERVER_LOCATIONS.map((location) => location.id));

export function serverLocationLabel(id: string): string {
  return SERVER_LOCATIONS.find((location) => location.id === id)?.label ?? id;
}

export type DeviceProjectAssignment = {
  projectId: string;
  active: boolean;
};

export type DeviceConnectivity = 'on' | 'off';

export type RemoteAccessStatus =
  | 'available'
  | 'needsRegistration'
  | 'needsUpgrade'
  | 'offline'
  | 'notApplicable';

/** Positioning and GNSS reported by an EC520 or EC520-W. */
export type MachineDetails = {
  designType: string;
  height: string;
  heading: string;
  coordinateSystem: string;
  correctionSource: string;
  gnssPrecision: string;
  radioIntegrity: string;
};

export type Device = {
  id: string;
  name: string;
  model: string;
  description: string;
  activeDesign: string;
  category: DeviceCategory;
  serialNumber: string;
  currentFirmware: string;
  availableFirmware: string;
  lastUpdated: string;
  lastReported: string;
  warrantyDate: string;
  designsPublished: number;
  remoteAccessStatus: RemoteAccessStatus;
  approximateLocation: string;
  latitude: string;
  longitude: string;
  updateFrequency: string;
  battery: string;
  signal: string;
  serverLocationId: ServerLocationId;
  connectivity: DeviceConnectivity;
  projects: DeviceProjectAssignment[];
  machine: MachineDetails | null;
};

const CATEGORIES = [
  { id: 'data-collectors', label: 'Data collectors' },
  { id: 'groundworks', label: 'Groundworks' },
  { id: 'machine-control', label: 'Machine control' },
  { id: 'gnss-receivers', label: 'GNSS receivers and smart antennas' },
  { id: 'additional-gnss', label: 'Additional GNSS and surveying equipment' },
] as const;

export type DeviceCategory = (typeof CATEGORIES)[number]['label'];

const CATEGORY_LABELS = new Set<string>(CATEGORIES.map((category) => category.label));

const REMOTE_ACCESS_STATUSES = new Set<RemoteAccessStatus>([
  'available',
  'needsRegistration',
  'needsUpgrade',
  'offline',
  'notApplicable',
]);

function isRemoteAccessStatus(value: string): value is RemoteAccessStatus {
  return REMOTE_ACCESS_STATUSES.has(value as RemoteAccessStatus);
}

function isServerLocationId(value: string): value is ServerLocationId {
  return SERVER_LOCATION_IDS.has(value);
}

function isCategory(value: string): value is DeviceCategory {
  return CATEGORY_LABELS.has(value);
}

function isConnectivity(value: string): value is DeviceConnectivity {
  return value === 'on' || value === 'off';
}

type LoadedDevice = {
  device: Device;
  category: DeviceCategory;
};

/** Models kept in the JSON for later reuse. They do not appear in the prototype. */
const HIDDEN_PROTOTYPE_MODELS = new Set<string>([
  'EM',
  'Mobile',
  'TSC3',
  'CB430',
  'CB450',
  'CD700',
  'BX992-X',
  'MPS865',
  'R750-2',
  'R780',
  'R780-2',
  'SPS-Series',
  'RTS-Series',
  'CR30',
  'R58',
  'R12i',
  'R980',
  'MC10',
  'ST30',
  'S-Series',
  'Alloy',
  'SNM941',
]);

function readActiveDesign(record: object): string {
  if (!('activeDesign' in record) || typeof record.activeDesign !== 'string') {
    return '—';
  }

  const trimmed = record.activeDesign.trim();
  return trimmed || '—';
}

const MACHINE_MODELS = new Set(['EC520', 'EC520-W']);

const MACHINE_FIELDS = [
  'designType',
  'height',
  'heading',
  'coordinateSystem',
  'correctionSource',
  'gnssPrecision',
  'radioIntegrity',
] as const;

function readMachineField(record: object, key: (typeof MACHINE_FIELDS)[number]): string | null {
  if (!(key in record)) {
    return null;
  }

  const value = (record as Record<string, unknown>)[key];
  if (typeof value !== 'string') {
    return null;
  }

  const trimmed = value.trim();
  return trimmed || null;
}

function readMachine(record: object, deviceId: string, model: string): MachineDetails | null {
  const fields = MACHINE_FIELDS.map((key) => readMachineField(record, key));
  const present = fields.some((value) => value != null);

  if (!MACHINE_MODELS.has(model)) {
    if (present) {
      throw new Error(`${deviceId} is not a machine control display`);
    }

    return null;
  }

  if (fields.some((value) => value == null)) {
    throw new Error(`${deviceId} is missing machine details`);
  }

  return {
    designType: fields[0] ?? '',
    height: fields[1] ?? '',
    heading: fields[2] ?? '',
    coordinateSystem: fields[3] ?? '',
    correctionSource: fields[4] ?? '',
    gnssPrecision: fields[5] ?? '',
    radioIntegrity: fields[6] ?? '',
  };
}

function readDesignsPublished(record: object): number {
  if (!('designsPublished' in record) || typeof record.designsPublished !== 'number') {
    return 0;
  }

  return record.designsPublished;
}

function loadDevices(): LoadedDevice[] {
  const seenIds = new Set<string>();

  return deviceRecords.map((record) => {
    if (!isServerLocationId(record.serverLocation)) {
      throw new Error(`Unknown server location for ${record.deviceId}: ${record.serverLocation}`);
    }
    if (!isCategory(record.category)) {
      throw new Error(`Unknown category for ${record.deviceId}: ${record.category}`);
    }
    if (!isConnectivity(record.connectivity)) {
      throw new Error(`Unknown connectivity for ${record.deviceId}: ${record.connectivity}`);
    }
    if (!isRemoteAccessStatus(record.remoteAccessStatus)) {
      throw new Error(`Unknown remote access status for ${record.deviceId}: ${record.remoteAccessStatus}`);
    }
    if (record.remoteAccessSupported !== 'yes' && record.remoteAccessSupported !== 'no') {
      throw new Error(`Unknown remote access support for ${record.deviceId}`);
    }
    if (seenIds.has(record.deviceId)) {
      throw new Error(`Duplicate device id: ${record.deviceId}`);
    }
    if (record.remoteAccessSupported === 'no' && record.remoteAccessStatus !== 'notApplicable') {
      throw new Error(`${record.deviceId} does not support remote access`);
    }
    if (record.remoteAccessSupported === 'yes' && record.remoteAccessStatus === 'notApplicable') {
      throw new Error(`${record.deviceId} supports remote access`);
    }
    if (record.remoteAccessStatus === 'offline' && record.connectivity !== 'off') {
      throw new Error(`${record.deviceId} is offline but still connected`);
    }
    if (
      record.remoteAccessStatus === 'needsUpgrade' &&
      record.availableFirmware === record.fieldSoftware
    ) {
      throw new Error(`${record.deviceId} needs an upgrade but firmware matches`);
    }

    seenIds.add(record.deviceId);

    return {
      category: record.category,
      device: {
        id: record.deviceId,
        name: record.deviceName,
        model: record.deviceModel,
        description: record.description,
        activeDesign: readActiveDesign(record),
        category: record.category,
        serialNumber: record.serialNumber,
        currentFirmware: record.fieldSoftware,
        availableFirmware: record.availableFirmware,
        lastUpdated: record.lastReported,
        lastReported: record.lastReported,
        warrantyDate: record.warrantyDate,
        designsPublished: readDesignsPublished(record),
        remoteAccessStatus: record.remoteAccessStatus,
        approximateLocation: record.lastKnownLocation.label,
        latitude: String(record.lastKnownLocation.latitude),
        longitude: String(record.lastKnownLocation.longitude),
        updateFrequency: record.updateFrequency,
        battery: record.battery,
        signal: record.signal,
        serverLocationId: record.serverLocation,
        connectivity: record.connectivity,
        projects: record.projects.map((assignment) => ({
          projectId: assignment.projectId,
          active: assignment.active,
        })),
        machine: readMachine(record, record.deviceId, record.deviceModel),
      },
    };
  });
}

const LOADED_DEVICES = loadDevices();

/** Every device in the JSON, including models hidden from the prototype. */
export const CATALOG_DEVICES: Device[] = LOADED_DEVICES.map((item) => item.device);

/** Devices the prototype lists, maps, and assigns to projects. */
export const DEVICES: Device[] = CATALOG_DEVICES.filter(
  (device) => !HIDDEN_PROTOTYPE_MODELS.has(device.model),
);

export function devicesForProject(projectId: string): Device[] {
  return DEVICES.filter((device) =>
    device.projects.some((assignment) => assignment.projectId === projectId),
  );
}

export const INITIAL_GROUPS: DeviceGroup[] = CATEGORIES.map((category) => ({
  id: category.id,
  label: category.label,
  deviceIds: DEVICES.filter((device) => device.category === category.label).map((device) => device.id),
}));

export function deviceCountLabel(count: number): string {
  return `${count} ${count === 1 ? 'Device' : 'Devices'}`;
}

export function memberCount(groups: DeviceGroup[], groupId: string): number {
  if (groupId === ALL_DEVICES_GROUP_ID) {
    return DEVICES.length;
  }

  return groups.find((group) => group.id === groupId)?.deviceIds.length ?? 0;
}

export function devicesForView(groups: DeviceGroup[], groupId: string, query: string): Device[] {
  const needle = query.trim().toLowerCase();
  const members =
    groupId === ALL_DEVICES_GROUP_ID
      ? null
      : new Set(groups.find((group) => group.id === groupId)?.deviceIds ?? []);

  return DEVICES.filter((device) => {
    if (members && !members.has(device.id)) {
      return false;
    }

    if (!needle) {
      return true;
    }

    return (
      device.name.toLowerCase().includes(needle) ||
      device.model.toLowerCase().includes(needle) ||
      device.serialNumber.toLowerCase().includes(needle)
    );
  });
}

export function devicesOutsideGroup(groups: DeviceGroup[], groupId: string): Device[] {
  const members = new Set(groups.find((group) => group.id === groupId)?.deviceIds ?? []);
  return DEVICES.filter((device) => !members.has(device.id));
}

export function groupNameError(groups: DeviceGroup[], name: string): GroupNameError | null {
  const trimmed = name.trim();
  if (!trimmed) {
    return 'empty';
  }

  const needle = trimmed.toLowerCase();
  const duplicate =
    needle === 'all devices' ||
    groups.some((group) => group.label.trim().toLowerCase() === needle);
  if (duplicate) {
    return 'duplicate';
  }

  return null;
}

export function createGroup(name: string, deviceIds: string[]): DeviceGroup {
  const known = new Set(DEVICES.map((device) => device.id));
  return {
    id: `group-${crypto.randomUUID()}`,
    label: name.trim(),
    deviceIds: [...new Set(deviceIds.filter((id) => known.has(id)))],
  };
}

export function addDevicesToGroup(
  groups: DeviceGroup[],
  groupId: string,
  deviceIds: string[],
): DeviceGroup[] {
  const known = new Set(DEVICES.map((device) => device.id));
  return groups.map((group) => {
    if (group.id !== groupId) {
      return group;
    }

    const next = new Set(group.deviceIds);
    for (const id of deviceIds) {
      if (known.has(id)) {
        next.add(id);
      }
    }

    return { ...group, deviceIds: [...next] };
  });
}

export function removeDevicesFromGroup(
  groups: DeviceGroup[],
  groupId: string,
  deviceIds: string[],
): DeviceGroup[] {
  const drop = new Set(deviceIds);
  return groups.map((group) => {
    if (group.id !== groupId) {
      return group;
    }

    return { ...group, deviceIds: group.deviceIds.filter((id) => !drop.has(id)) };
  });
}
