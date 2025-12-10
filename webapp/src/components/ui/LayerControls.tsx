'use client';

import { useMemo } from 'react';
import { FocusTarget, LayerKey, useWatchStore } from '@/state/useWatchStore';

const layerLabels: Record<LayerKey, string> = {
  showDial: 'Dial & Markers',
  showBridges: 'Bridges',
  showGearTrain: 'Gear Train',
  showEscapement: 'Escapement',
  showBalance: 'Balance Assembly',
};

const focusLabels: Record<FocusTarget, string> = {
  overview: 'Overview',
  mainspring: 'Mainspring Barrel',
  gearTrain: 'Gear Train',
  escapement: 'Escapement',
  balance: 'Balance Wheel',
};

export function LayerControls() {
  const layers = useWatchStore((state) => state.layers);
  const toggleLayer = useWatchStore((state) => state.toggleLayer);
  const focus = useWatchStore((state) => state.focus);
  const setFocus = useWatchStore((state) => state.setFocus);

  const layerEntries = useMemo(() => Object.entries(layerLabels) as [LayerKey, string][], []);
  const focusEntries = useMemo(() => Object.entries(focusLabels) as [FocusTarget, string][], []);

  return (
    <div className="pointer-events-auto absolute left-6 top-6 z-20 flex max-w-xs flex-col gap-4 rounded-2xl border border-white/10 bg-zinc-950/80 p-5 text-sm text-zinc-200 shadow-xl backdrop-blur">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
          Layers
        </p>
        <div className="mt-3 flex flex-col gap-3">
          {layerEntries.map(([key, label]) => (
            <label
              key={key}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-white/5 bg-white/3 px-3 py-2 transition hover:border-white/20"
            >
              <span className="font-medium text-zinc-50">{label}</span>
              <button
                type="button"
                onClick={() => toggleLayer(key)}
                className={`relative inline-flex h-5 w-10 items-center rounded-full transition ${
                  layers[key] ? 'bg-emerald-500/80' : 'bg-zinc-700'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
                    layers[key] ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </button>
            </label>
          ))}
        </div>
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
          Camera Focus
        </p>
        <div className="mt-3 grid grid-cols-1 gap-2">
          {focusEntries.map(([value, label]) => {
            const active = focus === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFocus(value)}
                className={`rounded-xl border px-3 py-2 text-left font-medium transition ${
                  active
                    ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/5 bg-white/5 text-zinc-200 hover:border-white/20'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

