export type ConnectFileKind = 'folder' | 'file' | 'object';

/** Business object stored in Explorer. Add a value here for each new object type. */
export type ConnectObjectType = 'design';

const OBJECT_TYPE_LABEL: Record<ConnectObjectType, string> = {
  design: 'Designs',
};

export type ConnectFile = {
  id: string;
  name: string;
  kind: ConnectFileKind;
  /** Set when `kind` is `object`. */
  objectType?: ConnectObjectType;
  /** System folder that is the default place for this object type. */
  defaultFor?: ConnectObjectType;
  modifiedBy: string;
  modifiedOn: string;
  size: string;
  tags: string;
  /** When omitted, the details panel uses `modifiedOn`. */
  createdOn?: string;
  /** When omitted, the details panel shows version 1. */
  version?: number;
  /** Shown in the details panel when the file could not be prepared for viewing. */
  assimilationError?: string;
  children?: readonly ConnectFile[];
};

/** Sample Connect project files. The same list is shown for every project. */
export const CONNECT_SAMPLE_FILES: readonly ConnectFile[] = [
  {
    id: '3d',
    name: '3D',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Feb 24, 2026 10:09 PM',
    size: '9.97 KB',
    tags: '',
  },
  {
    id: 'archived',
    name: 'Archived',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Mar 26, 2024 03:04 AM',
    size: '0 B',
    tags: '',
  },
  {
    id: 'designs',
    name: 'Designs',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Apr 28, 2025 03:48 AM',
    size: '5.15 MB',
    tags: '',
    createdOn: 'Apr 28, 2025 03:44 AM',
    version: 1,
    defaultFor: 'design',
    children: [
      {
        id: 'road-model',
        name: 'Road Model',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Vasundhara Sridharan',
        modifiedOn: 'Apr 28, 2025 03:48 AM',
        size: '5.15 MB',
        tags: '',
      },
      {
        id: 'retenion-pond',
        name: 'Retenion Pond',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Vasundhara Sridharan',
        modifiedOn: 'Aug 28, 2026 10:52 AM',
        size: '',
        tags: '',
      },
      {
        id: 'kettlewell-drive-tbcsync',
        name: 'Kettlewell Drive_TBCsync',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Rakeshwar T',
        modifiedOn: 'May 11, 2026 03:14 PM',
        size: '',
        tags: '',
      },
      {
        id: 'lift-layer-escarpement-2',
        name: 'Lift Layer Escarpement 2',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Vasundhara Sridharan',
        modifiedOn: 'Oct 29, 2025 07:32 AM',
        size: '',
        tags: '',
      },
      {
        id: 'test-design-weka-dozer',
        name: 'Test Design for Weka Dozer',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Vasundhara Sridharan',
        modifiedOn: 'Jan 31, 2025 08:18 AM',
        size: '',
        tags: '',
      },
      {
        id: 'kettlewell-eastend-v01',
        name: 'Kettlewell Eastend_V01 Road TS_V04 Swale',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Rakeshwar T',
        modifiedOn: 'Jan 31, 2025 08:18 AM',
        size: '',
        tags: '',
      },
      {
        id: 'kettlewell-drive-all',
        name: 'Kettlewell Drive (All) 190321',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Vasundhara Sridharan',
        modifiedOn: 'Jan 31, 2025 08:18 AM',
        size: '',
        tags: '',
      },
      {
        id: 'kettlewell-eastend-design',
        name: 'Kettlewell Eastend Design 22.10.19',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Rakeshwar T',
        modifiedOn: 'Jan 31, 2025 08:18 AM',
        size: '',
        tags: '',
      },
    ],
  },
  {
    id: 'sample',
    name: 'Sample',
    kind: 'folder',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Apr 28, 2025 03:44 AM',
    size: '97.74 MB',
    tags: '',
    children: [
      {
        id: 'survey-surface',
        name: 'SurveySurface',
        kind: 'object',
        objectType: 'design',
        modifiedBy: 'Rakeshwar T',
        modifiedOn: 'Aug 1, 2025 02:57 AM',
        size: '',
        tags: '',
      },
    ],
  },
  {
    id: 'road-model-ttm',
    name: 'RoadModel.ttm',
    kind: 'file',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Feb 01, 2026 11:05 PM',
    size: '1.03 MB',
    tags: '',
  },
  {
    id: 'road-model-xml',
    name: 'RoadModel.xml',
    kind: 'file',
    modifiedBy: 'Vasundhara Sridharan',
    modifiedOn: 'Jan 29, 2026 01:36 AM',
    size: '1.03 MB',
    tags: '',
    createdOn: 'Jan 29, 2026 12:12 AM',
    version: 2,
    assimilationError: 'Error processing data for Viewer. Please contact support.',
  },
];

function findConnectFile(files: readonly ConnectFile[], id: string): ConnectFile | undefined {
  for (const file of files) {
    if (file.id === id) {
      return file;
    }
    if (!file.children) {
      continue;
    }
    const nested = findConnectFile(file.children, id);
    if (nested) {
      return nested;
    }
  }
  return undefined;
}

/** Visible explorer type. A folder does not decide the type of its children. */
export function connectItemTypeLabel(item: Pick<ConnectFile, 'kind' | 'objectType'>): string {
  if (item.kind === 'object' && item.objectType) {
    return OBJECT_TYPE_LABEL[item.objectType];
  }
  return item.kind === 'folder' ? 'Folder' : 'File';
}

export function isDesignObject(item: Pick<ConnectFile, 'kind' | 'objectType'>): boolean {
  return item.kind === 'object' && item.objectType === 'design';
}

export type ConnectLocatedFile = {
  file: ConnectFile;
  /** Folder that contains the file. Absent when the file sits at the explorer root. */
  folder?: ConnectFile;
  /** Folders from the explorer root down to the folder that contains the file. */
  folders: readonly ConnectFile[];
};

/** Every design in the project, including designs stored outside the Designs folder. */
export function connectDesignObjects(
  files: readonly ConnectFile[] = CONNECT_SAMPLE_FILES,
): ConnectLocatedFile[] {
  const found: ConnectLocatedFile[] = [];
  const walk = (items: readonly ConnectFile[], ancestors: readonly ConnectFile[]) => {
    for (const item of items) {
      if (isDesignObject(item)) {
        found.push({
          file: item,
          folder: ancestors[ancestors.length - 1],
          folders: ancestors,
        });
      }
      if (item.children?.length) {
        walk(item.children, item.kind === 'folder' ? [...ancestors, item] : ancestors);
      }
    }
  };
  walk(files, []);
  return found;
}

/** A folder the explorer can open, including an empty folder. */
export function connectFolder(id: string): ConnectFile | undefined {
  const folder = findConnectFile(CONNECT_SAMPLE_FILES, id);
  if (!folder || folder.kind !== 'folder') {
    return undefined;
  }
  return folder;
}
