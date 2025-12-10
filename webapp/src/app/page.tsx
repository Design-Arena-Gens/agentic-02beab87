'use client';

import { WatchScene } from '@/components/WatchScene';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-start bg-gradient-to-br from-zinc-950 via-zinc-900 to-slate-900 py-12 text-white">
      <header className="mb-8 flex w-full max-w-[1200px] flex-col gap-4 px-8">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.45em] text-emerald-200">
            Horological Studio
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Mechanical Movement Visualizer
          </h1>
        </div>
        <p className="max-w-3xl text-base text-zinc-300 sm:text-lg">
          Explore a fully animated mechanical watch calibre with layered structural controls, camera
          presets for every subsystem, and contextual documentation for each component of the going
          train.
        </p>
      </header>
      <main className="flex w-full max-w-[1200px] flex-1 items-stretch justify-center px-8">
        <WatchScene />
      </main>
    </div>
  );
}
