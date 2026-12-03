import React, { useState } from 'react';
import { AlertCircle, Calculator, RotateCcw, Sparkles } from 'lucide-react';
import { AboutSection } from './components/AboutSection';
import { HexagonalNetworkDiagram } from './components/HexagonalNetworkDiagram';
import { StepByStepSolution } from './components/StepByStepSolution';
import {
  FrequencyReuseResult,
  SAMPLE_INPUTS,
  STANDARD_CLUSTER_SIZES,
  STUDENT_DETAILS,
  ValidationErrors,
  calculateFrequencyReuse,
  validateInputs,
} from './utils/frequencyReuse';

export default function App() {
  const [radiusInput, setRadiusInput] = useState<string>(SAMPLE_INPUTS.radius);
  const [clusterSizeInput, setClusterSizeInput] = useState<string>(SAMPLE_INPUTS.clusterSize);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [result, setResult] = useState<FrequencyReuseResult | null>(() =>
    calculateFrequencyReuse(Number(SAMPLE_INPUTS.radius), Number(SAMPLE_INPUTS.clusterSize))
  );
  const [hasPendingEdits, setHasPendingEdits] = useState<boolean>(false);

  const handleCalculate = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const validation = validateInputs(radiusInput, clusterSizeInput);

    if (!validation.valid || validation.radius === undefined || validation.clusterSize === undefined) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setResult(calculateFrequencyReuse(validation.radius, validation.clusterSize));
    setHasPendingEdits(false);
  };

  const handleReset = () => {
    setRadiusInput('');
    setClusterSizeInput('');
    setErrors({});
    setResult(null);
    setHasPendingEdits(false);
  };

  const handleLoadSample = () => {
    setRadiusInput(SAMPLE_INPUTS.radius);
    setClusterSizeInput(SAMPLE_INPUTS.clusterSize);
    setErrors({});
    setResult(
      calculateFrequencyReuse(Number(SAMPLE_INPUTS.radius), Number(SAMPLE_INPUTS.clusterSize))
    );
    setHasPendingEdits(false);
  };

  const handlePresetCluster = (presetN: number) => {
    const nextN = String(presetN);
    setClusterSizeInput(nextN);
    setErrors((prev) => ({ ...prev, clusterSize: undefined }));
    setHasPendingEdits(true);

    // If radius is currently valid, allow seamless preview on preset click or wait for Calculate;
    // keep Calculate as primary trigger while clearing stale error cleanly.
    const validation = validateInputs(radiusInput, nextN);
    if (validation.valid && validation.radius !== undefined && validation.clusterSize !== undefined) {
      setResult(calculateFrequencyReuse(validation.radius, validation.clusterSize));
      setHasPendingEdits(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Top Navigation Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 truncate max-w-[230px] sm:max-w-none"
          >
            Frequency Reuse Calculator
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#calculator"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </a>
            <a
              href="#diagram"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Network Diagram
            </a>
            <a
              href="#sample"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Sample Problem
            </a>
            <a
              href="#about"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              About Project
            </a>
          </nav>

          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Load Sample
          </button>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Project Title & Student Details Dashboard Header */}
        <section
          aria-label="Project and Student Information"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-sm font-medium text-purple-700">
                {STUDENT_DETAILS.subject} · Cellular Network Design
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight text-balance">
                Frequency Reuse Distance Calculator
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Calculate co-channel frequency reuse distance (<span className="font-mono">D</span>)
                and reuse ratio (<span className="font-mono">Q</span>) for hexagonal cellular
                networks, inspect step-by-step derivations, and visualize frequency reuse geometry.
              </p>
            </div>

            <div className="flex items-center gap-6 text-sm border-t lg:border-t-0 pt-4 lg:pt-0 border-slate-200 shrink-0">
              <div>
                <p className="text-xs text-slate-500">Reuse Distance</p>
                <p className="font-mono font-semibold text-blue-700">D = R &times; &radic;(3N)</p>
              </div>
              <div className="h-8 w-px bg-slate-200" aria-hidden="true" />
              <div>
                <p className="text-xs text-slate-500">Reuse Ratio</p>
                <p className="font-mono font-semibold text-purple-700">Q = D / R = &radic;(3N)</p>
              </div>
            </div>
          </div>

          {/* Clean unboxed Student Details row (no pill badges) */}
          <dl className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-x-6 gap-y-3 text-sm">
            <div>
              <dt className="text-xs text-slate-500">Student Name</dt>
              <dd className="font-semibold text-slate-900 mt-0.5">{STUDENT_DETAILS.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">University Roll No.</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                {STUDENT_DETAILS.universityRollNo}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Section</dt>
              <dd className="font-medium text-slate-900 mt-0.5">{STUDENT_DETAILS.section}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Group</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                {STUDENT_DETAILS.group}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Class Roll No.</dt>
              <dd className="font-mono font-medium text-slate-900 tabular-nums mt-0.5">
                {STUDENT_DETAILS.classRollNo}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Subject</dt>
              <dd className="font-medium text-slate-900 mt-0.5">{STUDENT_DETAILS.subject}</dd>
            </div>
          </dl>
        </section>

        {/* Main Two-Column Calculator & Hexagonal Network Diagram Workspace */}
        <section id="calculator" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Inputs + Results & Step-by-Step */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Input Card */}
            <form
              onSubmit={handleCalculate}
              noValidate
              className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
                    Network Parameters
                  </h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    Enter positive numerical values for cell radius and cluster size
                  </p>
                </div>
                {hasPendingEdits && (
                  <span className="text-xs font-medium text-purple-700 shrink-0">
                    Click Calculate to update
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {/* Cell Radius Input */}
                <div>
                  <label
                    htmlFor="cell-radius"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Cell Radius (R) in km
                  </label>
                  <div className="relative">
                    <input
                      id="cell-radius"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      placeholder="e.g. 2"
                      value={radiusInput}
                      onChange={(e) => {
                        setRadiusInput(e.target.value);
                        setErrors((prev) => ({ ...prev, radius: undefined }));
                        setHasPendingEdits(true);
                      }}
                      aria-invalid={Boolean(errors.radius)}
                      aria-describedby={errors.radius ? 'radius-error' : undefined}
                      className={`w-full rounded-lg border px-3.5 py-2.5 pr-12 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                        errors.radius
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-300 focus:border-blue-600 focus:ring-blue-100 bg-white'
                      }`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 pointer-events-none">
                      km
                    </span>
                  </div>
                  {errors.radius && (
                    <p
                      id="radius-error"
                      role="alert"
                      className="mt-1.5 flex items-start gap-1.5 text-xs text-red-600"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.radius}</span>
                    </p>
                  )}
                </div>

                {/* Cluster Size Input */}
                <div>
                  <label
                    htmlFor="cluster-size"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Cluster Size (N)
                  </label>
                  <div className="relative">
                    <input
                      id="cluster-size"
                      type="number"
                      inputMode="decimal"
                      step="any"
                      min="0"
                      placeholder="e.g. 7"
                      value={clusterSizeInput}
                      onChange={(e) => {
                        setClusterSizeInput(e.target.value);
                        setErrors((prev) => ({ ...prev, clusterSize: undefined }));
                        setHasPendingEdits(true);
                      }}
                      aria-invalid={Boolean(errors.clusterSize)}
                      aria-describedby={errors.clusterSize ? 'cluster-error' : undefined}
                      className={`w-full rounded-lg border px-3.5 py-2.5 pr-14 text-sm font-mono tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                        errors.clusterSize
                          ? 'border-red-400 focus:border-red-500 focus:ring-red-100 bg-red-50/30'
                          : 'border-slate-300 focus:border-purple-600 focus:ring-purple-100 bg-white'
                      }`}
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400 pointer-events-none">
                      cells
                    </span>
                  </div>
                  {errors.clusterSize && (
                    <p
                      id="cluster-error"
                      role="alert"
                      className="mt-1.5 flex items-start gap-1.5 text-xs text-red-600"
                    >
                      <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{errors.clusterSize}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Standard Cluster Size Quick Presets */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="text-xs text-slate-500">
                  Standard cluster sizes (<span className="font-mono">N = i&sup2; + ij + j&sup2;</span>):
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {STANDARD_CLUSTER_SIZES.map((preset) => {
                    const isActive = clusterSizeInput.trim() === String(preset);
                    return (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetCluster(preset)}
                        className={`px-2.5 py-1 text-xs font-mono tabular-nums rounded-md border transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-purple-300 hover:text-purple-700'
                        }`}
                      >
                        {preset}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-200">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Calculator className="w-4 h-4" aria-hidden="true" />
                  <span>Calculate</span>
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleLoadSample}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-medium text-purple-700 bg-purple-50 border border-purple-200 rounded-lg hover:bg-purple-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-500 focus-visible:ring-offset-2 transition-colors whitespace-nowrap shrink-0 sm:ml-auto cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Sample (R=2, N=7)</span>
                </button>
              </div>
            </form>

            {/* Results & Step-by-Step Section */}
            <StepByStepSolution result={result} />
          </div>

          {/* Right Column: Interactive Hexagonal Network Diagram */}
          <div id="diagram" className="lg:col-span-6">
            <HexagonalNetworkDiagram result={result} />
          </div>
        </section>

        {/* Sample Calculation Reference Section */}
        <section
          id="sample"
          className="bg-white border border-slate-200 rounded-xl p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6"
        >
          <div className="space-y-2 max-w-3xl">
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
              Sample Verification Problem (R = 2 km, N = 7)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              For a standard 7-cell cluster (<span className="font-mono text-slate-800">N = 7</span>)
              with cell radius <span className="font-mono text-slate-800">R = 2 km</span>, the
              co-channel reuse parameters evaluate to:
            </p>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 pt-1 font-mono text-sm tabular-nums">
              <span className="text-blue-700 font-semibold">
                D = 2 &times; &radic;21 = 9.17 km approximately
              </span>
              <span className="text-purple-700 font-semibold">
                Q = &radic;21 = 4.58 approximately
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLoadSample}
            className="px-4 py-2.5 text-sm font-medium text-white bg-purple-600 rounded-lg hover:bg-purple-700 transition-colors whitespace-nowrap shrink-0 self-start lg:self-center cursor-pointer"
          >
            Apply Sample Values
          </button>
        </section>

        {/* About Project Section */}
        <AboutSection />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500">
          <p>
            Frequency Reuse Distance Calculator · {STUDENT_DETAILS.subject}
          </p>
          <p>
            Prepared by {STUDENT_DETAILS.name} · Roll No. {STUDENT_DETAILS.universityRollNo} ·{' '}
            {STUDENT_DETAILS.section} (Group {STUDENT_DETAILS.group})
          </p>
        </div>
      </footer>
    </div>
  );
}
