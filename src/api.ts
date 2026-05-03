import { DebugLogSummary } from "./types";

const API_VERSION = "v57.0";
const LOG_QUERY = "SELECT Id,Application,DurationMilliseconds,LogLength,Location,Request,Status,SystemModstamp FROM ApexLog ORDER BY SystemModstamp DESC LIMIT 60";

interface QueryResult {
  done: boolean;
  totalSize: number;
  records: ApexLogRecord[];
}

interface ApexLogRecord {
  Id: string;
  Application: string;
  DurationMilliseconds: number;
  LogLength: number;
  Location: string;
  Request: string;
  Status: string;
  SystemModstamp: string;
}

function getToolingBase(): string {
  return `https://${window.location.host}/services/data/${API_VERSION}/tooling`;
}

export function buildToolingQueryUrl(query: string): string {
  return `${getToolingBase()}/query?q=${encodeURIComponent(query)}`;
}

export function buildLogBodyUrl(logId: string): string {
  return `${getToolingBase()}/sobjects/ApexLog/${encodeURIComponent(logId)}/Body`;
}

function getSessionToken(): string | null {
  try {
    const match = document.cookie.match(/sid=([^;]+)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

async function sfFetchJson<T>(url: string): Promise<T> {
  console.log(url);
  const sessionToken = getSessionToken();
  const headers: HeadersInit = {
    Accept: "application/json",
    "Content-Type": "application/json"
  };

  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    mode: "cors",
    headers
  });

  if (!response.ok) {
    let errorDetail = response.statusText;
    if (response.status === 401) {
      errorDetail = "Unauthorized - Your Salesforce session may have expired. Please refresh the page and try again.";
    }
    throw new Error(`Salesforce API request failed: ${response.status} ${errorDetail}`);
  }

  return response.json();
}

async function sfFetchText(url: string): Promise<string> {
  const sessionToken = getSessionToken();
  const headers: HeadersInit = {
    Accept: "text/plain"
  };

  if (sessionToken) {
    headers.Authorization = `Bearer ${sessionToken}`;
  }

  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    mode: "cors",
    headers
  });

  if (!response.ok) {
    let errorDetail = response.statusText;
    if (response.status === 401) {
      errorDetail = "Unauthorized - Your Salesforce session may have expired. Please refresh the page and try again.";
    }
    throw new Error(`Salesforce API request failed: ${response.status} ${errorDetail}`);
  }

  return response.text();
}

export async function fetchDebugLogs(): Promise<DebugLogSummary[]> {
  const url = buildToolingQueryUrl(LOG_QUERY);
  const result = await sfFetchJson<QueryResult>(url);

  return result.records.map((record) => ({
    id: record.Id,
    application: record.Application,
    durationMilliseconds: Number(record.DurationMilliseconds ?? 0),
    logLength: Number(record.LogLength ?? 0),
    location: record.Location,
    request: record.Request,
    status: record.Status,
    systemModstamp: record.SystemModstamp
  }));
}

export async function fetchLogBody(logId: string): Promise<string> {
  const url = buildLogBodyUrl(logId);
  return sfFetchText(url);
}
