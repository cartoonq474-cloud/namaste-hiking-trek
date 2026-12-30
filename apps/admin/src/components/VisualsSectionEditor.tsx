import { useMemo, useRef, useState } from 'react';
import type { ItineraryDayItem, MediaOption } from './TrekPackageStudio';
import {
  ALTITUDE_PROFILES,
  AltitudePoint,
  WEATHER_AVERAGE_TITLES,
  WEATHER_DAILY,
  WEATHER_DEFAULT_DAILY,
  WEATHER_DEFAULT_MONTHLY,
  WEATHER_MONTH_OFFSETS,
  WEATHER_MONTHLY,
} from '../lib/visualizerPresets';
import { RichTextarea } from './ui/RichTextEditor';

export const DEFAULT_ALTITUDE_INTRO =
  'Interactive elevation map showing daily gain and acclimatization stopping points. Switch units below to convert between meters (m) and feet (ft).';

export const DEFAULT_WEATHER_INTRO =
  'Find out the temperature ranges you will experience along the trail. Toggle between daily variation and monthly averages, and switch units below to convert between Celsius (°C) and Fahrenheit (°F).';

interface VisualsSectionEditorProps {
  trekTitle: string;
  startPoint: string;
  endPoint: string;
  altitudeKey: string;
  onAltitudeKeyChange: (val: string) => void;
  weatherKey: string;
  onWeatherKeyChange: (val: string) => void;
  altitudeTitle: string;
  onAltitudeTitleChange: (val: string) => void;
  altitudeIntro: string;
  onAltitudeIntroChange: (val: string) => void;
  altitudeRouteInfo: string;
  onAltitudeRouteInfoChange: (val: string) => void;
  weatherTitle: string;
  onWeatherTitleChange: (val: string) => void;
  weatherIntro: string;
  onWeatherIntroChange: (val: string) => void;
  mapTitle: string;
  onMapTitleChange: (val: string) => void;
  mapImageSrc: string;
  onMapImageSrcChange: (val: string) => void;
  mapImageAlt: string;
  onMapImageAltChange: (val: string) => void;
  itineraries: ItineraryDayItem[];
  galleryUrls: Array<{ src: string; alt: string }>;
  mediaItems: MediaOption[];
  resolvePreviewSrc: (src: string) => string;
}

interface Coord {
  x: number;
  y: number;
}

function sanitizeSvgId(raw: string): string {
  const cleaned = String(raw || 'default')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'default';
}

function wrapSpotLabel(label: string, maxCharsPerLine = 16, maxLines = 2): string[] {
  const words = String(label || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxCharsPerLine || !current) {
      current = candidate;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  const usedWords = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const remaining = words.slice(usedWords).join(' ');
  if (remaining) {
    if (lines.length < maxLines) {
      lines.push(remaining.length > maxCharsPerLine + 4 ? `${remaining.slice(0, maxCharsPerLine + 1).trimEnd()}…` : remaining);
    }
  } else if (current) {
    lines.push(current);
  }
  return lines.slice(0, maxLines);
}

function computeAltitudeGridTicks(minAlt: number, maxAlt: number, isFeet: boolean): { niceMin: number; niceMax: number; ticks: number[] } {
  const range = Math.max(1, maxAlt - minAlt);
  const candidateSteps = isFeet
    ? [200, 250, 500, 1000, 2000, 2500, 5000]
    : [100, 200, 250, 400, 500, 1000, 1500, 2000];
  let step = candidateSteps[candidateSteps.length - 1];
  for (const s of candidateSteps) {
    const count = Math.floor(range / s);
    if (count >= 2 && count <= 5) {
      step = s;
      break;
    }
  }
  const niceMin = Math.max(0, Math.floor(minAlt / step) * step);
  const niceMax = Math.ceil(maxAlt / step) * step;
  const ticks: number[] = [];
  for (let v = niceMin; v <= niceMax; v += step) {
    ticks.push(v);
  }
  return { niceMin, niceMax, ticks };
}

function extractCleanItinerarySpot(d: ItineraryDayItem): string {
  const rawOvernight = (d.overnight || '').trim();
  if (rawOvernight) {
    return rawOvernight
      .replace(/\s*\([^)]*\)/g, '')
      .replace(/\s*[-–—]\s*.*$/, '')
      .trim()
      .slice(0, 28);
  }
  const cleaned = (d.title || `Day ${d.dayNumber}`)
    .replace(/^(?:Day\s+\d+\s*:\s*)/i, '')
    .replace(/^(?:Arrival in|Arrive in|Fly or Drive from .+?\s+to|Fly from .+?\s+to|Drive from .+?\s+to|Return to|Trek from .+?\s+to|Drive to|Trek to|Descend to|Summit)\s+/i, '')
    .split('&')[0]
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s+via\s+.*/i, '')
    .replace(/\s+(?:UNESCO\s+Sightseeing|Sightseeing|Tour|Transfer|Departure|Welcome|Exploration)$/i, '')
    .trim();
  if (!cleaned) return `Day ${d.dayNumber}`;
  if (cleaned.length <= 26) return cleaned;
  return cleaned.slice(0, 26).replace(/\s+\S*$/, '').trim() || cleaned.slice(0, 26).trim();
}

function getSplinePath(points: Coord[], includeM = true): string {
  if (points.length === 0) return '';
  let d = includeM ? `M ${points[0].x},${points[0].y}` : `L ${points[0].x},${points[0].y}`;
  if (points.length === 1) return d;

  const tension = 0.22;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] || points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] || p2;

    const minY = Math.min(p1.y, p2.y);
    const maxY = Math.max(p1.y, p2.y);
    const clampY = (y: number) => Math.max(minY, Math.min(maxY, y));

    const cpX1 = p1.x + (p2.x - p0.x) * tension;
    const cpY1 = clampY(p1.y + (p2.y - p0.y) * tension);
    const cpX2 = p2.x - (p3.x - p1.x) * tension;
    const cpY2 = clampY(p2.y - (p3.y - p1.y) * tension);

    d += ` C ${cpX1.toFixed(2)},${cpY1.toFixed(2)} ${cpX2.toFixed(2)},${cpY2.toFixed(2)} ${p2.x.toFixed(2)},${p2.y.toFixed(2)}`;
  }
  return d;
}

function buildRouteSummaryFromItinerary(
  itineraries: ItineraryDayItem[],
  startPoint: string,
  endPoint: string
): string {
  const altDays = itineraries.filter(
    (d) => d.maxAltitudeM !== null && d.maxAltitudeM !== undefined && !Number.isNaN(Number(d.maxAltitudeM))
  );
  if (altDays.length === 0) {
    const start = startPoint.trim() || 'Kathmandu';
    const end = endPoint.trim() || start;
    return `Beginning from ${start}, this Himalayan route progresses steadily through acclimatization stages before returning cleanly to ${end}.`;
  }

  let peakDay = altDays[0];
  for (const d of altDays) {
    if (Number(d.maxAltitudeM) > Number(peakDay.maxAltitudeM)) {
      peakDay = d;
    }
  }

  const stops: string[] = [];
  for (const d of altDays) {
    const label = (d.overnight || d.title || `Day ${d.dayNumber}`).trim();
    const alt = `${Number(d.maxAltitudeM).toLocaleString('en-US')} m`;
    const entry = `${label} (${alt})`;
    if (stops[stops.length - 1] !== entry) {
      stops.push(entry);
    }
  }

  const peakName = (peakDay.overnight || peakDay.title || `Day ${peakDay.dayNumber}`).trim();
  const peakAlt = `${Number(peakDay.maxAltitudeM).toLocaleString('en-US')} m`;
  const condensed = stops.length > 6 ? [...stops.slice(0, 4), ...stops.slice(-2)] : stops;

  return `Following initial trailhead preparation, the route ascends via ${condensed.join(', ')}, reaching a maximum elevation at ${peakName} (${peakAlt}) before descending cleanly back to ${endPoint.trim() || 'Kathmandu'}.`;
}

export function VisualsSectionEditor({
  trekTitle,
  startPoint,
  endPoint,
  altitudeKey,
  onAltitudeKeyChange,
  weatherKey,
  onWeatherKeyChange,
  altitudeTitle,
  onAltitudeTitleChange,
  altitudeIntro,
  onAltitudeIntroChange,
  altitudeRouteInfo,
  onAltitudeRouteInfoChange,
  weatherTitle,
  onWeatherTitleChange,
  weatherIntro,
  onWeatherIntroChange,
  mapTitle,
  onMapTitleChange,
  mapImageSrc,
  onMapImageSrcChange,
  mapImageAlt,
  onMapImageAltChange,
  itineraries,
  galleryUrls,
  mediaItems,
  resolvePreviewSrc,
}: VisualsSectionEditorProps) {
  const [altUnit, setAltUnit] = useState<'m' | 'ft'>('m');
  const [altDataSource, setAltDataSource] = useState<'auto' | 'preset' | 'itinerary'>('auto');
  const [weatherTab, setWeatherTab] = useState<'daily' | 'monthly'>('daily');
  const [tempUnit, setTempUnit] = useState<'c' | 'f'>('c');
  const [selectedMonth, setSelectedMonth] = useState<string>('January');
  const [showMapMediaPicker, setShowMapMediaPicker] = useState<boolean>(false);
  const [mapImgBroken, setMapImgBroken] = useState<boolean>(false);

  const altSvgRef = useRef<SVGSVGElement | null>(null);

  const cleanTitle = trekTitle.trim() || 'Langtang Valley Trek';
  const trimmedAltKey = altitudeKey.trim();
  const trimmedWeatherKey = weatherKey.trim();

  const altitudePresetOptions = useMemo(() => {
    const seen = new Set<string>();
    return Object.entries(ALTITUDE_PROFILES)
      .filter(([key]) => {
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .map(([key, profile]) => {
        const peakM = Math.max(...profile.points.map((p) => p.altitudeM));
        return {
          key,
          name: profile.name,
          count: profile.points.length,
          peakM,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  const weatherPresetOptions = useMemo(() => {
    const keys = Array.from(
      new Set([...Object.keys(WEATHER_MONTHLY), ...Object.keys(WEATHER_DAILY)])
    ).sort();
    return keys.map((key) => ({
      key,
      label: WEATHER_AVERAGE_TITLES[key] || key,
      dailyCount: (WEATHER_DAILY[key] || []).length,
    }));
  }, []);

  const itineraryPoints = useMemo<AltitudePoint[]>(() => {
    return itineraries
      .filter((d) => d.maxAltitudeM !== null && d.maxAltitudeM !== undefined && !Number.isNaN(Number(d.maxAltitudeM)))
      .map((d) => ({
        day: `Day ${d.dayNumber}`,
        spot: extractCleanItinerarySpot(d),
        altitudeM: Number(d.maxAltitudeM),
      }));
  }, [itineraries]);

  const matchedAltPreset = trimmedAltKey ? ALTITUDE_PROFILES[trimmedAltKey] : undefined;
  const useItineraryForAlt =
    altDataSource === 'itinerary' ||
    (altDataSource === 'auto' && !matchedAltPreset && itineraryPoints.length > 0);

  const activeAltPoints: AltitudePoint[] = useMemo(() => {
    if (useItineraryForAlt && itineraryPoints.length > 0) return itineraryPoints;
    if (matchedAltPreset) return matchedAltPreset.points;
    if (itineraryPoints.length > 0) return itineraryPoints;
    return ALTITUDE_PROFILES.langtang?.points || [];
  }, [useItineraryForAlt, itineraryPoints, matchedAltPreset]);

  // Altitude SVG calculations (mirroring js/altitude-visualizer.js)
  const altChart = useMemo(() => {
    const isFeet = altUnit === 'ft';
    const unitLabel = isFeet ? 'ft' : 'm';
    const converted = activeAltPoints.map((p) => ({
      ...p,
      displayAlt: isFeet ? p.altitudeFt || Math.round(p.altitudeM * 3.28084) : p.altitudeM,
    }));

    const isSparse = converted.length <= 7;
    const width = 820;
    const height = isSparse ? 350 : 385;
    const paddingLeft = 82;
    const paddingRight = isSparse ? 64 : 44;
    const paddingTop = 50;
    const paddingBottom = isSparse ? 82 : 138;
    const plotLeft = paddingLeft + 24;
    const plotRight = width - paddingRight;
    const baseLineY = height - paddingBottom;
    const gridRightX = width - (isSparse ? 24 : 20);

    const rawMax = Math.max(...converted.map((p) => p.displayAlt));
    const rawMin = Math.min(...converted.map((p) => p.displayAlt));
    const rawSpan = Math.max(isFeet ? 300 : 100, rawMax - rawMin);
    const padTopVal = rawSpan * 0.16;
    const padBottomVal = Math.max(isFeet ? 250 : 80, rawSpan * 0.12);
    const { niceMin, niceMax, ticks } = computeAltitudeGridTicks(
      Math.max(0, rawMin - padBottomVal),
      rawMax + padTopVal,
      isFeet
    );

    const getX = (index: number) =>
      plotLeft + (index / Math.max(1, converted.length - 1)) * (plotRight - plotLeft);
    const getY = (alt: number) =>
      baseLineY - ((alt - niceMin) / Math.max(1, niceMax - niceMin)) * (baseLineY - paddingTop);

    const coords = converted.map((p, i) => ({ x: getX(i), y: getY(p.displayAlt) }));
    const pathCoords = getSplinePath(coords, true);
    const areaCoords =
      converted.length > 0
        ? `${pathCoords} L ${getX(converted.length - 1).toFixed(2)},${baseLineY} L ${getX(0).toFixed(2)},${baseLineY} Z`
        : '';

    const gradId = `adminAltGrad-${sanitizeSvgId(trimmedAltKey || 'default')}`;
    const peakM = Math.max(...activeAltPoints.map((p) => p.altitudeM));
    const minM = Math.min(...activeAltPoints.map((p) => p.altitudeM));

    return {
      width,
      height,
      paddingLeft,
      paddingRight,
      paddingBottom,
      baseLineY,
      gridRightX,
      isSparse,
      niceMin,
      ticks,
      gradId,
      unitLabel,
      converted,
      coords,
      pathCoords,
      areaCoords,
      getX,
      getY,
      peakM,
      minM,
      minDisplay: rawMin,
      maxDisplay: rawMax,
    };
  }, [activeAltPoints, altUnit, trimmedAltKey]);

  // Weather SVG calculations (mirroring js/weather-visualizer.js)
  const matchedMonthly = trimmedWeatherKey ? WEATHER_MONTHLY[trimmedWeatherKey] : undefined;
  const matchedDaily = trimmedWeatherKey ? WEATHER_DAILY[trimmedWeatherKey] : undefined;
  const weatherTitleLabel =
    (trimmedWeatherKey && WEATHER_AVERAGE_TITLES[trimmedWeatherKey]) || `${cleanTitle} Averages`;

  const weatherChart = useMemo(() => {
    const isDaily = weatherTab === 'daily';
    const isFahrenheit = tempUnit === 'f';
    const monthlySource = matchedMonthly || WEATHER_DEFAULT_MONTHLY;
    const dailySource = matchedDaily || WEATHER_DEFAULT_DAILY;
    const offset = WEATHER_MONTH_OFFSETS[selectedMonth] || 0;

    const points = isDaily
      ? dailySource.map((d) => ({
          label: d.label,
          min: d.min + offset,
          max: d.max + offset,
        }))
      : monthlySource.map((m) => ({
          label: m.name,
          min: m.min,
          max: m.max,
        }));

    const width = isDaily ? 1140 : 800;
    const height = 300;
    const paddingLeft = isDaily ? 120 : 60;
    const paddingRight = 52;
    const paddingTop = 50;
    const paddingBottom = 60;

    const allVals = points.flatMap((p) => [p.min, p.max]);
    const maxVal = Math.max(...allVals) + 5;
    const minVal = Math.min(...allVals) - 5;

    const getX = (index: number) =>
      paddingLeft + (index / Math.max(1, points.length - 1)) * (width - paddingLeft - paddingRight);
    const getY = (val: number) =>
      height - paddingBottom - ((val - minVal) / Math.max(1, maxVal - minVal)) * (height - paddingTop - paddingBottom);

    const colorTheme = isDaily ? '#00a8ff' : '#f59e0b';
    const fillOpacity = isDaily ? '0.15' : '0.12';

    const maxCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.max) }));
    const minCoords = points.map((p, i) => ({ x: getX(i), y: getY(p.min) }));
    const maxSpline = getSplinePath(maxCoords, true);
    const minSpline = getSplinePath(minCoords, true);
    const minSplineReversed = getSplinePath([...minCoords].reverse(), false);

    const areaCoords = isDaily
      ? `${maxSpline} ${minSplineReversed} Z`
      : `${maxSpline} L ${getX(points.length - 1)},${height - paddingBottom} L ${getX(0)},${height - paddingBottom} Z`;

    const gridLines: number[] = [];
    const step = isFahrenheit ? 20 : 10;
    const startGrid = Math.ceil(minVal / step) * step;
    const endGrid = Math.floor(maxVal / step) * step;
    for (let val = startGrid; val <= endGrid; val += step) {
      gridLines.push(val);
    }

    const formatTemp = (c: number) => (isFahrenheit ? `${Math.floor((c * 9) / 5 + 32)}°F` : `${c}°C`);

    return {
      isDaily,
      isFahrenheit,
      width,
      height,
      paddingLeft,
      paddingRight,
      paddingBottom,
      colorTheme,
      fillOpacity,
      points,
      monthlySource,
      maxSpline,
      minSpline,
      areaCoords,
      gridLines,
      getX,
      getY,
      formatTemp,
    };
  }, [weatherTab, tempUnit, selectedMonth, matchedMonthly, matchedDaily]);

  function handleDownloadAltitudeSvg() {
    const svg = altSvgRef.current;
    if (!svg) return;
    const svgClone = svg.cloneNode(true) as SVGSVGElement;
    svgClone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    svgClone.setAttribute('width', String(altChart.width));
    svgClone.setAttribute('height', String(altChart.height));

    const svgData = new XMLSerializer().serializeToString(svgClone);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);

    const link = document.createElement('a');
    link.href = svgUrl;
    link.download = `${sanitizeSvgId(trimmedAltKey || 'trek')}-altitude-profile.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(svgUrl);
  }

  const resolvedMapUrl = resolvePreviewSrc(mapImageSrc);
  const validGalleryQuickPicks = galleryUrls.filter((g) => g.src.trim());

  return (
    <section className="trek-studio-section">
      {/* Studio Section Header */}
      <div className="trek-studio-section-head">
        <div>
          <h2 className="trek-studio-section-title">10. Altitude Profile, Weather Visualizer &amp; Route Map</h2>
          <div className="trek-studio-accent-bar" />
          <p className="trek-studio-section-sub">
            Visual 1-to-1 editor mirroring <code>#section-altitude-profile</code>, <code>#section-weather</code>, and{' '}
            <code>#section-map</code> on <code>/treks/langtang-valley-trek/</code>.
          </p>
        </div>
        <div className="cms-actions-row">
          <span className={`trek-vis-status-pill ${matchedAltPreset ? 'is-ok' : 'is-warn'}`}>
            Altitude: <strong>{trimmedAltKey || 'Unset'}</strong>
          </span>
          <span className={`trek-vis-status-pill ${matchedMonthly || matchedDaily ? 'is-ok' : 'is-warn'}`}>
            Weather: <strong>{trimmedWeatherKey || 'Unset'}</strong>
          </span>
          <span className={`trek-vis-status-pill ${mapImageSrc.trim() ? 'is-ok' : 'is-warn'}`}>
            Map: <strong>{mapImageSrc.trim() ? 'Ready' : 'No Image'}</strong>
          </span>
        </div>
      </div>

      <div className="trek-vis-stack">
        {/* ================================================================
            SUB-SECTION A: #section-altitude-profile
           ================================================================ */}
        <div className="trek-vis-block">
          <div className="trek-vis-block-header">
            <div className="trek-vis-heading-editor">
              <div className="trek-vis-heading-top">
                <span className="trek-vis-anchor-tag">#section-altitude-profile</span>
                {!altitudeTitle.trim() && (
                  <button
                    type="button"
                    className="trek-vis-autofill-link"
                    onClick={() => onAltitudeTitleChange(`Altitude Profile of ${cleanTitle}`)}
                  >
                    Use “Altitude Profile of {cleanTitle}”
                  </button>
                )}
              </div>
              <input
                id="st-alt-t"
                aria-label="Altitude Section Heading"
                className="trek-vis-heading-input"
                value={altitudeTitle}
                onChange={(e) => onAltitudeTitleChange(e.target.value)}
                placeholder={`Altitude Profile of ${cleanTitle}`}
              />
              <div className="trek-vis-copper-bar" aria-hidden="true" />
            </div>
          </div>

          {/* White Chart Card mirroring Langtang #section-altitude-profile card */}
          <div className="trek-vis-card">
            <div className="trek-vis-intro-field">
              <label htmlFor="st-alt-intro" className="trek-vis-micro-label">
                Altitude Card Lead Copy
              </label>
              <RichTextarea
                id="st-alt-intro"
                rows={2}
                className="trek-vis-intro-textarea"
                value={altitudeIntro}
                onChange={(e) => onAltitudeIntroChange(e.target.value)}
                placeholder={DEFAULT_ALTITUDE_INTRO}
              />
            </div>

            {/* Key & Controls Toolbar mirroring #altitude-chart-wrapper header */}
            <div className="trek-vis-chart-toolbar">
              <div className="trek-vis-toolbar-left">
                <div className="trek-vis-key-control">
                  <label htmlFor="st-alt-key-preset" className="trek-vis-micro-label">
                    Altitude Visualizer Key (<code>altitudeKey</code>)
                  </label>
                  <div className="trek-vis-key-inputs">
                    <select
                      id="st-alt-key-preset"
                      aria-label="Select preset altitude visualizer key"
                      className="trek-vis-select"
                      value={matchedAltPreset ? trimmedAltKey : '__custom__'}
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          onAltitudeKeyChange(e.target.value);
                        }
                      }}
                    >
                      <option value="__custom__">
                        {matchedAltPreset ? 'Custom key…' : `Custom / Manual (${trimmedAltKey || 'none'})`}
                      </option>
                      {altitudePresetOptions.map((opt) => (
                        <option key={opt.key} value={opt.key}>
                          {opt.key} — {opt.name} ({opt.count} pts · {opt.peakM.toLocaleString('en-US')} m)
                        </option>
                      ))}
                    </select>
                    <input
                      id="st-alt-key"
                      aria-label="Altitude Visualizer Key"
                      className="trek-vis-key-text"
                      value={altitudeKey}
                      onChange={(e) => onAltitudeKeyChange(e.target.value)}
                      placeholder="langtang"
                    />
                  </div>
                </div>

                {/* Inline Unit Selector Toggle */}
                <div className="trek-vis-unit-wrap">
                  <span className="trek-vis-unit-label">Altitude in:</span>
                  <div className="trek-vis-unit-pill-group">
                    <button
                      type="button"
                      className={`trek-vis-unit-btn ${altUnit === 'm' ? 'active' : ''}`}
                      onClick={() => setAltUnit('m')}
                    >
                      METER
                    </button>
                    <button
                      type="button"
                      className={`trek-vis-unit-btn ${altUnit === 'ft' ? 'active' : ''}`}
                      onClick={() => setAltUnit('ft')}
                    >
                      FEET
                    </button>
                  </div>
                </div>
              </div>

              <div className="trek-vis-toolbar-right">
                {itineraryPoints.length > 0 && (
                  <div className="trek-vis-source-toggle" role="group" aria-label="Altitude preview data source">
                    <button
                      type="button"
                      className={`trek-vis-source-btn ${!useItineraryForAlt ? 'active' : ''}`}
                      onClick={() => setAltDataSource('preset')}
                      disabled={!matchedAltPreset}
                      title={matchedAltPreset ? `Preview preset "${trimmedAltKey}"` : 'Select a matching preset key first'}
                    >
                      Preset ({matchedAltPreset ? matchedAltPreset.points.length : 0})
                    </button>
                    <button
                      type="button"
                      className={`trek-vis-source-btn ${useItineraryForAlt ? 'active' : ''}`}
                      onClick={() => setAltDataSource('itinerary')}
                      title="Preview elevation points extracted from Section 5 Itinerary"
                    >
                      Itinerary ({itineraryPoints.length})
                    </button>
                  </div>
                )}

                <button type="button" className="trek-vis-download-btn" onClick={handleDownloadAltitudeSvg}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  DOWNLOAD
                </button>
              </div>
            </div>

            {/* Quick Elevation Summary Chips */}
            <div className="trek-vis-stats-strip">
              <div className="trek-vis-stat-chip">
                <span className="trek-vis-stat-label">Lowest</span>
                <span className="trek-vis-stat-value">
                  {altChart.minDisplay.toLocaleString()} {altChart.unitLabel}
                </span>
              </div>
              <div className="trek-vis-stat-chip is-peak">
                <span className="trek-vis-stat-label">Highest</span>
                <span className="trek-vis-stat-value">
                  {altChart.maxDisplay.toLocaleString()} {altChart.unitLabel}
                </span>
              </div>
              <div className="trek-vis-stat-chip">
                <span className="trek-vis-stat-label">Waypoints</span>
                <span className="trek-vis-stat-value">{altChart.converted.length} Stops</span>
              </div>
            </div>

            {/* Live Emerald SVG Area Chart */}
            <div className="trek-vis-chart-scroll">
              <svg
                ref={altSvgRef}
                viewBox={`0 0 ${altChart.width} ${altChart.height}`}
                className="trek-vis-altitude-svg"
                role="img"
                aria-label={`Altitude profile chart for ${cleanTitle}`}
              >
                <defs>
                  <linearGradient id={altChart.gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.34" />
                    <stop offset="65%" stopColor="#10B981" stopOpacity="0.10" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
                  </linearGradient>
                </defs>

                {/* Clean White Background */}
                <rect x="0" y="0" width={altChart.width} height={altChart.height} fill="#FFFFFF" rx="8" />

                {/* Background Grid Lines & Y-axis Labels */}
                {altChart.ticks.map((val) => {
                  const y = altChart.getY(val);
                  const isBase = val === altChart.niceMin;
                  return (
                    <g key={`tick-${val}`}>
                      <line
                        x1={altChart.paddingLeft}
                        y1={y}
                        x2={altChart.gridRightX}
                        y2={y}
                        stroke={isBase ? '#CBD5E1' : '#E2E8F0'}
                        strokeDasharray={isBase ? undefined : '4 4'}
                        strokeWidth={isBase ? '1.5' : '1'}
                      />
                      <text
                        x={altChart.paddingLeft - 12}
                        y={y + 4}
                        fontSize="11"
                        fontWeight="600"
                        textAnchor="end"
                        fill="#64748B"
                      >
                        {val.toLocaleString()} {altChart.unitLabel}
                      </text>
                    </g>
                  );
                })}

                {/* Vertical Dotted Anchor Lines (behind curve) */}
                {altChart.converted.map((p, i) => {
                  const x = altChart.getX(i);
                  const y = altChart.getY(p.displayAlt);
                  return (
                    <line
                      key={`anchor-${p.day}-${i}`}
                      x1={x}
                      y1={y}
                      x2={x}
                      y2={altChart.baseLineY}
                      stroke="#E2E8F0"
                      strokeDasharray="3 3"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Shaded Area & Smooth Spline Peak Line */}
                <path d={altChart.areaCoords} fill={`url(#${altChart.gradId})`} />
                <path
                  d={altChart.pathCoords}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* X-axis Baseline */}
                <line
                  x1={altChart.paddingLeft}
                  y1={altChart.baseLineY}
                  x2={altChart.gridRightX}
                  y2={altChart.baseLineY}
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />

                {/* Data Nodes & Labels */}
                {altChart.converted.map((p, i) => {
                  const x = altChart.getX(i);
                  const y = altChart.getY(p.displayAlt);
                  const isPeak = p.displayAlt === altChart.maxDisplay;
                  const labelLines = altChart.isSparse ? wrapSpotLabel(p.spot, 16, 2) : [];
                  return (
                    <g key={`${p.day}-${i}`}>
                      <circle
                        cx={x}
                        cy={y}
                        r={isPeak ? '9' : '7.5'}
                        fill={isPeak ? '#10B981' : '#059669'}
                        fillOpacity="0.14"
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r="5.5"
                        fill="#FFFFFF"
                        stroke={isPeak ? '#047857' : '#059669'}
                        strokeWidth="2.5"
                      />
                      <text
                        x={x}
                        y={y - 16}
                        fontSize="11.5"
                        fontWeight="800"
                        textAnchor="middle"
                        fill={isPeak ? '#065F46' : '#0F172A'}
                      >
                        {p.displayAlt.toLocaleString()} {altChart.unitLabel}
                      </text>
                      {altChart.isSparse ? (
                        <g transform={`translate(${x}, ${altChart.baseLineY + 22})`}>
                          <text fontSize="10.5" fontWeight="700" textAnchor="middle" fill="#047857">
                            {p.day}
                          </text>
                          {labelLines.map((line, li) => (
                            <text
                              key={`${p.day}-ln-${li}`}
                              y={17 + li * 14}
                              fontSize="11"
                              fontWeight="500"
                              textAnchor="middle"
                              fill="#475569"
                            >
                              {line}
                            </text>
                          ))}
                        </g>
                      ) : (
                        <g transform={`translate(${x}, ${altChart.baseLineY + 18})`}>
                          <text transform="rotate(-28)" fontSize="9.5" fontWeight="600" textAnchor="end" fill="#475569">
                            {p.spot}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="trek-vis-meta-footer">
              <span>
                {useItineraryForAlt && itineraryPoints.length > 0 ? (
                  <>
                    Previewing <strong>Section 5 Itinerary</strong> ({itineraryPoints.length} elevation days)
                    {!matchedAltPreset && trimmedAltKey ? ` — key "${trimmedAltKey}" is custom` : ''}
                  </>
                ) : matchedAltPreset ? (
                  <>
                    Matched preset <code>{trimmedAltKey}</code>: <strong>{matchedAltPreset.name}</strong> (
                    {matchedAltPreset.points.length} checkpoints · {altChart.minM.toLocaleString()} m →{' '}
                    {altChart.peakM.toLocaleString()} m peak)
                  </>
                ) : (
                  <>
                    No preset matched for <code>{trimmedAltKey || 'empty'}</code> — showing fallback sample (
                    <code>langtang</code>). Pick a preset key above or add altitudes in Section 5.
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Expedition Route Information Block directly beneath Chart Card */}
          <div className="trek-vis-route-info-box">
            <div className="trek-vis-route-info-head">
              <label htmlFor="st-route-info" className="trek-vis-route-info-title">
                Expedition Route Information
              </label>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  onAltitudeRouteInfoChange(
                    buildRouteSummaryFromItinerary(itineraries, startPoint, endPoint)
                  )
                }
              >
                Auto-fill from Itinerary
              </button>
            </div>
            <RichTextarea
              id="st-route-info"
              rows={3}
              className="trek-vis-route-textarea"
              value={altitudeRouteInfo}
              onChange={(e) => onAltitudeRouteInfoChange(e.target.value)}
              placeholder="Following a Kathmandu Valley heritage warm-up day, you drive north to Syabrubesi (1,450 m), ascend the Langtang Khola gorge through Lama Hotel (2,480 m) and Langtang Village (3,430 m) to Kyanjin Gompa (3,830 m), climb Tserko Ri (4,984 m) or Kyanjin Ri (4,773 m), and return cleanly via Lama Hotel, Syabrubesi, and Kathmandu."
            />
          </div>
        </div>

        {/* ================================================================
            SUB-SECTION B: #section-weather
           ================================================================ */}
        <div className="trek-vis-block">
          <div className="trek-vis-block-header">
            <div className="trek-vis-heading-editor">
              <div className="trek-vis-heading-top">
                <span className="trek-vis-anchor-tag">#section-weather</span>
                {!weatherTitle.trim() && (
                  <button
                    type="button"
                    className="trek-vis-autofill-link"
                    onClick={() => onWeatherTitleChange(`Weather on the ${cleanTitle}`)}
                  >
                    Use “Weather on the {cleanTitle}”
                  </button>
                )}
              </div>
              <input
                id="st-w-t"
                aria-label="Weather Section Heading"
                className="trek-vis-heading-input"
                value={weatherTitle}
                onChange={(e) => onWeatherTitleChange(e.target.value)}
                placeholder={`Weather on the ${cleanTitle}`}
              />
              <div className="trek-vis-copper-bar" aria-hidden="true" />
            </div>
          </div>

          {/* Frontend places Weather Intro Paragraph outside the white card directly below the heading */}
          <div className="trek-vis-weather-intro-wrap">
            <label htmlFor="st-w-intro" className="trek-vis-micro-label">
              Weather Section Intro Paragraph
            </label>
            <RichTextarea
              id="st-w-intro"
              rows={2}
              className="trek-vis-intro-textarea"
              value={weatherIntro}
              onChange={(e) => onWeatherIntroChange(e.target.value)}
              placeholder={DEFAULT_WEATHER_INTRO}
            />
          </div>

          <div className="trek-vis-card">
            {/* Weather Key Selector Bar */}
            <div className="trek-vis-weather-key-bar">
              <div className="trek-vis-key-control" style={{ flex: 1 }}>
                <label htmlFor="st-w-key-preset" className="trek-vis-micro-label">
                  Weather Visualizer Key (<code>weatherKey</code>)
                </label>
                <div className="trek-vis-key-inputs">
                  <select
                    id="st-w-key-preset"
                    aria-label="Select preset weather visualizer key"
                    className="trek-vis-select"
                    value={matchedMonthly || matchedDaily ? trimmedWeatherKey : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value !== '__custom__') {
                        onWeatherKeyChange(e.target.value);
                      }
                    }}
                  >
                    <option value="__custom__">
                      {matchedMonthly || matchedDaily
                        ? 'Custom key…'
                        : `Custom / Manual (${trimmedWeatherKey || 'none'})`}
                    </option>
                    {weatherPresetOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.key} — {opt.label}
                        {opt.dailyCount ? ` (${opt.dailyCount} trail stops)` : ''}
                      </option>
                    ))}
                  </select>
                  <input
                    id="st-w-key"
                    aria-label="Weather Visualizer Key"
                    className="trek-vis-key-text"
                    value={weatherKey}
                    onChange={(e) => onWeatherKeyChange(e.target.value)}
                    placeholder="langtang"
                  />
                </div>
              </div>

              {trimmedAltKey && trimmedAltKey !== trimmedWeatherKey && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onWeatherKeyChange(trimmedAltKey)}
                >
                  Match Altitude Key ({trimmedAltKey})
                </button>
              )}
            </div>

            {/* Segmented Tab Group Switcher mirroring .weather-tab-group */}
            <div className="trek-vis-weather-tabs" role="tablist" aria-label="Weather chart view mode">
              <button
                type="button"
                role="tab"
                aria-selected={weatherTab === 'daily'}
                className={`trek-vis-weather-tab-btn ${weatherTab === 'daily' ? 'active' : ''}`}
                onClick={() => setWeatherTab('daily')}
              >
                Daily Temperature Variation
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={weatherTab === 'monthly'}
                className={`trek-vis-weather-tab-btn ${weatherTab === 'monthly' ? 'active' : ''}`}
                onClick={() => setWeatherTab('monthly')}
              >
                Average Temperature (Month to Month)
              </button>
            </div>

            {/* Sub-control row mirroring month selector & unit toggle */}
            <div className="trek-vis-weather-subrow">
              <div>
                {weatherTab === 'daily' ? (
                  <select
                    aria-label="Select month for daily weather preview"
                    className="trek-vis-select"
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                  >
                    {weatherChart.monthlySource.map((m) => (
                      <option key={m.name} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="trek-vis-avg-title">{weatherTitleLabel}</span>
                )}
              </div>

              <div className="trek-vis-unit-wrap">
                <span className="trek-vis-unit-label">Temperature in:</span>
                <div className="trek-vis-unit-pill-group">
                  <button
                    type="button"
                    className={`trek-vis-unit-btn ${tempUnit === 'c' ? 'active' : ''}`}
                    onClick={() => setTempUnit('c')}
                  >
                    CELSIUS
                  </button>
                  <button
                    type="button"
                    className={`trek-vis-unit-btn ${tempUnit === 'f' ? 'active' : ''}`}
                    onClick={() => setTempUnit('f')}
                  >
                    FAHRENHEIT
                  </button>
                </div>
              </div>
            </div>

            {/* Live Weather SVG Chart */}
            <div className="trek-vis-chart-scroll">
              <svg
                viewBox={`0 0 ${weatherChart.width} ${weatherChart.height}`}
                style={{
                  width: '100%',
                  maxWidth: '100%',
                  minWidth: weatherChart.isDaily ? 720 : 580,
                  height: 'auto',
                  display: 'block',
                }}
                role="img"
                aria-label={`Weather temperature chart for ${cleanTitle}`}
              >
                <defs>
                  <linearGradient
                    id={`adminWeatherGrad-${weatherTab}-${trimmedWeatherKey || 'default'}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={weatherChart.colorTheme} stopOpacity={weatherChart.fillOpacity} />
                    <stop offset="100%" stopColor={weatherChart.colorTheme} stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {weatherChart.gridLines.map((val) => (
                  <g key={val}>
                    <line
                      x1={weatherChart.paddingLeft}
                      y1={weatherChart.getY(val)}
                      x2={weatherChart.width - weatherChart.paddingRight}
                      y2={weatherChart.getY(val)}
                      stroke="#E2E8F0"
                      strokeDasharray="4"
                    />
                    <text
                      x={weatherChart.paddingLeft - 8}
                      y={weatherChart.getY(val) + 4}
                      fontSize="10.5"
                      fontWeight="600"
                      textAnchor="end"
                      fill="#94A3B8"
                    >
                      {weatherChart.isFahrenheit ? Math.round((val * 9) / 5 + 32) : val}°
                    </text>
                  </g>
                ))}

                <path
                  d={weatherChart.areaCoords}
                  fill={`url(#adminWeatherGrad-${weatherTab}-${trimmedWeatherKey || 'default'})`}
                />
                <path
                  d={weatherChart.maxSpline}
                  fill="none"
                  stroke={weatherChart.colorTheme}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                {weatherChart.isDaily && (
                  <path
                    d={weatherChart.minSpline}
                    fill="none"
                    stroke={weatherChart.colorTheme}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}

                <line
                  x1={weatherChart.paddingLeft}
                  y1={weatherChart.height - weatherChart.paddingBottom}
                  x2={weatherChart.width - weatherChart.paddingRight}
                  y2={weatherChart.height - weatherChart.paddingBottom}
                  stroke="#CBD5E1"
                  strokeWidth="1.5"
                />

                {weatherChart.points.map((p, i) => {
                  const x = weatherChart.getX(i);
                  const yMin = weatherChart.getY(p.min);
                  const yMax = weatherChart.getY(p.max);
                  return (
                    <g key={`${p.label}-${i}`}>
                      <line
                        x1={x}
                        y1={yMax}
                        x2={x}
                        y2={weatherChart.isDaily ? yMin : weatherChart.height - weatherChart.paddingBottom}
                        stroke={weatherChart.colorTheme}
                        strokeDasharray="2"
                        strokeWidth="1.5"
                        opacity="0.6"
                      />
                      <circle cx={x} cy={yMax} r="4.5" fill="#FFFFFF" stroke={weatherChart.colorTheme} strokeWidth="2" />
                      {weatherChart.isDaily && (
                        <circle
                          cx={x}
                          cy={yMin}
                          r="4.5"
                          fill="#FFFFFF"
                          stroke={weatherChart.colorTheme}
                          strokeWidth="2"
                        />
                      )}
                      <g transform={`translate(${x}, ${yMax - 22})`}>
                        <rect x="-38" y="-12" width="76" height="24" rx="4" fill={weatherChart.colorTheme} />
                        <text x="0" y="-1" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#FFFFFF">
                          Min: {weatherChart.formatTemp(p.min)}
                        </text>
                        <text x="0" y="8" fontSize="8.5" fontWeight="700" textAnchor="middle" fill="#FFFFFF">
                          Max: {weatherChart.formatTemp(p.max)}
                        </text>
                      </g>
                      <g transform={`translate(${x}, ${weatherChart.height - weatherChart.paddingBottom + 20})`}>
                        <text transform="rotate(-15)" fontSize="9" fontWeight="600" textAnchor="end" fill="#64748B">
                          {p.label}
                        </text>
                      </g>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="trek-vis-meta-footer">
              <span>
                {matchedMonthly || matchedDaily ? (
                  <>
                    Matched climate profile <code>{trimmedWeatherKey}</code>: <strong>{weatherTitleLabel}</strong> (
                    {(matchedDaily || WEATHER_DEFAULT_DAILY).length} trail stops · 12 monthly averages)
                  </>
                ) : (
                  <>
                    No climate preset matched for <code>{trimmedWeatherKey || 'empty'}</code> — showing fallback sample.
                    Pick a preset key above or click <strong>Match Altitude Key</strong>.
                  </>
                )}
              </span>
            </div>
          </div>
        </div>

        {/* ================================================================
            SUB-SECTION C: #section-map
           ================================================================ */}
        <div className="trek-vis-block">
          <div className="trek-vis-block-header">
            <div className="trek-vis-heading-editor">
              <div className="trek-vis-heading-top">
                <span className="trek-vis-anchor-tag">#section-map</span>
                {!mapTitle.trim() && (
                  <button
                    type="button"
                    className="trek-vis-autofill-link"
                    onClick={() => onMapTitleChange(`${cleanTitle} Map`)}
                  >
                    Use “{cleanTitle} Map”
                  </button>
                )}
              </div>
              <input
                id="st-map-t"
                aria-label="Map Section Heading"
                className="trek-vis-heading-input"
                value={mapTitle}
                onChange={(e) => onMapTitleChange(e.target.value)}
                placeholder={`${cleanTitle} Map`}
              />
              <div className="trek-vis-copper-bar" aria-hidden="true" />
            </div>
          </div>

          {/* Live Route Map Card Mirroring #section-map */}
          <div className="trek-vis-map-card">
            {resolvedMapUrl && !mapImgBroken ? (
              <div className="trek-vis-map-frame">
                <img
                  src={resolvedMapUrl}
                  alt={mapImageAlt || `${cleanTitle} Route Map`}
                  onError={() => setMapImgBroken(true)}
                />
                <a
                  href={resolvedMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="trek-vis-map-cta-pill"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                    <line x1="9" y1="3" x2="9" y2="18" />
                    <line x1="15" y1="6" x2="15" y2="21" />
                  </svg>
                  View the map
                </a>
              </div>
            ) : (
              <div className="trek-vis-map-empty">
                <svg
                  width="34"
                  height="34"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
                  <line x1="9" y1="3" x2="9" y2="18" />
                  <line x1="15" y1="6" x2="15" y2="21" />
                </svg>
                <div className="trek-vis-map-empty-title">
                  {mapImgBroken ? 'Map image could not be loaded for preview' : 'No Route Map image selected yet'}
                </div>
                <p className="trek-vis-map-empty-sub">
                  Choose an asset from the Media Library, pick a Hero Gallery photo, or paste a relative/Cloudinary URL below.
                </p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowMapMediaPicker(true)}
                >
                  Choose from Media Library ({mediaItems.length})
                </button>
              </div>
            )}

            {/* Map Image Inspector */}
            <div className="trek-hero-slot-inspector" style={{ marginTop: 14 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 10,
                }}
              >
                <strong style={{ fontSize: '0.86rem', color: 'var(--nht-navy)' }}>
                  Route Map Asset &amp; Accessibility Alt Text
                </strong>
                <div className="cms-actions-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setShowMapMediaPicker((v) => !v)}
                  >
                    {showMapMediaPicker ? 'Hide Media Library' : `Choose from Media Library (${mediaItems.length})`}
                  </button>
                  {mapImageSrc.trim() && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      style={{ color: 'var(--nht-danger)' }}
                      onClick={() => {
                        onMapImageSrcChange('');
                        setMapImgBroken(false);
                      }}
                    >
                      Clear Image
                    </button>
                  )}
                </div>
              </div>

              <div className="cms-form-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor="st-map-src">Route Map Image URL / Path</label>
                  <input
                    id="st-map-src"
                    placeholder="https://res.cloudinary.com/... or ../../images/treks/..."
                    value={mapImageSrc}
                    onChange={(e) => {
                      setMapImgBroken(false);
                      onMapImageSrcChange(e.target.value);
                    }}
                  />
                </div>
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor="st-map-alt">Map Image Alt Text</label>
                  <input
                    id="st-map-alt"
                    placeholder={`${cleanTitle} Route Map`}
                    value={mapImageAlt}
                    onChange={(e) => onMapImageAltChange(e.target.value)}
                  />
                </div>
              </div>

              {validGalleryQuickPicks.length > 0 && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--nht-muted)', marginBottom: 6 }}>
                    Quick-pick from Section 1 Hero Gallery:
                  </div>
                  <div className="trek-itin-hero-picks">
                    {validGalleryQuickPicks.slice(0, 8).map((g, gIdx) => (
                      <button
                        key={gIdx}
                        type="button"
                        className="trek-itin-hero-pick-btn"
                        title={g.alt || `Hero Photo #${gIdx + 1}`}
                        onClick={() => {
                          setMapImgBroken(false);
                          onMapImageSrcChange(g.src);
                          if (!mapImageAlt.trim() && g.alt) {
                            onMapImageAltChange(g.alt);
                          }
                        }}
                      >
                        <img src={resolvePreviewSrc(g.src)} alt={g.alt || `Hero #${gIdx + 1}`} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {showMapMediaPicker && (
                <div style={{ marginTop: 12, borderTop: '1px solid var(--nht-border)', paddingTop: 10 }}>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--nht-muted)' }}>
                    Click a Media Library asset to use as the Route Map:
                  </div>
                  {mediaItems.length === 0 ? (
                    <div style={{ fontSize: '0.8rem', color: 'var(--nht-muted)', marginTop: 6 }}>
                      No Cloudinary assets found in Media Library yet. Upload images in the Media Library page or paste an image URL above.
                    </div>
                  ) : (
                    <div className="trek-media-picker-grid">
                      {mediaItems.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          className="trek-media-picker-item"
                          onClick={() => {
                            setMapImgBroken(false);
                            onMapImageSrcChange(m.secureUrl);
                            onMapImageAltChange(m.altText || m.title || mapImageAlt || `${cleanTitle} Map`);
                            setShowMapMediaPicker(false);
                          }}
                        >
                          <img src={m.variants?.thumb || m.secureUrl} alt={m.altText || m.title || 'Media asset'} />
                          <div
                            style={{
                              padding: '4px 6px',
                              fontSize: '0.68rem',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {m.title || m.altText || 'Image'}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
