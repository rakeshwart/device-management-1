import baseStationIcon from '../assets/custom-icons/basestation-blue.svg';
import cb460Icon from '../assets/custom-icons/cb460-blue 1.svg';
import compactorIcon from '../assets/custom-icons/compactor-blue 1.svg';
import deviceIcon from '../assets/custom-icons/device.svg';
import dozerIcon from '../assets/custom-icons/dozer-blue.svg';
import earthworksIcon from '../assets/custom-icons/ec520-blue.svg';
import excavatorIcon from '../assets/custom-icons/excavator_blue.svg';
import remoteActiveIcon from '../assets/custom-icons/remote_active.svg';
import remoteInactiveIcon from '../assets/custom-icons/remote_inactive.svg';
import remoteWarningIcon from '../assets/custom-icons/remote_warning.svg';
import tabletIcon from '../assets/custom-icons/tablet_blue.svg';
import controllerIcon from '../assets/custom-icons/tsc3-blue.svg';
import versoIcon from '../assets/custom-icons/verso.svg';
import type { RemoteAccessStatus } from './devices';

const DEVICE_LIST_ICONS: Record<string, string> = {
  CB460: cb460Icon,
  EC520: earthworksIcon,
  'EC520-W': earthworksIcon,
  R750: baseStationIcon,
  SNM941: deviceIcon,
  Tablet: tabletIcon,
  TSC7: controllerIcon,
  VERSO: versoIcon,
};

/** Icon for a device in a list. Map pins do not use this. */
export function deviceListIcon(model: string): string {
  return DEVICE_LIST_ICONS[model] ?? deviceIcon;
}

/** Icon for an asset in a list. Map pins do not use this. */
export function assetListIcon(type: string): string {
  const key = type.trim().toLowerCase();
  if (key.includes('excavator')) {
    return excavatorIcon;
  }
  if (key.includes('compactor')) {
    return compactorIcon;
  }
  if (key.includes('dozer')) {
    return dozerIcon;
  }
  if (key.includes('tablet')) {
    return tabletIcon;
  }
  if (key.includes('gnss') || key.includes('receiver')) {
    return baseStationIcon;
  }

  return deviceIcon;
}

const REMOTE_LABEL: Record<Exclude<RemoteAccessStatus, 'notApplicable'>, string> = {
  available: 'Remote access available',
  needsRegistration: 'Remote access needs registration',
  needsUpgrade: 'Remote access needs an upgrade',
  offline: 'Remote access offline',
};

/** Remote icon for a device list. Not applicable has no icon. */
export function remoteListIcon(
  status: RemoteAccessStatus,
): { label: string; src: string } | null {
  if (status === 'notApplicable') {
    return null;
  }

  const src =
    status === 'available'
      ? remoteActiveIcon
      : status === 'offline'
        ? remoteInactiveIcon
        : remoteWarningIcon;

  return { label: REMOTE_LABEL[status], src };
}
