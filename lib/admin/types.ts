export interface MetricCardData {
  label: string;
  value: string;
  /** Cambio en %; null = sin periodo anterior con qué comparar. */
  change: number | null;
  icon: string;
  /** Contra qué se compara ("vs ayer", "vs 7 días previos"…). */
  changeLabel?: string;
}

export interface TrafficPoint {
  date: string;
  visitors: number;
  pageViews: number;
}

export interface DeviceData {
  name: string;
  value: number;
}

export interface TopPage {
  page: string;
  views: number;
  // Solo existen en los datos simulados: el sitio no mide tiempo ni rebote.
  avgTime?: string;
  bounceRate?: string;
}

export interface CountryData {
  country: string;
  flag: string;
  visitors: number;
}

export interface KeywordData {
  query: string;
  impressions: number;
  clicks: number;
  ctr: number;
  position: number;
}

export interface EventData {
  name: string;
  count: number;
  trend: number | null;
}

export type DateRange = "today" | "7d" | "30d";
