import {
  ModusWcBadge,
  ModusWcButton,
  ModusWcIcon,
  ModusWcTextInput,
  ModusWcTypography,
  ModusWcUtilityPanel,
} from '@trimble-oss/moduswebcomponents-react';
import { useEffect, useState } from 'react';

import designsIcon from '../../../assets/custom-icons/designs.svg';
import { isDesignObject, type ConnectFile } from '../../../data/connectFiles';

type ConnectFilePanelProps = {
  file: ConnectFile | null;
  onClose: () => void;
};

function readInputValue(event: CustomEvent<InputEvent>): string {
  const target = event.detail?.target;
  if (target instanceof HTMLInputElement) {
    return target.value;
  }
  return '';
}

function IconAction({ label, name }: { label: string; name: string }) {
  return (
    <ModusWcButton
      aria-label={label}
      color="tertiary"
      shape="square"
      size="sm"
      variant="borderless"
    >
      <ModusWcIcon decorative name={name} size="sm" />
    </ModusWcButton>
  );
}

function DetailLabel({ label }: { label: string }) {
  return (
    <dt>
      <ModusWcTypography customClass="app-muted" hierarchy="p" label={label} size="sm">
        <span>{label}</span>
      </ModusWcTypography>
    </dt>
  );
}

function DetailValue({ value }: { value: string }) {
  return (
    <dd>
      <ModusWcTypography hierarchy="p" label={value} size="sm">
        <span>{value}</span>
      </ModusWcTypography>
    </dd>
  );
}

function FileSketch() {
  return (
    <svg aria-hidden="true" className="connect-file-sketch" viewBox="0 0 160 72">
      <path
        d="M86 10c10 16 4 24-6 30-12 7-6 18 8 22"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

export function ConnectFilePanel({ file, onClose }: ConnectFilePanelProps) {
  const expanded = file != null;
  const [comment, setComment] = useState('');
  const fileId = file?.id ?? '';

  useEffect(() => {
    setComment('');
  }, [fileId]);

  const version = String(file?.version ?? 1);
  const created = file ? `${file.createdOn ?? file.modifiedOn} By ${file.modifiedBy}` : '';
  const modified = file ? `${file.modifiedOn} By ${file.modifiedBy}` : '';
  const showSketch = file?.id === 'road-model-xml';
  const designObject = file != null && isDesignObject(file);

  return (
    <ModusWcUtilityPanel
      aria-label="File details"
      backgroundOverlay={false}
      collapseOnClickOutside={false}
      customClass="connect-file-panel"
      expanded={expanded}
      inert={!expanded}
      pushContent={false}
      onPanelClosed={onClose}
    >
      <div slot="header" className="connect-file-panel-header">
        <ModusWcTypography
          customClass="connect-file-panel-title"
          hierarchy="h2"
          label={file?.name ?? 'Details'}
          size="xl"
          weight="semibold"
        >
          <span>{file?.name ?? 'Details'}</span>
        </ModusWcTypography>
        <div className="connect-file-panel-header-actions">
          <ModusWcButton
            aria-label={file ? `Edit ${file.name}` : 'Edit'}
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
          >
            <ModusWcIcon decorative name="pencil" size="sm" />
          </ModusWcButton>
          <ModusWcButton
            aria-label="Close details"
            color="tertiary"
            shape="square"
            size="sm"
            variant="borderless"
            onButtonClick={onClose}
          >
            <ModusWcIcon decorative name="close" size="sm" />
          </ModusWcButton>
        </div>
      </div>
      <div slot="body" className="connect-file-panel-body">
        <div hidden={file == null}>
          <div className="connect-file-panel-preview" hidden={file?.kind !== 'folder'}>
            <ModusWcIcon decorative name="folder_closed" size="lg" />
          </div>
          <div className="connect-file-panel-preview" hidden={file?.kind !== 'file' || showSketch}>
            <ModusWcIcon decorative name="file" size="lg" />
          </div>
          <div className="connect-file-panel-preview" hidden={!designObject}>
            <img alt="" className="connect-design-icon connect-design-icon-lg" src={designsIcon} />
          </div>
          <div className="connect-file-panel-sketch-wrap" hidden={!showSketch}>
            <FileSketch />
          </div>
          <div className="connect-file-panel-actions" hidden={file?.kind !== 'folder'}>
            <IconAction label="Share" name="share" />
            <IconAction label="Download" name="download" />
            <IconAction label="Move" name="folder_closed" />
            <IconAction label="Delete" name="delete" />
            <IconAction label="More" name="more_vertical" />
          </div>
          <div className="connect-file-panel-actions" hidden={file?.kind !== 'file' && !designObject}>
            <ModusWcButton color="neutral" size="sm" variant="filled">
              View
            </ModusWcButton>
            <IconAction label="Share" name="share" />
            <IconAction label="Add people" name="person_add" />
            <IconAction label="More" name="more_vertical" />
          </div>
          <section className="connect-file-section" hidden={!file?.assimilationError}>
            <ModusWcTypography
              hierarchy="h3"
              label="Assimilation progress"
              size="sm"
              weight="semibold"
            >
              <span>Assimilation progress</span>
            </ModusWcTypography>
            <ModusWcTypography
              customClass="connect-file-panel-error"
              hierarchy="p"
              label={file?.assimilationError ?? ''}
              size="sm"
            >
              <span>
                Error processing data for Viewer. Please contact{' '}
                <a
                  className="connect-file-panel-link"
                  href="#support"
                  onClick={(event) => event.preventDefault()}
                >
                  support
                </a>
                .
              </span>
            </ModusWcTypography>
          </section>
          <section className="connect-file-section">
            <ModusWcTypography hierarchy="h3" label="Details" size="sm" weight="semibold">
              <span>Details</span>
            </ModusWcTypography>
            <dl className="connect-file-details">
              <div className="connect-file-detail" hidden={file?.kind !== 'file'}>
                <DetailLabel label="Malware scan" />
                <dd>
                  <ModusWcBadge color="success" size="sm" variant="filled">
                    <span>Clean</span>
                  </ModusWcBadge>
                </dd>
              </div>
              <div className="connect-file-detail">
                <DetailLabel label="Version" />
                <dd className="connect-file-version">
                  <ModusWcTypography hierarchy="p" label={version} size="sm">
                    <span>{version}</span>
                  </ModusWcTypography>
                  <a
                    className="connect-file-panel-link"
                    href="#history"
                    onClick={(event) => event.preventDefault()}
                  >
                    See history
                  </a>
                </dd>
              </div>
              <div className="connect-file-detail">
                <DetailLabel label="Size" />
                <DetailValue value={file?.size ?? ''} />
              </div>
              <div className="connect-file-detail">
                <DetailLabel label="Created" />
                <DetailValue value={created} />
              </div>
              <div className="connect-file-detail">
                <DetailLabel label="Modified" />
                <DetailValue value={modified} />
              </div>
            </dl>
          </section>
          <section className="connect-file-section" hidden={file?.kind !== 'folder'}>
            <div className="connect-file-section-title">
              <ModusWcTypography hierarchy="h3" label="Permissions" size="sm" weight="semibold">
                <span>Permissions</span>
              </ModusWcTypography>
              <ModusWcButton
                aria-label="Edit permissions"
                color="tertiary"
                shape="square"
                size="sm"
                variant="borderless"
              >
                <ModusWcIcon decorative name="pencil" size="sm" />
              </ModusWcButton>
            </div>
            <ModusWcTypography hierarchy="p" label="All project members (Inherited)" size="sm">
              <span>All project members (Inherited)</span>
            </ModusWcTypography>
            <ModusWcTypography
              customClass="app-muted"
              hierarchy="p"
              label="Full access"
              size="sm"
            >
              <span>Full access</span>
            </ModusWcTypography>
          </section>
          <section className="connect-file-section">
            <ModusWcTypography hierarchy="h3" label="Comments" size="sm" weight="semibold">
              <span>Comments</span>
            </ModusWcTypography>
            <div className="connect-file-comments-empty">
              <ModusWcButton
                aria-label="Add comment"
                color="tertiary"
                shape="circle"
                size="sm"
                variant="outlined"
              >
                <ModusWcIcon decorative name="add" size="sm" />
              </ModusWcButton>
              <ModusWcTypography
                customClass="app-muted"
                hierarchy="p"
                label="No comments available"
                size="sm"
              >
                <span>No comments available</span>
              </ModusWcTypography>
            </div>
          </section>
        </div>
      </div>
      <div slot="footer" className="connect-file-panel-footer">
        <ModusWcIcon decorative name="comment" size="sm" />
        <ModusWcTextInput
          aria-label="Add a comment"
          placeholder="Add a comment..."
          size="sm"
          value={comment}
          onInputChange={(event) => setComment(readInputValue(event))}
        />
      </div>
    </ModusWcUtilityPanel>
  );
}
