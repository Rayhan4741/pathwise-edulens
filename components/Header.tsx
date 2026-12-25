import { Compass, RotateCcw } from "lucide-react";

interface HeaderProps {
  canReset: boolean;
  onReset: () => void;
}

export default function Header({ canReset, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 shadow-xs backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600 text-white shadow-xs">
            <Compass className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold leading-tight tracking-tight text-slate-900">Pathwise</h1>
              <span className="hidden rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-800 sm:inline-block">
                Student Roadmap
              </span>
            </div>
            <p className="hidden text-sm text-slate-600 sm:block">
              Your learning route, recalculated when life changes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={!canReset}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:border-slate-200 disabled:bg-slate-50 disabled:text-slate-400"
        >
          <RotateCcw className="h-4 w-4" aria-hidden />
          Reset demo
        </button>
      </div>
    </header>
  );
}
