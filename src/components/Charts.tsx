import { formatEUR } from '../utils/format';

export interface DonutSlice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  centerTitle: string;
  centerValue: string;
}

/** Gráfico circular (anel) em SVG puro, sem dependências. */
export function DonutChart({ slices, centerTitle, centerValue }: DonutChartProps) {
  const size = 200;
  const stroke = 28;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = slices.reduce((sum, s) => sum + s.value, 0);

  let offset = 0;

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-48 w-48"
      role="img"
      aria-label={`${centerTitle}: ${centerValue}`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth={stroke}
      />
      {total > 0 &&
        slices
          .filter((s) => s.value > 0)
          .map((slice) => {
            const length = (slice.value / total) * circumference;
            const gap = slices.filter((s) => s.value > 0).length > 1 ? 2 : 0;
            const el = (
              <circle
                key={slice.label}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={stroke}
                strokeDasharray={`${Math.max(length - gap, 0)} ${circumference}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
              >
                <title>{`${slice.label}: ${formatEUR(slice.value)}`}</title>
              </circle>
            );
            offset += length;
            return el;
          })}
      <text
        x="50%"
        y="45%"
        textAnchor="middle"
        className="fill-slate-400"
        style={{ fontSize: 12, fontWeight: 500 }}
      >
        {centerTitle}
      </text>
      <text
        x="50%"
        y="58%"
        textAnchor="middle"
        className="fill-slate-50"
        style={{ fontSize: 20, fontWeight: 700 }}
      >
        {centerValue}
      </text>
    </svg>
  );
}

export interface BarDatum {
  label: string;
  value: number;
  highlight?: boolean;
}

interface BarChartProps {
  data: BarDatum[];
  onSelect?: (index: number) => void;
}

/** Gráfico de barras verticais em HTML/CSS. */
export function BarChart({ data, onSelect }: BarChartProps) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="flex h-40 items-end gap-1.5">
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        return (
          <button
            key={d.label}
            type="button"
            onClick={() => onSelect?.(i)}
            title={`${d.label}: ${formatEUR(d.value)}`}
            className="group flex h-full flex-1 flex-col items-center justify-end gap-1"
          >
            <div className="flex w-full flex-1 items-end">
              <div
                className={`w-full rounded-t-md transition ${
                  d.highlight
                    ? 'bg-cobalt'
                    : 'bg-cobalt/35 group-hover:bg-cobalt/60'
                }`}
                style={{ height: `${d.value > 0 ? Math.max(pct, 3) : 0}%` }}
              />
            </div>
            <span
              className={`text-[10px] ${
                d.highlight ? 'font-bold text-cobalt' : 'text-slate-400'
              }`}
            >
              {d.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
