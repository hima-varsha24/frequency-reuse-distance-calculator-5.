import React from 'react';
import { FrequencyReuseResult, formatInputEcho, formatNumber } from '../utils/frequencyReuse';

interface StepByStepSolutionProps {
  result: FrequencyReuseResult | null;
}

export const StepByStepSolution: React.FC<StepByStepSolutionProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
          Calculation Results &amp; Derivation
        </h2>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          Enter positive values for Cell Radius (<span className="font-mono">R</span>) and Cluster
          Size (<span className="font-mono">N</span>), then click{' '}
          <span className="font-medium text-slate-700">Calculate</span> to view the Frequency Reuse
          Distance, Frequency Reuse Ratio, and step-by-step mathematical solution.
        </p>
      </div>
    );
  }

  const rText = formatInputEcho(result.radius);
  const nText = formatInputEcho(result.clusterSize);
  const threeNText = formatInputEcho(result.threeN);
  const qRounded = formatNumber(result.reuseRatio, 2);
  const qExact = formatNumber(result.reuseRatio, 4);
  const dRounded = formatNumber(result.reuseDistance, 2);
  const dExact = formatNumber(result.reuseDistance, 4);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
            Calculation Results
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Computed cellular reuse parameters and derivation
          </p>
        </div>
        <span className="text-xs font-mono text-slate-500 tabular-nums">
          {result.shiftPair
            ? `Hexagonal lattice (i = ${result.shiftPair.i}, j = ${result.shiftPair.j})`
            : 'Continuous radial model'}
        </span>
      </div>

      {/* 4-Column Metric Summary Strip (separated by subtle dividers, no nested cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-200">
        <div>
          <dt className="text-xs font-medium text-slate-500">Entered Cell Radius (R)</dt>
          <dd className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
            {rText} <span className="text-sm font-normal text-slate-500">km</span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-slate-500">Entered Cluster Size (N)</dt>
          <dd className="mt-1 text-xl font-semibold text-slate-900 font-mono tabular-nums">
            {nText} <span className="text-sm font-normal text-slate-500">cells</span>
          </dd>
        </div>

        <div>
          <dt className="text-xs font-medium text-blue-700">Frequency Reuse Distance (D)</dt>
          <dd className="mt-1 text-2xl font-bold text-blue-600 font-mono tabular-nums">
            {dRounded} <span className="text-sm font-medium text-blue-600">km</span>
          </dd>
          <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
            exact ≈ {dExact} km
          </p>
        </div>

        <div>
          <dt className="text-xs font-medium text-purple-700">Frequency Reuse Ratio (Q)</dt>
          <dd className="mt-1 text-2xl font-bold text-purple-600 font-mono tabular-nums">
            {qRounded}
          </dd>
          <p className="text-xs text-slate-400 font-mono tabular-nums mt-0.5">
            exact ≈ {qExact}
          </p>
        </div>
      </div>

      {/* Step-by-Step Mathematical Derivation */}
      <div>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">
          Step-by-Step Calculation
        </h3>

        <ol className="space-y-3 text-sm text-slate-700">
          <li className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 py-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-blue-600 font-mono shrink-0 w-16">
              Step 1
            </span>
            <div className="space-y-0.5">
              <p className="text-slate-600">Identify given parameters and evaluate 3N:</p>
              <p className="font-mono text-slate-900 tabular-nums">
                R = {rText} km, N = {nText} &rarr; 3N = 3 &times; {nText} = {threeNText}
              </p>
            </div>
          </li>

          <li className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 py-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-purple-600 font-mono shrink-0 w-16">
              Step 2
            </span>
            <div className="space-y-0.5">
              <p className="text-slate-600">
                Calculate Frequency Reuse Ratio (<span className="font-mono">Q = D / R = &radic;(3N)</span>):
              </p>
              <p className="font-mono text-slate-900 tabular-nums">
                Q = &radic;{threeNText} = {qExact} &approx;{' '}
                <span className="font-semibold text-purple-700">{qRounded}</span>
              </p>
            </div>
          </li>

          <li className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 py-2 border-b border-slate-100">
            <span className="text-xs font-semibold text-blue-600 font-mono shrink-0 w-16">
              Step 3
            </span>
            <div className="space-y-0.5">
              <p className="text-slate-600">
                Calculate Frequency Reuse Distance (<span className="font-mono">D = R &times; &radic;(3N)</span>):
              </p>
              <p className="font-mono text-slate-900 tabular-nums">
                D = {rText} &times; &radic;{threeNText} = {rText} &times; {qExact} = {dExact} km &approx;{' '}
                <span className="font-semibold text-blue-700">{dRounded} km</span>
              </p>
            </div>
          </li>

          <li className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 pt-1">
            <span className="text-xs font-semibold text-slate-500 font-mono shrink-0 w-16">
              Note
            </span>
            <p className="text-xs text-slate-500 leading-relaxed">
              With 6 first-tier co-channel interfering cells and path-loss exponent n = 4, this reuse
              ratio yields a theoretical signal-to-interference ratio of{' '}
              <span className="font-mono font-medium text-slate-700 tabular-nums">
                S/I &approx; {formatNumber(result.sirDbEstimate, 2)} dB
              </span>
              .
            </p>
          </li>
        </ol>
      </div>
    </div>
  );
};
