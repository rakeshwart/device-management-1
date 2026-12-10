import {
  ModusWcButton,
  ModusWcIcon,
  ModusWcTypography,
  ModusWcUtilityPanel,
} from '@trimble-oss/moduswebcomponents-react';
import { useNavigate } from 'react-router-dom';

import { projectDeviceState } from '../../data/detailsNavigation';
import type { Device } from '../../data/devices';
import { remoteListIcon } from '../../data/listIcons';

const WARRANTY_REFERENCE = new Date(2026, 11, 9);

type ProjectProduct = 'connect' | 'worksmanager';

type ProjectDevicePanelProps = {
  device: Device | null;
  iconSrc: string;
  product: ProjectProduct;
  projectId: string;
  onClose: () => void;
};

function projectDevicesPath(product: ProjectProduct, projectId: string): string {
  const id = encodeURIComponent(projectId);
  if (product === 'connect') {
    return `/connect/${id}/devices`;
  }

  return `/worksmanager/projects/${id}/devices`;
}

function fieldValue(value: string): string {
  const trimmed = value.trim();
  if (!trimmed || trimmed === '-' || trimmed === '—' || trimmed === '---') {
    return '—';
  }

  return trimmed;
}

function warrantyExpired(value: string): boolean {
  const parsed = Date.parse(value);
  if (Number.isNaN(parsed)) {
    return false;
  }

  const reported = new Date(parsed);
  const day = new Date(reported.getFullYear(), reported.getMonth(), reported.getDate());
  return day.getTime() < WARRANTY_REFERENCE.getTime();
}

function SummaryValue({ children }: { children: string }) {
  return (
    <dd>
      <ModusWcTypography hierarchy="p" label={children} size="sm">
        <span>{children}</span>
      </ModusWcTypography>
    </dd>
  );
}

export function ProjectDevicePanel({
  device,
  iconSrc,
  product,
  projectId,
  onClose,
}: ProjectDevicePanelProps) {
  const navigate = useNavigate();
  const expanded = device != null;

  const openDetail = () => {
    if (!device) {
      return;
    }

    const listPath = projectDevicesPath(product, projectId);
    navigate(`${listPath}/${encodeURIComponent(device.id)}`, {
      state: projectDeviceState(listPath),
    });
  };
  const remote = device ? remoteListIcon(device.remoteAccessStatus) : null;
  const machine = device != null && (device.model === 'EC520' || device.model === 'EC520-W');
  const warranty = fieldValue(device?.warrantyDate ?? '');
  const expired = warrantyExpired(device?.warrantyDate ?? '');
  const description = fieldValue(device?.description ?? '');

  return (
    <ModusWcUtilityPanel
      aria-label="Device summary"
      backgroundOverlay={false}
      collapseOnClickOutside={false}
      customClass="project-device-summary"
      expanded={expanded}
      inert={!expanded}
      pushContent={false}
    >
      <div slot="header" className="project-device-summary-header">
        <ModusWcTypography
          customClass="project-device-summary-name"
          hierarchy="h4"
          label={device?.name ?? 'Device'}
          size="sm"
          weight="semibold"
        >
          <span>{device?.name ?? 'Device'}</span>
        </ModusWcTypography>
        <ModusWcButton
          aria-label="Close summary"
          color="tertiary"
          shape="square"
          size="xs"
          variant="borderless"
          onButtonClick={onClose}
        >
          <ModusWcIcon decorative name="close" size="xs" />
        </ModusWcButton>
      </div>
      <div slot="body" className="project-device-summary-body">
        <div className="project-device-summary-mark">
          <img alt="" height={48} src={iconSrc} width={48} />
        </div>
        <div className="project-device-summary-actions">
          <ModusWcButton
            aria-label="Show location"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="map_marker" size="sm" variant="outlined" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Remove device"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="delete" size="sm" variant="outlined" />
          </ModusWcButton>
          {remote ? (
            <ModusWcButton
              aria-label={remote.label}
              color="tertiary"
              shape="square"
              size="sm"
              variant="borderless"
            >
              <img alt="" height={24} src={remote.src} width={24} />
            </ModusWcButton>
          ) : null}
        </div>
        <dl className="project-device-summary-fields">
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Active design" size="sm" />
            </dt>
            <SummaryValue>{fieldValue(device?.activeDesign ?? '')}</SummaryValue>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Device type" size="sm" />
            </dt>
            <SummaryValue>{fieldValue(device?.model ?? '')}</SummaryValue>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Serial number" size="sm" />
            </dt>
            <SummaryValue>{fieldValue(device?.serialNumber ?? '')}</SummaryValue>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Last reported" size="sm" />
            </dt>
            <SummaryValue>{fieldValue(device?.lastReported ?? '')}</SummaryValue>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Field data" size="sm" />
            </dt>
            <dd>
              <a
                className="project-device-summary-link"
                href="#field-data"
                onClick={(event) => event.preventDefault()}
              >
                View
              </a>
            </dd>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Field software" size="sm" />
            </dt>
            <SummaryValue>{fieldValue(device?.currentFirmware ?? '')}</SummaryValue>
          </div>
          <div
            className={
              expired
                ? 'project-device-summary-row project-device-summary-row-expired'
                : 'project-device-summary-row'
            }
          >
            <dt>
              <ModusWcTypography hierarchy="p" label="Warranty date" size="sm" />
            </dt>
            <SummaryValue>{warranty}</SummaryValue>
          </div>
          <div className="project-device-summary-row">
            <dt>
              <ModusWcTypography hierarchy="p" label="Design published" size="sm" />
            </dt>
            <dd className="project-device-summary-designs">
              <ModusWcTypography
                hierarchy="p"
                label={String(device?.designsPublished ?? 0)}
                size="sm"
              >
                <span>{device?.designsPublished ?? 0}</span>
              </ModusWcTypography>
              <ModusWcButton
                aria-label="Edit published designs"
                color="tertiary"
                shape="square"
                size="sm"
                variant="borderless"
              >
                <ModusWcIcon decorative name="pencil" size="xs" />
              </ModusWcButton>
            </dd>
          </div>
          {machine ? (
            <>
              <div className="project-device-summary-row">
                <dt>
                  <ModusWcTypography hierarchy="p" label="Machine playback" size="sm" />
                </dt>
                <dd>
                  <a
                    className="project-device-summary-link"
                    href="#machine-playback"
                    onClick={(event) => event.preventDefault()}
                  >
                    View playback (Beta)
                  </a>
                </dd>
              </div>
              <div className="project-device-summary-row">
                <dt>
                  <ModusWcTypography hierarchy="p" label="Utilization report" size="sm" />
                </dt>
                <dd>
                  <a
                    className="project-device-summary-link"
                    href="#utilization-report"
                    onClick={(event) => event.preventDefault()}
                  >
                    View report (Beta)
                  </a>
                </dd>
              </div>
            </>
          ) : null}
        </dl>
        <div className="project-device-summary-notes">
          <ModusWcTypography hierarchy="p" label="Description" size="sm" />
          <div className="project-device-summary-description">
            <ModusWcTypography hierarchy="p" label={description} size="sm">
              <span>{description}</span>
            </ModusWcTypography>
          </div>
        </div>
      </div>
      <div slot="footer" className="project-device-summary-footer">
        <ModusWcButton
          aria-label={device ? `View ${device.name}` : 'View detail'}
          color="primary"
          customClass="project-device-summary-status"
          size="md"
          variant="filled"
          onButtonClick={openDetail}
        >
          <span>View detail</span>
        </ModusWcButton>
      </div>
    </ModusWcUtilityPanel>
  );
}
