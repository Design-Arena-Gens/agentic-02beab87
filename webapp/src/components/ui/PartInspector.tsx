'use client';

import { useWatchStore } from '@/state/useWatchStore';

export function PartInspector() {
  const selectedPart = useWatchStore((state) => state.selectedPart);
  const selectPart = useWatchStore((state) => state.selectPart);

  return (
    <div className="pointer-events-auto absolute bottom-6 right-6 z-20 w-[320px] rounded-3xl border border-white/10 bg-zinc-950/85 p-5 text-sm text-zinc-200 shadow-xl backdrop-blur">
      {selectedPart ? (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
                Selected Component
              </p>
              <h2 className="mt-2 text-lg font-semibold text-white">{selectedPart.name}</h2>
            </div>
            <button
              type="button"
              onClick={() => selectPart(null)}
              className="rounded-full border border-white/10 px-2 py-1 text-xs text-zinc-400 transition hover:border-white/30 hover:text-white"
            >
              Clear
            </button>
          </div>
          <p className="leading-relaxed text-zinc-300">{selectedPart.description}</p>
        </div>
      ) : (
        <div className="space-y-3 text-sm text-zinc-300">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-zinc-500">
            Inspector
          </p>
          <p>
            Hover and click on components to inspect their purpose. Use the layer toggles and
            camera presets to explore the movement in detail.
          </p>
        </div>
      )}
    </div>
  );
}

