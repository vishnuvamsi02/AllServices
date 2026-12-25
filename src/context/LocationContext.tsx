'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Village } from '@/data/types';
import { MOCK_VILLAGES } from '@/data/mockData';

export type CoverageMode = 'exact' | 'nearby' | 'all';

interface LocationContextType {
  selectedVillageId: string; // 'all', a known hub id, or 'custom'
  selectedVillage: Village | null;
  villages: Village[];
  coverageMode: CoverageMode;
  radiusKm: number;
  customAreaName: string;
  setSelectedVillageId: (id: string) => void;
  setCoverageMode: (mode: CoverageMode) => void;
  setRadiusKm: (km: number) => void;
  setCustomArea: (areaName: string) => void;
  getVillageName: (id: string, isTelugu?: boolean) => string;
  getActiveLocationLabel: (isTelugu?: boolean) => string;
  matchesSelectedLocation: (
    itemVillageId: string,
    itemVillageName?: string,
    serviceAreas?: string[]
  ) => boolean;
}

const LocationContext = createContext<LocationContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'gramaseva_village';
const COVERAGE_STORAGE_KEY = 'a2z_coverage_mode';
const CUSTOM_AREA_STORAGE_KEY = 'a2z_custom_area';
const RADIUS_STORAGE_KEY = 'a2z_radius_km';

export const EXPANDED_SUGGESTED_AREAS = [
  'Vijayawada',
  'Guntur City',
  'Mangalagiri',
  'Tenali',
  'Rajahmundry',
  'Kakinada',
  'Narasapur',
  'Tanuku',
  'Tadepalli',
  'Amalapuram',
];

export const LocationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedVillageId, setSelectedVillageIdState] = useState<string>('v_kaza');
  const [coverageMode, setCoverageModeState] = useState<CoverageMode>('nearby');
  const [radiusKm, setRadiusKmState] = useState<number>(15);
  const [customAreaName, setCustomAreaNameState] = useState<string>('');
  const [villages] = useState<Village[]>(MOCK_VILLAGES);

  useEffect(() => {
    try {
      const savedVillage = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedVillage) {
        setSelectedVillageIdState(savedVillage);
      }
      const savedCoverage = localStorage.getItem(COVERAGE_STORAGE_KEY) as CoverageMode | null;
      if (savedCoverage && ['exact', 'nearby', 'all'].includes(savedCoverage)) {
        setCoverageModeState(savedCoverage);
      }
      const savedCustom = localStorage.getItem(CUSTOM_AREA_STORAGE_KEY);
      if (savedCustom) {
        setCustomAreaNameState(savedCustom);
      }
      const savedRadius = localStorage.getItem(RADIUS_STORAGE_KEY);
      if (savedRadius && !isNaN(Number(savedRadius))) {
        setRadiusKmState(Number(savedRadius));
      }
    } catch (e) {
      console.warn('Could not read location preferences from storage', e);
    }
  }, []);

  const setSelectedVillageId = (id: string) => {
    setSelectedVillageIdState(id);
    if (id !== 'custom') {
      setCustomAreaNameState('');
      try {
        localStorage.removeItem(CUSTOM_AREA_STORAGE_KEY);
      } catch {}
    }
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, id);
    } catch (e) {
      console.warn('Could not save location to storage', e);
    }
  };

  const setCoverageMode = (mode: CoverageMode) => {
    setCoverageModeState(mode);
    try {
      localStorage.setItem(COVERAGE_STORAGE_KEY, mode);
    } catch {}
  };

  const setRadiusKm = (km: number) => {
    setRadiusKmState(km);
    if (coverageMode === 'exact') {
      setCoverageMode('nearby');
    }
    try {
      localStorage.setItem(RADIUS_STORAGE_KEY, String(km));
    } catch {}
  };

  const setCustomArea = (areaName: string) => {
    const clean = areaName.trim();
    if (!clean) return;
    // Check if it matches one of the known hubs
    const matchedHub = villages.find(
      (v) =>
        v.name.toLowerCase() === clean.toLowerCase() ||
        v.pincode === clean ||
        v.mandal.toLowerCase() === clean.toLowerCase()
    );
    if (matchedHub) {
      setSelectedVillageId(matchedHub.id);
      return;
    }
    setSelectedVillageIdState('custom');
    setCustomAreaNameState(clean);
    // Custom areas discover pros across nearby expanding service radius cleanly
    setCoverageMode('nearby');
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, 'custom');
      localStorage.setItem(CUSTOM_AREA_STORAGE_KEY, clean);
    } catch {}
  };

  const selectedVillage = villages.find((v) => v.id === selectedVillageId) || null;

  const getVillageName = (id: string, isTelugu: boolean = false): string => {
    if (id === 'all') {
      return isTelugu ? 'అన్ని ప్రాంతాలు' : 'All Expanding Areas';
    }
    if (id === 'custom' && customAreaName) {
      return customAreaName;
    }
    const found = villages.find((v) => v.id === id);
    if (!found) return id;
    return isTelugu ? found.teluguName : found.name;
  };

  const getActiveLocationLabel = (isTelugu: boolean = false): string => {
    if (selectedVillageId === 'all' || coverageMode === 'all') {
      return isTelugu ? 'అన్ని స్థానిక ప్రాంతాలు' : 'All Expanding Areas';
    }
    if (selectedVillageId === 'custom' && customAreaName) {
      return isTelugu ? `${customAreaName} (+${radiusKm} కి.మీ)` : `${customAreaName} (+${radiusKm} km)`;
    }
    if (selectedVillage) {
      const base = isTelugu ? selectedVillage.teluguName : selectedVillage.name;
      return coverageMode === 'nearby'
        ? `${base} (+${radiusKm} km)`
        : base;
    }
    return isTelugu ? 'సమీప ప్రాంతాలు' : 'Nearby Areas';
  };

  // Scalable matching: never leaves expanding/custom areas blank when nearby discovery is active
  const matchesSelectedLocation = (
    itemVillageId: string,
    itemVillageName?: string,
    serviceAreas?: string[]
  ): boolean => {
    if (selectedVillageId === 'all' || coverageMode === 'all') return true;
    if (selectedVillageId === 'custom') {
      if (!customAreaName) return true;
      const customLower = customAreaName.toLowerCase();
      if (itemVillageName && itemVillageName.toLowerCase().includes(customLower)) {
        return true;
      }
      if (
        Array.isArray(serviceAreas) &&
        serviceAreas.some((area) => area.toLowerCase().includes(customLower))
      ) {
        return true;
      }
      return coverageMode === 'nearby';
    }
    if (itemVillageId === selectedVillageId) return true;
    if (
      selectedVillage &&
      Array.isArray(serviceAreas) &&
      serviceAreas.some((area) => area.trim().toLowerCase() === selectedVillage.name.toLowerCase())
    ) {
      return true;
    }
    return coverageMode === 'nearby';
  };

  return (
    <LocationContext.Provider
      value={{
        selectedVillageId,
        selectedVillage,
        villages,
        coverageMode,
        radiusKm,
        customAreaName,
        setSelectedVillageId,
        setCoverageMode,
        setRadiusKm,
        setCustomArea,
        getVillageName,
        getActiveLocationLabel,
        matchesSelectedLocation,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error('useLocation must be used within a LocationProvider');
  }
  return context;
};
