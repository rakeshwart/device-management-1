import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import type { ProductId } from '../products';
import {
  createDefaultExperimentConfig,
  loadExperimentConfig,
  orderedProductSideNav,
  saveExperimentConfig,
  type ExperimentConfig,
  type ConnectEditionId,
  type InventoryViewId,
  type ManageProjectsVariantId,
  type PersonaId,
  type ExplorerObjectsId,
  type ProjectDeviceIconId,
  type ProjectDevicesViewId,
} from './config';

type ExperimentContextValue = {
  config: ExperimentConfig;
  setPersona: (persona: PersonaId) => void;
  setManageProjects: (variant: ManageProjectsVariantId) => void;
  setInventoryView: (inventoryView: InventoryViewId) => void;
  setConnectEdition: (edition: ConnectEditionId) => void;
  setProjectDevices: (view: ProjectDevicesViewId) => void;
  setProjectDeviceIcon: (icon: ProjectDeviceIconId) => void;
  setExplorerObjects: (explorerObjects: ExplorerObjectsId) => void;
  setSideNav: (productId: ProductId, sideNav: readonly string[]) => void;
  resetExperimentConfig: () => void;
};

const ExperimentContext = createContext<ExperimentContextValue | null>(null);

export function ExperimentProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<ExperimentConfig>(loadExperimentConfig);

  const update = useCallback((patch: Partial<ExperimentConfig>) => {
    setConfig((current) => {
      const next = { ...current, ...patch };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setPersona = useCallback(
    (persona: PersonaId) => {
      update({ persona });
    },
    [update],
  );

  const setManageProjects = useCallback((manageProjects: ManageProjectsVariantId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          'device-management': {
            ...current.products['device-management'],
            manageProjects,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setInventoryView = useCallback((inventoryView: InventoryViewId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          'device-management': {
            ...current.products['device-management'],
            inventoryView,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setConnectEdition = useCallback((edition: ConnectEditionId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          connect: {
            ...current.products.connect,
            edition,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setProjectDevices = useCallback((projectDevices: ProjectDevicesViewId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          connect: {
            ...current.products.connect,
            projectDevices,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setProjectDeviceIcon = useCallback((projectDeviceIcon: ProjectDeviceIconId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          connect: {
            ...current.products.connect,
            projectDeviceIcon,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setExplorerObjects = useCallback((explorerObjects: ExplorerObjectsId) => {
    setConfig((current) => {
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          connect: {
            ...current.products.connect,
            explorerObjects,
          },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const setSideNav = useCallback((productId: ProductId, sideNav: readonly string[]) => {
    const ordered = orderedProductSideNav(productId, sideNav);
    setConfig((current) => {
      if (productId === 'connect') {
        const edition = current.products.connect.edition;
        const next: ExperimentConfig = {
          ...current,
          products: {
            ...current.products,
            connect: {
              ...current.products.connect,
              sideNav: {
                ...current.products.connect.sideNav,
                [edition]: ordered,
              },
            },
          },
        };
        saveExperimentConfig(next);
        return next;
      }

      const product = current.products[productId];
      const next: ExperimentConfig = {
        ...current,
        products: {
          ...current.products,
          [productId]: { ...product, sideNav: ordered },
        },
      };
      saveExperimentConfig(next);
      return next;
    });
  }, []);

  const resetExperimentConfig = useCallback(() => {
    const next = createDefaultExperimentConfig();
    saveExperimentConfig(next);
    setConfig(next);
  }, []);

  const value = useMemo(
    () => ({
      config,
      setPersona,
      setManageProjects,
      setInventoryView,
      setConnectEdition,
      setProjectDevices,
      setProjectDeviceIcon,
      setExplorerObjects,
      setSideNav,
      resetExperimentConfig,
    }),
    [
      config,
      resetExperimentConfig,
      setConnectEdition,
      setExplorerObjects,
      setInventoryView,
      setManageProjects,
      setPersona,
      setProjectDeviceIcon,
      setProjectDevices,
      setSideNav,
    ],
  );

  return <ExperimentContext.Provider value={value}>{children}</ExperimentContext.Provider>;
}

export function useExperiment(): ExperimentContextValue {
  const value = useContext(ExperimentContext);
  if (!value) {
    throw new Error('useExperiment must be used within ExperimentProvider');
  }

  return value;
}
