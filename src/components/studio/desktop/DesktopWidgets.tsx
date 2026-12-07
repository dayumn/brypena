"use client";

import { Cloud, CloudRain, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

interface ManilaTimeParts {
  hours12: number;
  minutes: number;
  seconds: number;
  isNight: boolean;
}

function getManilaTimeParts(now: Date): ManilaTimeParts {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const parts = formatter.formatToParts(now);
  const h24 = Number(parts.find((p) => p.type === "hour")?.value ?? 19);
  const m = Number(parts.find((p) => p.type === "minute")?.value ?? 30);
  const s = Number(parts.find((p) => p.type === "second")?.value ?? 0);
  return {
    hours12: h24 % 12,
    minutes: m,
    seconds: s,
    isNight: h24 >= 18 || h24 < 6,
  };
}

/**
 * Borderless Apple Liquid Glass Analog Clock widget locked smoothly to Manila / Los Baños time.
 */
export function AnalogClockWidget({
  compact = false,
  isDark = false,
}: {
  compact?: boolean;
  isDark?: boolean;
}) {
  const [time, setTime] = useState<ManilaTimeParts | null>(null);

  useEffect(() => {
    const sync = () => setTime(getManilaTimeParts(new Date()));
    const initRaf = requestAnimationFrame(sync);
    const interval = window.setInterval(sync, 1000);
    return () => {
      cancelAnimationFrame(initRaf);
      window.clearInterval(interval);
    };
  }, []);

  const hourDeg = time ? time.hours12 * 30 + time.minutes * 0.5 : 225;
  const minDeg = time ? time.minutes * 6 + time.seconds * 0.1 : 180;
  const secDeg = time ? time.seconds * 6 : 90;

  const inkStrong = isDark ? "#FAF6EE" : "#171614";
  const tickColor = isDark ? "rgba(250,246,238,0.42)" : "rgba(23,22,20,0.34)";
  const accentHand = isDark ? "#E59C68" : "#C26D3A";

  return (
    <div
      data-testid="clock-widget"
      aria-label="Manila time clock widget"
      className={`liquid-glass-widget relative flex shrink-0 items-center justify-center rounded-[22px] ${
        compact ? "h-[84px] w-[84px]" : "h-[100px] w-[100px]"
      }`}
    >
      <svg viewBox="0 0 100 100" className="h-[88%] w-[88%]">
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = i * 30;
          const major = i % 3 === 0;
          return (
            <line
              key={i}
              x1="50"
              y1={major ? "7" : "9"}
              x2="50"
              y2={major ? "13.5" : "12"}
              stroke={tickColor}
              strokeWidth={major ? "1.6" : "1"}
              strokeLinecap="round"
              transform={`rotate(${angle} 50 50)`}
            />
          );
        })}

        <text x="50" y="26.5" textAnchor="middle" fill={inkStrong} fontSize="13" fontWeight="600">
          12
        </text>
        <text x="77" y="54" textAnchor="middle" fill={inkStrong} fontSize="13" fontWeight="600">
          3
        </text>
        <text x="50" y="82" textAnchor="middle" fill={inkStrong} fontSize="13" fontWeight="600">
          6
        </text>
        <text x="23" y="54" textAnchor="middle" fill={inkStrong} fontSize="13" fontWeight="600">
          9
        </text>

        <line
          x1="50"
          y1="50"
          x2="50"
          y2="29"
          stroke={inkStrong}
          strokeWidth="2.8"
          strokeLinecap="round"
          transform={`rotate(${hourDeg} 50 50)`}
        />

        <line
          x1="50"
          y1="50"
          x2="50"
          y2="19"
          stroke={inkStrong}
          strokeWidth="2.1"
          strokeLinecap="round"
          transform={`rotate(${minDeg} 50 50)`}
        />

        <line
          x1="50"
          y1="56"
          x2="50"
          y2="16"
          stroke={accentHand}
          strokeWidth="1.2"
          strokeLinecap="round"
          transform={`rotate(${secDeg} 50 50)`}
        />
        <circle cx="50" cy="50" r="2.6" fill={accentHand} />
      </svg>
    </div>
  );
}

interface WeatherSnapshot {
  temp: number;
  high: number;
  low: number;
  label: string;
  kind: "clear-day" | "clear-night" | "cloudy" | "rain";
  hourly: Array<{ label: string; temp: number; kind: "clear" | "cloudy" | "rain" }>;
}

const DEFAULT_WEATHER: WeatherSnapshot = {
  temp: 26,
  high: 31,
  low: 24,
  label: "Clear Sky",
  kind: "clear-night",
  hourly: [
    { label: "9PM", temp: 26, kind: "clear" },
    { label: "10PM", temp: 26, kind: "cloudy" },
    { label: "11PM", temp: 26, kind: "cloudy" },
    { label: "12AM", temp: 25, kind: "clear" },
  ],
};

function WeatherMiniGlyph({
  kind,
  isDark,
}: {
  kind: "clear" | "cloudy" | "rain" | "clear-day" | "clear-night";
  isDark: boolean;
}) {
  if (kind === "rain") return <CloudRain className="h-3 w-3 text-[#4F91E8]" aria-hidden="true" />;
  if (kind === "cloudy") {
    return (
      <Cloud
        className={`h-3 w-3 ${isDark ? "text-[#DDD5C7]" : "text-[#5E5A54]"}`}
        aria-hidden="true"
      />
    );
  }
  if (kind === "clear-day") return <Sun className="h-3 w-3 text-[#D98B1C]" aria-hidden="true" />;
  return (
    <Moon
      className={`h-3 w-3 ${isDark ? "text-[#E9DFC9]" : "text-[#6D5A3E]"}`}
      aria-hidden="true"
    />
  );
}

/**
 * Borderless Apple Liquid Glass Weather widget for Los Baños (silently refreshes from Open-Meteo).
 */
export function WeatherWidget({
  compact = false,
  isDark = false,
}: {
  compact?: boolean;
  isDark?: boolean;
}) {
  const [weather, setWeather] = useState<WeatherSnapshot>(DEFAULT_WEATHER);

  useEffect(() => {
    const controller = new AbortController();
    fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=14.1699&longitude=121.2441&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=Asia%2FManila&forecast_days=1",
      { signal: controller.signal }
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.current) return;
        const code = Number(data.current.weather_code ?? 1);
        const isDay = Number(data.current.is_day ?? 1) === 1;
        const kind: WeatherSnapshot["kind"] =
          code >= 51 ? "rain" : code >= 2 ? "cloudy" : isDay ? "clear-day" : "clear-night";
        const label =
          code >= 51 ? "Light Rain" : code >= 3 ? "Overcast" : code >= 1 ? "Mostly Clear" : "Clear Sky";

        const startIdx = Math.max(0, new Date().getHours() + 1);
        const hourlyTimes: string[] = data.hourly?.time ?? [];
        const hourlyTemps: number[] = data.hourly?.temperature_2m ?? [];
        const hourlyCodes: number[] = data.hourly?.weather_code ?? [];
        const nextHours = [0, 1, 2, 3]
          .map((offset) => {
            const idx = Math.min(hourlyTemps.length - 1, startIdx + offset);
            const rawIso = hourlyTimes[idx];
            const hourNum = rawIso ? Number(rawIso.slice(11, 13)) : (startIdx + offset) % 24;
            const label12 = `${hourNum % 12 || 12}${hourNum >= 12 ? "PM" : "AM"}`;
            const c = Number(hourlyCodes[idx] ?? 1);
            return {
              label: label12,
              temp: Math.round(hourlyTemps[idx] ?? data.current.temperature_2m),
              kind: (c >= 51 ? "rain" : c >= 2 ? "cloudy" : "clear") as "clear" | "cloudy" | "rain",
            };
          })
          .filter((item) => !Number.isNaN(item.temp));

        setWeather({
          temp: Math.round(data.current.temperature_2m),
          high: Math.round(data.daily?.temperature_2m_max?.[0] ?? 31),
          low: Math.round(data.daily?.temperature_2m_min?.[0] ?? 24),
          label,
          kind,
          hourly: nextHours.length === 4 ? nextHours : DEFAULT_WEATHER.hourly,
        });
      })
      .catch(() => undefined);

    return () => controller.abort();
  }, []);

  const primaryText = isDark ? "text-[#FAF6EE]" : "text-[#171614]";
  const secondaryText = isDark ? "text-[#DDD5C7]" : "text-[#4A4640]";
  const mutedText = isDark ? "text-[#ABA397]" : "text-[#6D675F]";
  const hairlineClass = isDark ? "border-white/10" : "border-[#171614]/10";

  return (
    <div
      data-testid="weather-widget"
      aria-label="Los Baños weather widget"
      className={`liquid-glass-widget flex flex-1 flex-col justify-between rounded-[22px] ${
        compact ? "h-[84px] px-3 py-2" : "h-[100px] px-4 py-2.5"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 leading-none">
          <p className={`truncate text-[12px] font-medium tracking-[-0.01em] ${secondaryText}`}>
            Los Baños
          </p>
          <p
            className={`font-light tracking-[-0.04em] ${primaryText} ${
              compact ? "mt-0.5 text-[22px]" : "mt-0.5 text-[28px]"
            }`}
          >
            {weather.temp}°
          </p>
        </div>

        <div className="text-right leading-tight">
          <div className="flex items-center justify-end gap-1">
            <WeatherMiniGlyph kind={weather.kind} isDark={isDark} />
            <span className={`text-[11.5px] font-medium ${primaryText}`}>{weather.label}</span>
          </div>
          <p className={`mt-0.5 font-mono-archival text-[11px] ${mutedText}`}>
            H:{weather.high}° L:{weather.low}°
          </p>
        </div>
      </div>

      <div className={`grid grid-cols-4 gap-0.5 border-t ${hairlineClass} pt-1 text-center`}>
        {weather.hourly.map((slot) => (
          <div key={slot.label} className="flex items-center justify-center gap-0.5">
            <span className={`font-mono-archival text-[10.5px] sm:text-[11px] ${mutedText}`}>
              {slot.label}
            </span>
            <span className={`font-mono-archival text-[10.5px] font-medium sm:text-[11px] ${primaryText}`}>
              {slot.temp}°
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
