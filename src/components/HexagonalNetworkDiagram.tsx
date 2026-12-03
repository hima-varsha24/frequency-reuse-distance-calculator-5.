import React, { useMemo, useState } from 'react';
import { Crosshair, Eye, EyeOff, Radio } from 'lucide-react';
import {
  FrequencyReuseResult,
  HexCellNode,
  formatInputEcho,
  formatNumber,
  generateHexagonalGrid,
} from '../utils/frequencyReuse';

interface HexagonalNetworkDiagramProps {
  result: FrequencyReuseResult | null;
}

function getHexPoints(cx: number, cy: number, radius: number): string {
  const points: string[] = [];
  for (let k = 0; k < 6; k++) {
    const angleDeg = 60 * k - 30; // pointy-top hexagon
    const angleRad = (Math.PI / 180) * angleDeg;
    const px = cx + radius * Math.cos(angleRad);
    const py = cy + radius * Math.sin(angleRad);
    points.push(`${px.toFixed(2)},${py.toFixed(2)}`);
  }
  return points.join(' ');
}

export const HexagonalNetworkDiagram: React.FC<HexagonalNetworkDiagramProps> = ({ result }) => {
  const [showVectors, setShowVectors] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [selectedCell, setSelectedCell] = useState<HexCellNode | null>(null);

  const hexConfig = useMemo(() => {
    if (!result) {
      // Neutral preview grid with N = 7 geometry when cleared
      return {
        hexSize: 28,
        gridRadius: 3,
        cells: generateHexagonalGrid(7, { i: 2, j: 1 }, 28, 3).cells,
        reuseTargets: [] as HexCellNode[],
        isTessellated: true,
      };
    }

    const { clusterSize, shiftPair } = result;
    // Scale grid radius and hex size cleanly so first-tier reuse cells always stay visible
    let gridRadius = 4;
    let hexSize = 27;

    if (shiftPair && clusterSize <= 49) {
      const tierExtent = shiftPair.i + shiftPair.j;
      gridRadius = Math.max(3, Math.min(7, tierExtent + 1));
      if (gridRadius >= 6) hexSize = 19;
      else if (gridRadius === 5) hexSize = 22;
      else if (gridRadius === 4) hexSize = 26;
      else hexSize = 31;
    } else {
      gridRadius = 4;
      hexSize = 25;
    }

    const { cells, reuseTargets } = generateHexagonalGrid(
      clusterSize,
      shiftPair,
      hexSize,
      gridRadius
    );

    return {
      hexSize,
      gridRadius,
      cells,
      reuseTargets,
      isTessellated: Boolean(shiftPair && clusterSize <= 49),
    };
  }, [result]);

  const primaryTarget = useMemo(() => {
    if (hexConfig.reuseTargets.length === 0) return null;
    // Prefer a target in the upper-right quadrant for clean label placement
    const upperRight = hexConfig.reuseTargets.find((t) => t.x > 0 && t.y <= 0);
    return upperRight ?? hexConfig.reuseTargets[0];
  }, [hexConfig.reuseTargets]);

  const viewBoxSize = 440;
  const half = viewBoxSize / 2;

  const inspectedDistanceKm = useMemo(() => {
    if (!result || !selectedCell) return null;
    // Real-world center-to-center distance = R * sqrt(3) * unitDist
    return result.radius * Math.sqrt(3) * selectedCell.distanceFromOriginUnits;
  }, [result, selectedCell]);

  const roleDescription = (role: HexCellNode['role']) => {
    switch (role) {
      case 'center':
        return 'Central Reference Cell (Origin)';
      case 'reuse':
        return 'Co-Channel Frequency Reuse Cell';
      case 'cluster':
        return 'Adjacent Cell within Central Cluster';
      default:
        return 'Surrounding Network Cell';
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between h-full">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-200">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">
              Hexagonal Cellular Network Diagram
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {result
                ? hexConfig.isTessellated
                  ? `Showing exact N = ${formatInputEcho(result.clusterSize)} cluster tessellation (${result.shiftPair?.i ?? 0}, ${result.shiftPair?.j ?? 0} shift)`
                  : `Showing central cell and scaled reuse radius D = ${formatNumber(result.reuseDistance)} km`
                : 'Enter Cell Radius (R) and Cluster Size (N) to highlight frequency reuse geometry'}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowVectors((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showVectors
                  ? 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Vectors</span>
            </button>
            <button
              type="button"
              onClick={() => setShowLabels((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showLabels
                  ? 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {showLabels ? (
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>Labels</span>
            </button>
          </div>
        </div>

        {/* SVG Diagram Stage */}
        <div className="relative my-4 bg-slate-50/80 border border-slate-200/80 rounded-lg overflow-hidden">
          <svg
            viewBox={`-${half} -${half} ${viewBoxSize} ${viewBoxSize}`}
            className="w-full h-auto max-h-[430px] block select-none"
            role="img"
            aria-label="Hexagonal cellular network showing central cell and frequency reuse cells"
          >
            <defs>
              <radialGradient id="originGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0" />
              </radialGradient>
              <marker
                id="reuseArrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#6D28D9" />
              </marker>
            </defs>

            {/* Subtle technical coordinate grid */}
            <circle cx={0} cy={0} r={195} fill="none" stroke="#E2E8F0" strokeDasharray="3 4" strokeWidth={1} />
            <circle cx={0} cy={0} r={120} fill="none" stroke="#E2E8F0" strokeDasharray="3 4" strokeWidth={1} />

            {/* Soft radial highlight behind origin */}
            {result && <circle cx={0} cy={0} r={hexConfig.hexSize * 2.2} fill="url(#originGlow)" />}

            {/* Non-tessellated or large-N scaled reuse boundary circle */}
            {result && !hexConfig.isTessellated && (
              <circle
                cx={0}
                cy={0}
                r={Math.min(half - 18, hexConfig.hexSize * result.reuseRatio)}
                fill="none"
                stroke="#7C3AED"
                strokeWidth={2}
                strokeDasharray="6 4"
              />
            )}

            {/* Hexagonal Cells */}
            {hexConfig.cells.map((cell) => {
              const isSelected = selectedCell?.q === cell.q && selectedCell?.r === cell.r;
              const points = getHexPoints(cell.x, cell.y, hexConfig.hexSize - 1.2);

              let fill = '#FFFFFF';
              let stroke = '#CBD5E1';
              let strokeWidth = 1.1;
              let textColor = '#64748B';

              if (result) {
                if (cell.role === 'center') {
                  fill = '#2563EB';
                  stroke = '#1E40AF';
                  strokeWidth = 2;
                  textColor = '#FFFFFF';
                } else if (cell.role === 'reuse') {
                  fill = '#7C3AED';
                  stroke = '#5B21B6';
                  strokeWidth = 1.8;
                  textColor = '#FFFFFF';
                } else if (cell.role === 'cluster') {
                  fill = '#EFF6FF';
                  stroke = '#93C5FD';
                  strokeWidth = 1.25;
                  textColor = '#1E40AF';
                } else {
                  fill = '#FFFFFF';
                  stroke = '#CBD5E1';
                  strokeWidth = 1;
                  textColor = '#64748B';
                }
              } else {
                fill = cell.role === 'center' ? '#E2E8F0' : '#F8FAFC';
                stroke = '#CBD5E1';
                textColor = '#94A3B8';
              }

              if (isSelected) {
                stroke = '#0F172A';
                strokeWidth = 2.4;
              }

              const fontSize = hexConfig.hexSize < 22 ? 8 : 9.5;

              return (
                <g
                  key={`${cell.q},${cell.r}`}
                  className="cursor-pointer transition-opacity duration-150 hover:opacity-90"
                  onClick={() => setSelectedCell(cell)}
                >
                  <polygon
                    points={points}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                  />

                  {/* Tower dot at center of origin and reuse cells */}
                  {result && (cell.role === 'center' || cell.role === 'reuse') && (
                    <circle
                      cx={cell.x}
                      cy={cell.y - (showLabels ? hexConfig.hexSize * 0.34 : 0)}
                      r={2.4}
                      fill="#FFFFFF"
                      fillOpacity={0.95}
                    />
                  )}

                  {showLabels && result && cell.label && (
                    <text
                      x={cell.x}
                      y={cell.y + (cell.role === 'center' || cell.role === 'reuse' ? 3 : 3.5)}
                      textAnchor="middle"
                      fill={textColor}
                      fontSize={fontSize}
                      fontWeight={cell.role === 'center' || cell.role === 'reuse' ? 700 : 600}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {cell.label}
                    </text>
                  )}

                  {showLabels && result && cell.role === 'center' && hexConfig.hexSize >= 23 && (
                    <text
                      x={cell.x}
                      y={cell.y + 13}
                      textAnchor="middle"
                      fill="#DBEAFE"
                      fontSize={6.5}
                      fontWeight={600}
                      fontFamily="DM Sans, sans-serif"
                    >
                      ORIGIN
                    </text>
                  )}

                  {showLabels && result && cell.role === 'reuse' && hexConfig.hexSize >= 23 && (
                    <text
                      x={cell.x}
                      y={cell.y + 13}
                      textAnchor="middle"
                      fill="#EDE9FE"
                      fontSize={6.5}
                      fontWeight={600}
                      fontFamily="DM Sans, sans-serif"
                    >
                      REUSE
                    </text>
                  )}
                </g>
              );
            })}

            {/* Geometric Distance Vectors (D and R) */}
            {result && showVectors && (
              <g pointerEvents="none">
                {/* Cell Radius vector R from center (0,0) to upper-left vertex */}
                {(() => {
                  const vx = hexConfig.hexSize * Math.cos((-150 * Math.PI) / 180);
                  const vy = hexConfig.hexSize * Math.sin((-150 * Math.PI) / 180);
                  return (
                    <g>
                      <line
                        x1={0}
                        y1={0}
                        x2={vx}
                        y2={vy}
                        stroke="#FFFFFF"
                        strokeWidth={1.8}
                      />
                      <rect
                        x={vx - 44}
                        y={vy - 20}
                        width={54}
                        height={17}
                        rx={4}
                        fill="#0F172A"
                        fillOpacity={0.86}
                      />
                      <text
                        x={vx - 17}
                        y={vy - 8.5}
                        textAnchor="middle"
                        fill="#FFFFFF"
                        fontSize={8.5}
                        fontWeight={600}
                        fontFamily="JetBrains Mono, monospace"
                      >
                        R={formatInputEcho(result.radius)}km
                      </text>
                    </g>
                  );
                })()}

                {/* Reuse Distance vector D from origin to first-tier reuse cell */}
                {primaryTarget ? (
                  <g>
                    <line
                      x1={0}
                      y1={0}
                      x2={primaryTarget.x * 0.92}
                      y2={primaryTarget.y * 0.92}
                      stroke="#5B21B6"
                      strokeWidth={2.2}
                      strokeDasharray="5 3"
                      markerEnd="url(#reuseArrow)"
                    />
                    {(() => {
                      const mx = primaryTarget.x * 0.54;
                      const my = primaryTarget.y * 0.54;
                      const labelText = `D = ${formatNumber(result.reuseDistance)} km`;
                      const boxWidth = Math.max(82, labelText.length * 6.2 + 12);
                      return (
                        <g>
                          <rect
                            x={mx - boxWidth / 2}
                            y={my - 11}
                            width={boxWidth}
                            height={20}
                            rx={5}
                            fill="#FFFFFF"
                            stroke="#7C3AED"
                            strokeWidth={1.25}
                          />
                          <text
                            x={mx}
                            y={my + 2.5}
                            textAnchor="middle"
                            fill="#5B21B6"
                            fontSize={9.5}
                            fontWeight={700}
                            fontFamily="JetBrains Mono, monospace"
                          >
                            {labelText}
                          </text>
                        </g>
                      );
                    })()}
                  </g>
                ) : (
                  (() => {
                    const ringR = Math.min(half - 18, hexConfig.hexSize * result.reuseRatio);
                    const angle = -Math.PI / 5;
                    const tx = ringR * Math.cos(angle);
                    const ty = ringR * Math.sin(angle);
                    const labelText = `D = ${formatNumber(result.reuseDistance)} km`;
                    const boxWidth = Math.max(82, labelText.length * 6.2 + 12);
                    return (
                      <g>
                        <line
                          x1={0}
                          y1={0}
                          x2={tx}
                          y2={ty}
                          stroke="#5B21B6"
                          strokeWidth={2.2}
                          strokeDasharray="5 3"
                          markerEnd="url(#reuseArrow)"
                        />
                        <rect
                          x={tx * 0.55 - boxWidth / 2}
                          y={ty * 0.55 - 11}
                          width={boxWidth}
                          height={20}
                          rx={5}
                          fill="#FFFFFF"
                          stroke="#7C3AED"
                          strokeWidth={1.25}
                        />
                        <text
                          x={tx * 0.55}
                          y={ty * 0.55 + 2.5}
                          textAnchor="middle"
                          fill="#5B21B6"
                          fontSize={9.5}
                          fontWeight={700}
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {labelText}
                        </text>
                      </g>
                    );
                  })()
                )}
              </g>
            )}
          </svg>
        </div>
      </div>

      {/* Legend & Interactive Cell Inspector */}
      <div className="space-y-3 pt-2">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-sm bg-blue-600 border border-blue-800 inline-block shrink-0" />
            <span>Central Cell (F1 Origin)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-sm bg-purple-600 border border-purple-800 inline-block shrink-0" />
            <span>Frequency-Reuse Cells (F1)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-sm bg-blue-50 border border-blue-300 inline-block shrink-0" />
            <span>Central Cluster (F2–FN)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-4 border-t-2 border-dashed border-purple-700 inline-block shrink-0" />
            <span>Reuse Distance (D)</span>
          </div>
        </div>

        <div className="pt-3 border-t border-slate-200 flex items-start sm:items-center justify-between gap-3 text-xs text-slate-600">
          {result && selectedCell ? (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-slate-900">
                {selectedCell.label || 'Cell'} ({selectedCell.q}, {selectedCell.r})
              </span>
              <span aria-hidden="true">·</span>
              <span>{roleDescription(selectedCell.role)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums text-purple-700 font-medium">
                {selectedCell.role === 'center'
                  ? '0.00 km from origin'
                  : `${formatNumber(inspectedDistanceKm ?? 0)} km from origin`}
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-500">
              <Radio className="w-3.5 h-3.5 text-blue-600 shrink-0" aria-hidden="true" />
              <span>
                {result
                  ? 'Click any hexagon in the diagram to inspect its channel group and distance from the central cell.'
                  : 'Diagram resets to neutral view until inputs are calculated.'}
              </span>
            </div>
          )}

          {selectedCell && (
            <button
              type="button"
              onClick={() => setSelectedCell(null)}
              className="text-slate-500 hover:text-slate-900 underline shrink-0 cursor-pointer"
            >
              Clear selection
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
