import { fetchDebugLogs, fetchLogBody } from "./api";
import { searchLogs } from "./search";
import { analyzeLogBody } from "./analyze";
import type { DebugLogSummary, LogAnalysis } from "./types";

const PANEL_ID = "sf-debug-log-tool-panel";
const STYLE_ID = "sf-debug-log-tool-styles";

function createElement<K extends keyof HTMLElementTagNameMap>(tagName: K, className?: string): HTMLElementTagNameMap[K] {
  const element = document.createElement(tagName);
  if (className) {
    element.className = className;
  }
  return element;
}

function ensureStyles(): void {
  if (document.getElementById(STYLE_ID)) {
    return;
  }

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    #${PANEL_ID} {
      position: fixed;
      top: 72px;
      right: 0;
      bottom: 0;
      width: 420px;
      max-height: none;
      z-index: 2147483647;
      background: #fff;
      border-left: 1px solid #d1d5db;
      border-radius: 0 0 0 0;
      box-shadow: -4px 0 24px rgba(15, 23, 42, 0.16);
      font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
      color: #111827;
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }

    #${PANEL_ID} * {
      box-sizing: border-box;
    }

    #${PANEL_ID} .sf-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 16px;
      border-bottom: 1px solid #e5e7eb;
      background: #f9fafb;
    }

    #${PANEL_ID} .sf-title {
      margin: 0;
      font-size: 14px;
      font-weight: 700;
      letter-spacing: 0.01em;
    }

    #${PANEL_ID} .sf-close-button,
    #${PANEL_ID} .sf-refresh-button,
    #${PANEL_ID} .sf-action-button {
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 12px;
      padding: 8px 10px;
    }

    #${PANEL_ID} .sf-close-button {
      background: transparent;
      color: #374151;
      line-height: 1;
    }

    #${PANEL_ID} .sf-toolbar {
      display: flex;
      gap: 8px;
      padding: 12px 16px;
      background: #ffffff;
      border-bottom: 1px solid #e5e7eb;
    }

    #${PANEL_ID} .sf-search-input {
      flex: 1;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      padding: 8px 10px;
      font-size: 13px;
      outline: none;
    }

    #${PANEL_ID} .sf-refresh-button {
      background: #0b69ff;
      color: #fff;
    }

    #${PANEL_ID} .sf-body {
      display: grid;
      gap: 12px;
      padding: 12px 16px;
      overflow-y: auto;
      flex: 1;
    }

    #${PANEL_ID} .sf-status {
      min-height: 20px;
      font-size: 12px;
      color: #6b7280;
    }

    #${PANEL_ID} .sf-log-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }

    #${PANEL_ID} .sf-log-table th,
    #${PANEL_ID} .sf-log-table td {
      text-align: left;
      padding: 8px 10px;
      border-bottom: 1px solid #e5e7eb;
    }

    #${PANEL_ID} .sf-log-table tbody tr:hover {
      background: #f3f4f6;
    }

    #${PANEL_ID} .sf-log-table tbody tr.sf-selected {
      background: #e0f2fe;
    }

    #${PANEL_ID} .sf-details {
      background: #f8fafc;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 12px;
      font-size: 12px;
    }

    #${PANEL_ID} .sf-details h3 {
      margin: 0 0 10px 0;
      font-size: 13px;
    }

    #${PANEL_ID} .sf-log-body {
      max-height: 180px;
      overflow-y: auto;
      background: #ffffff;
      border: 1px solid #d1d5db;
      border-radius: 10px;
      padding: 10px;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: "Consolas", "monospace";
      font-size: 11px;
      line-height: 1.4;
    }

    #${PANEL_ID} .sf-analysis {
      margin-top: 10px;
      font-size: 12px;
      color: #111827;
    }

    #${PANEL_ID} .sf-action-panel {
      display: flex;
      gap: 8px;
      padding: 0 16px 16px 16px;
      background: #ffffff;
      border-top: 1px solid #e5e7eb;
    }

    #${PANEL_ID} .sf-action-button {
      flex: 1;
      background: #111827;
      color: white;
    }

    #${PANEL_ID} .sf-action-button:disabled {
      opacity: 0.5;
      background: #9ca3af;
      cursor: not-allowed;
    }
  `;

  document.head.appendChild(style);
}

function formatDate(timestamp: string): string {
  try {
    return new Date(timestamp).toLocaleString();
  } catch {
    return timestamp;
  }
}

export function createSalesforceDebugPanel(): void {
  if (document.getElementById(PANEL_ID)) {
    return;
  }

  ensureStyles();

  const panel = createElement("section");
  panel.id = PANEL_ID;
  panel.innerHTML = `
    <header class="sf-header">
      <div class="sf-title">Salesforce Debug Logs</div>
      <button type="button" class="sf-close-button" aria-label="Close panel">×</button>
    </header>
    <div class="sf-toolbar">
      <input type="search" class="sf-search-input" placeholder="Search logs by request, location or status" aria-label="Search logs" />
      <button type="button" class="sf-refresh-button">Refresh</button>
    </div>
    <div class="sf-body">
      <div class="sf-status" id="sf-status">Loading logs...</div>
      <div class="sf-log-list">
        <table class="sf-log-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Status</th>
              <th>Length</th>
            </tr>
          </thead>
          <tbody id="sf-log-table-body"></tbody>
        </table>
      </div>
      <div class="sf-details" id="sf-details">
        <h3 id="sf-detail-heading">Select a log to view details</h3>
        <pre id="sf-log-body">No log selected.</pre>
        <div class="sf-analysis" id="sf-analysis"></div>
      </div>
    </div>
    <div class="sf-action-panel">
      <button type="button" class="sf-action-button" id="sf-download-button" disabled>Download</button>
      <button type="button" class="sf-action-button" id="sf-analyze-button" disabled>Analyze</button>
    </div>
  `;

  document.body.appendChild(panel);

  const searchInput = panel.querySelector<HTMLInputElement>(".sf-search-input");
  const refreshButton = panel.querySelector<HTMLButtonElement>(".sf-refresh-button");
  const closeButton = panel.querySelector<HTMLButtonElement>(".sf-close-button");
  const downloadButton = panel.querySelector<HTMLButtonElement>("#sf-download-button");
  const analyzeButton = panel.querySelector<HTMLButtonElement>("#sf-analyze-button");
  const logTableBody = panel.querySelector<HTMLTableSectionElement>("#sf-log-table-body");
  const statusElement = panel.querySelector<HTMLDivElement>("#sf-status");
  const detailHeading = panel.querySelector<HTMLHeadingElement>("#sf-detail-heading");
  const logBodyElement = panel.querySelector<HTMLPreElement>("#sf-log-body");
  const analysisElement = panel.querySelector<HTMLDivElement>("#sf-analysis");

  let logs: DebugLogSummary[] = [];
  let selectedLogId: string | null = null;
  let cachedBodies = new Map<string, string>();

  function setStatus(message: string, isError = false): void {
    if (!statusElement) {
      return;
    }
    statusElement.textContent = message;
    statusElement.style.color = isError ? "#b91c1c" : "#6b7280";
  }

  function setActionButtons(): void {
    const enabled = Boolean(selectedLogId);
    if (downloadButton) {
      downloadButton.disabled = !enabled;
    }
    if (analyzeButton) {
      analyzeButton.disabled = !enabled;
    }
  }

  function highlightSelectedRow(): void {
    if (!logTableBody) {
      return;
    }

    Array.from(logTableBody.children).forEach((row) => {
      row.classList.toggle("sf-selected", row.getAttribute("data-log-id") === selectedLogId);
    });
  }

  function renderLogs(displayLogs: DebugLogSummary[]): void {
    if (!logTableBody) {
      return;
    }

    logTableBody.innerHTML = "";

    if (displayLogs.length === 0) {
      const emptyRow = createElement("tr");
      emptyRow.innerHTML = `<td colspan="3" style="padding: 12px 10px; color: #6b7280">No logs matched the search.</td>`;
      logTableBody.appendChild(emptyRow);
      return;
    }

    displayLogs.forEach((log) => {
      const row = createElement("tr");
      row.setAttribute("data-log-id", log.id);
      row.innerHTML = `
        <td>${formatDate(log.systemModstamp)}</td>
        <td>${log.status}</td>
        <td>${log.logLength}</td>
      `;

      row.addEventListener("click", () => {
        selectedLogId = log.id;
        renderSelectedLog(log);
        highlightSelectedRow();
        setActionButtons();
      });

      logTableBody.appendChild(row);
    });

    highlightSelectedRow();
  }

  async function renderSelectedLog(log: DebugLogSummary): Promise<void> {
    if (!detailHeading || !logBodyElement || !analysisElement) {
      return;
    }

    detailHeading.textContent = `${log.request || "Untitled"} (${log.status})`;
    logBodyElement.textContent = "Loading log body...";
    analysisElement.textContent = "";

    try {
      const body = cachedBodies.get(log.id) ?? (await fetchLogBody(log.id));
      cachedBodies.set(log.id, body);
      logBodyElement.textContent = body || "Log body is empty.";
    } catch (error) {
      logBodyElement.textContent = "Unable to load log body.";
      setStatus(String(error), true);
    }
  }

  async function refreshLogs(): Promise<void> {
    setStatus("Refreshing logs...");
    selectedLogId = null;
    setActionButtons();

    try {
      logs = await fetchDebugLogs();
      renderLogs(logs);
      setStatus(`Loaded ${logs.length} log record${logs.length === 1 ? "" : "s"}.`);
      if (logs.length > 0) {
        selectedLogId = logs[0].id;
        renderSelectedLog(logs[0]);
        setActionButtons();
        highlightSelectedRow();
      }
    } catch (error) {
      renderLogs([]);
      setStatus(`Failed to load logs: ${error}`, true);
    }
  }

  function searchAndRender(): void {
    if (!searchInput) {
      return;
    }

    const filtered = searchLogs(logs, searchInput.value || "");
    renderLogs(filtered);
  }

  function downloadSelectedLog(): void {
    if (!selectedLogId || !cachedBodies.has(selectedLogId)) {
      return;
    }

    const content = cachedBodies.get(selectedLogId) ?? "";
    const fileName = `salesforce-debug-log-${selectedLogId}.txt`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function analyzeSelectedLog(): void {
    if (!selectedLogId || !cachedBodies.has(selectedLogId)) {
      return;
    }

    const content = cachedBodies.get(selectedLogId) || "";
    const analysis = analyzeLogBody(content);
    renderAnalysis(analysis);
  }

  function renderAnalysis(analysis: LogAnalysis): void {
    if (!analysisElement) {
      return;
    }

    const lines = analysis.importantLines.map((line) => `<li>${line}</li>`).join("");
    analysisElement.innerHTML = `
      <strong>${analysis.summary}</strong>
      <div style="margin-top: 8px; font-size: 11px;"><strong>Issue counts:</strong> ${Object.entries(analysis.issueCounts)
      .map(([key, count]) => `${key}: ${count}`)
      .join(" | ")}</div>
      ${lines ? `<ul style="margin:8px 0 0 16px; padding-left: 0; list-style: disc;">${lines}</ul>` : ""}
    `;
  }

  if (searchInput) {
    searchInput.addEventListener("input", () => searchAndRender());
  }

  if (refreshButton) {
    refreshButton.addEventListener("click", () => refreshLogs());
  }

  if (closeButton) {
    closeButton.addEventListener("click", () => panel.remove());
  }

  if (downloadButton) {
    downloadButton.addEventListener("click", () => downloadSelectedLog());
  }

  if (analyzeButton) {
    analyzeButton.addEventListener("click", () => analyzeSelectedLog());
  }

  refreshLogs().catch((error) => setStatus(`Unable to initialize debug log view: ${error}`, true));
}
