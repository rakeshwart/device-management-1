import { ModusWcCard, ModusWcIcon, ModusWcTypography } from '@trimble-oss/moduswebcomponents-react';
import type { ReactNode } from 'react';

import { displayValue, type Asset } from '../../../data/assets';
import type { Device, RemoteAccessStatus } from '../../../data/devices';
import { assetListIcon, deviceListIcon } from '../../../data/listIcons';
import { isDeviceActiveInProject, type Project } from '../../../data/projects';

const REMOTE_ACCESS_LABEL: Record<RemoteAccessStatus, string> = {
  available: 'Available',
  needsRegistration: 'Needs registration',
  needsUpgrade: 'Needs upgrade',
  offline: 'Offline',
  notApplicable: 'Unavailable',
};

type MachineDetailsProps = {
  asset: Asset | undefined;
  device: Device;
  projects: Project[];
  status?: ReactNode;
};

function MachineField({ label, value }: { label: string; value: string }) {
  return (
    <div className="machine-field">
      <ModusWcTypography customClass="machine-label" hierarchy="p" label={label} size="xs" />
      <ModusWcTypography customClass="machine-value" hierarchy="p" label={value} size="sm" />
    </div>
  );
}

function MachineCard({
  icon,
  title,
  children,
}: {
  icon?: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <ModusWcCard customClass="machine-card">
      <div slot="title" className="machine-card-heading">
        {icon ? <ModusWcIcon decorative name={icon} size="sm" /> : null}
        <ModusWcTypography
          customClass="machine-card-title"
          hierarchy="h2"
          label={title}
          size="md"
          weight="semibold"
        />
      </div>
      {children}
    </ModusWcCard>
  );
}

export function MachineDetails({ asset, device, projects, status }: MachineDetailsProps) {
  const machine = device.machine;
  if (!machine) {
    return null;
  }

  const iconSrc = asset ? assetListIcon(asset.type) : deviceListIcon(device.model);
  const activeNames = projects
    .filter((project) => isDeviceActiveInProject(project, device.id))
    .map((project) => project.name);

  return (
    <div className="machine-details">
      <MachineCard title="Device Overview">
        <div className="machine-overview">
          <div className="machine-mark">
            <img alt="" height={40} src={iconSrc} width={40} />
          </div>
          <div className="machine-fields">
            <MachineField label="Device Name" value={displayValue(device.name)} />
            <MachineField label="Device ID" value={displayValue(device.id)} />
            <MachineField
              label="Device Identity"
              value={displayValue(`${device.model} - ${device.serialNumber}`)}
            />
            <MachineField label="Asset Type" value={displayValue(asset?.type)} />
            <MachineField label="Asset Make" value={displayValue(asset?.make)} />
            <MachineField label="Asset Model" value={displayValue(asset?.model)} />
            <MachineField label="Last Reported" value={displayValue(device.lastReported)} />
            <MachineField
              label="Remote Access"
              value={REMOTE_ACCESS_LABEL[device.remoteAccessStatus]}
            />
          </div>
        </div>
      </MachineCard>
      <div className="machine-columns">
        <MachineCard icon="folder-closed" title="Project & Design Details">
          <div className="machine-section">
            <div className="machine-fields-2">
              <MachineField label="Project Name" value={displayValue(activeNames.join(', '))} />
              <MachineField label="Active Design Name" value={displayValue(device.activeDesign)} />
              <MachineField label="Design ID" value={displayValue(device.activeDesign)} />
              <MachineField label="Design Type" value={displayValue(machine.designType)} />
            </div>
            <div className="machine-divider" />
            <MachineField label="Attachments" value={displayValue(asset?.attachmentName)} />
          </div>
        </MachineCard>
        <MachineCard icon="map-marker" title="Location & Positioning">
          <div className="machine-fields-2">
            <MachineField label="Latitude" value={displayValue(device.latitude)} />
            <MachineField label="Longitude" value={displayValue(device.longitude)} />
            <MachineField label="Height (H)" value={displayValue(machine.height)} />
            <MachineField label="Heading (c)" value={displayValue(machine.heading)} />
            <MachineField label="Last GPS update" value={displayValue(device.lastReported)} />
            <MachineField
              label="Coordinate System"
              value={displayValue(machine.coordinateSystem)}
            />
          </div>
        </MachineCard>
        <MachineCard icon="location-point" title="GNSS">
          <div className="machine-fields-3">
            <MachineField
              label="Correction Source"
              value={displayValue(machine.correctionSource)}
            />
            <MachineField label="GNSS Precision" value={displayValue(machine.gnssPrecision)} />
            <MachineField label="Radio Integrity" value={displayValue(machine.radioIntegrity)} />
          </div>
        </MachineCard>
        {status}
      </div>
    </div>
  );
}
