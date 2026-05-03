import { createSalesforceDebugPanel } from "./ui";

const SALESFORCE_HOST_PATTERN = /(^|\.)((salesforce\.com|my\.salesforce\.com|force\.com|visualforce\.com))$/i;

function isSalesforceHost(host: string): boolean {
  return SALESFORCE_HOST_PATTERN.test(host);
}

function waitForReady(): Promise<void> {
  return new Promise((resolve) => {
    if (document.readyState === "complete" || document.readyState === "interactive") {
      resolve();
      return;
    }

    window.addEventListener("DOMContentLoaded", () => resolve(), { once: true, passive: true });
  });
}

async function init(): Promise<void> {
  if (!isSalesforceHost(location.host)) {
    return;
  }

  await waitForReady();
  createSalesforceDebugPanel();
}

init().catch((error) => {
  console.error("Salesforce Debug Log Tool initialization error:", error);
});
