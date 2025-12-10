'use client';

import { create } from 'zustand';
import type { WatchPartId } from '@/data/parts';

export type LayerKey =
  | 'showDial'
  | 'showBridges'
  | 'showGearTrain'
  | 'showEscapement'
  | 'showBalance';

export type FocusTarget =
  | 'overview'
  | 'mainspring'
  | 'gearTrain'
  | 'escapement'
  | 'balance';

export interface WatchPartInfo {
  id: WatchPartId;
  name: string;
  description: string;
}

interface WatchState {
  focus: FocusTarget;
  layers: Record<LayerKey, boolean>;
  selectedPart: WatchPartInfo | null;
  setFocus: (focus: FocusTarget) => void;
  toggleLayer: (layer: LayerKey) => void;
  setLayer: (layer: LayerKey, value: boolean) => void;
  selectPart: (part: WatchPartInfo | null) => void;
}

const defaultLayers: Record<LayerKey, boolean> = {
  showDial: true,
  showBridges: true,
  showGearTrain: true,
  showEscapement: true,
  showBalance: true,
};

export const useWatchStore = create<WatchState>((set) => ({
  focus: 'overview',
  layers: defaultLayers,
  selectedPart: null,
  setFocus: (focus) => set({ focus }),
  toggleLayer: (layer) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [layer]: !state.layers[layer],
      },
    })),
  setLayer: (layer, value) =>
    set((state) => ({
      layers: {
        ...state.layers,
        [layer]: value,
      },
    })),
  selectPart: (part) => set({ selectedPart: part }),
}));
