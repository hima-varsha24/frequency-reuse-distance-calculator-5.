import React from 'react';
import { Layers, RadioTower, ShieldCheck } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="about" className="pt-8 border-t border-slate-200">
      <div className="max-w-3xl mb-8">
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
          About the Project: Frequency Reuse &amp; Co-Channel Interference
        </h2>
        <p className="mt-2.5 text-slate-600 leading-relaxed">
          Cellular wireless networks divide a geographic coverage region into hexagonal cells so
          limited radio spectrum can serve thousands of simultaneous subscribers across a city or
          region without exhausting available channels.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <RadioTower className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            What is Frequency Reuse?
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Frequency reuse assigns the same group of radio carrier channels to base stations that
            are separated by a sufficient physical distance. Instead of dedicating a frequency band
            to only one tower, a cluster of <span className="font-mono text-slate-800">N</span>{' '}
            adjacent cells uses the full allocated spectrum and repeats that pattern across the
            network.
          </p>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            Reducing Co-Channel Interference
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Cells using the same frequency set are called co-channel cells, and unwanted signal
            overlap between them is co-channel interference (CCI). Increasing the reuse distance{' '}
            <span className="font-mono text-slate-800">D = R&radic;(3N)</span> ensures radio waves
            attenuate adequately over distance, keeping signal-to-interference ratio (
            <span className="font-mono text-slate-800">S/I</span>) high enough for clear voice and
            data links.
          </p>
        </article>

        <article className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Layers className="w-5 h-5" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">
            The Reuse Ratio Trade-Off
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            The co-channel reuse ratio <span className="font-mono text-slate-800">Q = D/R = &radic;(3N)</span>{' '}
            links signal quality directly to network capacity. A smaller cluster size{' '}
            <span className="font-mono text-slate-800">N</span> packs more channels per cell, while
            a larger <span className="font-mono text-slate-800">N</span> raises{' '}
            <span className="font-mono text-slate-800">Q</span> to minimize co-channel
            interference. Standard hexagonal tessellation uses{' '}
            <span className="font-mono text-slate-800">N = i&sup2; + ij + j&sup2;</span> (3, 4, 7,
            12).
          </p>
        </article>
      </div>
    </section>
  );
};
