import {
  ModusWcButton,
  ModusWcIcon,
} from '@trimble-oss/moduswebcomponents-react';
import {
  divIcon,
  latLngBounds,
  layerGroup,
  map as createMap,
  marker,
  polygon,
  tileLayer,
  type Map as LeafletMap,
} from 'leaflet';
import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';

const SATELLITE_TILES =
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';

const PIN_SIZE = 40;

export type ProjectDeviceMapPin = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  markerUrl: string;
};

type ProjectDevicesMapProps = {
  pins: ProjectDeviceMapPin[];
  positions: [number, number][];
  selectedId: string | null;
  onSelect?: (id: string) => void;
};

function infoColor(): string {
  const probe = document.createElement('span');
  probe.style.color = 'var(--modus-wc-color-highlight-blue)';
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value || '#0e9aab';
}

function pinIcon(url: string, selected: boolean) {
  const className = selected ? 'map-pin map-pin-selected' : 'map-pin';
  return divIcon({
    className,
    html: `<img class="map-pin-image" alt="" src="${url}" width="${PIN_SIZE}" height="${PIN_SIZE}" />`,
    iconSize: [PIN_SIZE, PIN_SIZE],
    iconAnchor: [PIN_SIZE / 2, PIN_SIZE],
  });
}

export function ProjectDevicesMap({
  pins,
  positions,
  selectedId,
  onSelect,
}: ProjectDevicesMapProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const onSelectRef = useRef(onSelect);
  const [ready, setReady] = useState(false);

  onSelectRef.current = onSelect;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    const map = createMap(host, {
      attributionControl: false,
      zoomControl: false,
    });
    tileLayer(SATELLITE_TILES, { maxZoom: 19 }).addTo(map);
    mapRef.current = map;
    setReady(true);
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(host);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map || positions.length < 3) {
      return;
    }

    const color = infoColor();
    const shape = polygon(positions, {
      color,
      fillColor: color,
      fillOpacity: 0.62,
      weight: 1,
    }).addTo(map);

    return () => {
      shape.remove();
    };
  }, [positions, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) {
      return;
    }

    const points: [number, number][] = [
      ...positions,
      ...pins.map((pin) => [pin.latitude, pin.longitude] as [number, number]),
    ];
    if (points.length === 0) {
      return;
    }

    const fit = () => {
      map.invalidateSize();
      if (points.length === 1) {
        map.setView(points[0], 16);
        return;
      }

      map.fitBounds(latLngBounds(points), { padding: [48, 48] });
    };
    fit();
    const frame = window.requestAnimationFrame(fit);

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [pins, positions, ready]);

  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) {
      return;
    }

    const group = layerGroup().addTo(map);
    for (const pin of pins) {
      const selected = pin.id === selectedId;
      const placed = marker([pin.latitude, pin.longitude], {
        icon: pinIcon(pin.markerUrl, selected),
        keyboard: true,
        title: pin.name,
        zIndexOffset: selected ? 1000 : 0,
      });
      placed.on('click', () => {
        onSelectRef.current?.(pin.id);
      });
      placed.addTo(group);
    }

    return () => {
      group.remove();
    };
  }, [pins, ready, selectedId]);

  return (
    <div className="project-devices-map">
      <div ref={hostRef} aria-label="Project map" className="project-devices-map-canvas" />
      <div className="project-devices-map-zoom">
        <ModusWcButton
          aria-label="Zoom in"
          color="tertiary"
          shape="square"
          size="sm"
          variant="outlined"
          onButtonClick={() => mapRef.current?.zoomIn()}
        >
          <ModusWcIcon decorative name="add" size="sm" />
        </ModusWcButton>
        <ModusWcButton
          aria-label="Zoom out"
          color="tertiary"
          shape="square"
          size="sm"
          variant="outlined"
          onButtonClick={() => mapRef.current?.zoomOut()}
        >
          <ModusWcIcon decorative name="remove" size="sm" />
        </ModusWcButton>
      </div>
    </div>
  );
}
