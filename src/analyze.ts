import { LogAnalysis } from "./types";

interface PatternRule {
  label: string;
  regex: RegExp;
}

const ANALYSIS_RULES: PatternRule[] = [
  { label: "EXCEPTION", regex: /EXCEPTION_CODE|EXCEPTION_MESSAGE|EXCEPTION_TYPE|SYSTEM\.DML_EXCEPTION/gi },
  { label: "FATAL", regex: /FATAL_ERROR|FATAL_ERROR_CODE/gi },
  { label: "SOQL", regex: /\bSELECT\b|\bFROM\b|\bWHERE\b|\bGROUP BY\b|\bORDER BY\b/gi },
  { label: "DML", regex: /\bINSERT\b|\bUPDATE\b|\bDELETE\b|\bUPSERT\b/gi }
];

function findImportantLines(body: string): string[] {
  const lines = body.split(/\r?\n/);
  const candidates: string[] = [];

  for (const line of lines) {
    if (/EXCEPTION_CODE|FATAL_ERROR|SYSTEM\.DML_EXCEPTION|\bSOQL\b|\bDML\b/i.test(line)) {
      candidates.push(line.trim());
    }

    if (candidates.length >= 6) {
      break;
    }
  }

  return candidates;
}

export function analyzeLogBody(body: string): LogAnalysis {
  const issueCounts = ANALYSIS_RULES.reduce<Record<string, number>>((acc, rule) => {
    acc[rule.label] = (body.match(rule.regex) || []).length;
    return acc;
  }, {});

  const totalFindings = Object.values(issueCounts).reduce((sum, value) => sum + value, 0);
  const summary = totalFindings
    ? `${totalFindings} significant token${totalFindings === 1 ? "" : "s"} found across ${Object.keys(issueCounts).length} categories.`
    : "No obvious issues found in the current log body.";

  return {
    totalFindings,
    issueCounts,
    summary,
    importantLines: findImportantLines(body)
  };
}
