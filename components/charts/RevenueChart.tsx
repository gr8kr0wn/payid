"use client";

import React from "react";
import { formatUnits } from "viem";
import { TUSD8_DECIMALS } from "@/lib/blockchain/aevum";
import { formatTUSD8 } from "@/lib/utils/token";

interface RevenuePoint {
  dateKey: string;
  label: string;
  amount: bigint;
}

interface RevenueChartProps {
  data: RevenuePoint[];
  range: 7 | 30 | 90;
  onRangeChange: (r: 7 | 30 | 90) => void;
}

export function RevenueChart({
  data,
  range,
  onRangeChange,
}: RevenueChartProps) {
  const hasRevenue = data.some((d) => d.amount > 0n);
  const numericValues = data.map((d) =>
    Number(formatUnits(d.amount, TUSD8_DECIMALS))
  );
  const maxVal = Math.max(...numericValues, 1);

  const width = 560;
  const height = 180;
  const padX = 16;
  const padY = 20;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = data.map((d, i) => {
    const x =
      data.length > 1
        ? padX + (i / (data.length - 1)) * innerW
        : padX + innerW / 2;
    const val = numericValues[i];
    const y = padY + innerH - (val / maxVal) * innerH;
    return { x, y, ...d };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(
          height - padY
        ).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : "";

  const peakPoint = points.reduce(
    (best, cur) => (cur.amount > best.amount ? cur : best),
    points[0] ?? { x: padX, y: height - padY, label: "", amount: 0n, dateKey: "" }
  );

  // Sample up to 7 x-axis labels so long ranges stay readable
  const step = Math.max(1, Math.floor(points.length / 6));
  const xLabels = points.filter((_, idx) => idx % step === 0 || idx === points.length - 1);

  return (
    <div className="rounded-2xl border border-[#1B3029] bg-[#0D1714] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-base font-bold text-[#F5F7F6]">
            Revenue Overview
          </h2>
          <p className="text-xs text-[#99A6A0]">
            On-chain tUSD8 settled over the last {range} days
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-[#1B3029] bg-[#050807] p-1 text-xs">
          {([7, 30, 90] as const).map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRangeChange(r)}
              className={`rounded-lg px-2.5 py-1 font-medium transition ${
                range === r
                  ? "bg-[#00D997] text-[#050807]"
                  : "text-[#99A6A0] hover:text-[#F5F7F6]"
              }`}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      {!hasRevenue ? (
        <div className="mt-6 flex h-44 flex-col items-center justify-center rounded-xl border border-dashed border-[#1B3029] bg-[#0B1210]/60 text-center px-4">
          <p className="text-sm font-medium text-[#F5F7F6]">
            No settled revenue in the last {range} days
          </p>
          <p className="mt-1 text-xs text-[#99A6A0]">
            Create and share an invoice—once paid on Aevum Testnet, revenue appears here.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          <div className="relative">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-44 overflow-visible"
              role="img"
              aria-label="Revenue Overview Chart"
            >
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00D997" stopOpacity="0.32" />
                  <stop offset="100%" stopColor="#00D997" stopOpacity="0" />
                </linearGradient>
              </defs>

              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padY + innerH * (1 - frac);
                return (
                  <line
                    key={frac}
                    x1={padX}
                    y1={y}
                    x2={width - padX}
                    y2={y}
                    stroke="#1B3029"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#revGrad)" />}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#00D997"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
              )}

              {peakPoint.amount > 0n && (
                <g>
                  <circle
                    cx={peakPoint.x}
                    cy={peakPoint.y}
                    r="5"
                    fill="#20E6A0"
                    stroke="#050807"
                    strokeWidth="2"
                  />
                  <rect
                    x={Math.min(Math.max(peakPoint.x - 42, 8), width - 92)}
                    y={Math.max(peakPoint.y - 28, 2)}
                    width="84"
                    height="20"
                    rx="6"
                    fill="#050807"
                    stroke="#1B3029"
                  />
                  <text
                    x={Math.min(Math.max(peakPoint.x, 50), width - 50)}
                    y={Math.max(peakPoint.y - 15, 15)}
                    textAnchor="middle"
                    fill="#F5F7F6"
                    fontSize="10"
                    fontWeight="600"
                  >
                    {formatTUSD8(peakPoint.amount)}
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-[#99A6A0]">
            {xLabels.map((item) => (
              <span key={item.dateKey}>{item.label}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
