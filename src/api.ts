import type {
  Annotation,
  AssistantMode,
  AssistantNote,
  BenchmarkName,
  CaseDetail,
  CaseSummary,
  InterventionRun,
  JudgeKind,
  JudgeOutput,
  JudgeScope,
  ReviewStatus,
} from "./types";

export interface CaseQuery {
  search?: string;
  reviewStatus?: ReviewStatus | "";
  benchmark?: BenchmarkName | "全部";
  onlyFailed?: boolean;
}

async function request<T>(target: string, init?: RequestInit): Promise<T> {
  const response = await fetch(target, {
    headers: {
      "Content-Type": "application/json",
    },
    ...init,
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || `请求失败: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchCases(query: CaseQuery): Promise<CaseSummary[]> {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.reviewStatus) params.set("reviewStatus", query.reviewStatus);
  if (query.benchmark) params.set("benchmark", query.benchmark);
  if (query.onlyFailed) params.set("onlyFailed", "1");
  return request(`/api/cases?${params.toString()}`);
}

export async function fetchCaseDetail(caseId: string): Promise<CaseDetail> {
  return request(`/api/cases/${caseId}`);
}

export async function fetchFileContent(caseId: string, key: string): Promise<{ content: string }> {
  return request(`/api/cases/${caseId}/content?file=${encodeURIComponent(key)}`);
}

export async function saveAnnotation(caseId: string, annotation: Annotation): Promise<{ ok: true }> {
  return request(`/api/cases/${caseId}/annotation`, {
    method: "POST",
    body: JSON.stringify(annotation),
  });
}

export async function createMetaCase(payload: {
  title: string;
  sourceNote: string;
  content: string;
}): Promise<{ id: string }> {
  return request(`/api/meta-cases`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function exportCase(caseId: string): Promise<{ markdownPath: string; jsonPath: string }> {
  return request(`/api/cases/${caseId}/export`, {
    method: "POST",
  });
}

export async function exportSummaries(): Promise<{
  baselineCsvPath: string;
  interventionCsvPath: string;
}> {
  return request(`/api/exports/summary`, {
    method: "POST",
  });
}

export async function createAssistantNote(
  caseId: string,
  payload: {
    mode: AssistantMode;
    fileKey: string;
    prompt: string;
    sourceText: string;
  },
): Promise<{ note: AssistantNote }> {
  return request(`/api/cases/${caseId}/notes`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function createJudgeOutput(
  caseId: string,
  payload: {
    scope: JudgeScope;
    judgeKind: JudgeKind;
    runId?: string | null;
    fileKey?: string | null;
    prompt?: string;
    sourceText: string;
  },
): Promise<{ judge: JudgeOutput }> {
  return request(`/api/cases/${caseId}/judges`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function saveInterventionRun(
  caseId: string,
  payload: Partial<InterventionRun> & { id?: string | null },
): Promise<{ run: InterventionRun }> {
  return request(`/api/cases/${caseId}/interventions`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
