import { DashboardStats, Issue, ResolutionRecord, ResolvedIssue, Solution, TopSolution, WinnersData } from '../types';

const API_BASE = '/api';

export async function fetchIssues(): Promise<Issue[]> {
  const res = await fetch(`${API_BASE}/issues`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch issues');
  return data.issues;
}

export async function fetchResolvedIssues(): Promise<ResolvedIssue[]> {
  const res = await fetch(`${API_BASE}/resolved-issues`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch resolved issues');
  return data.issues;
}

export async function fetchTopIssues(): Promise<Issue[]> {
  const res = await fetch(`${API_BASE}/top-issues`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch top issues');
  return data.issues;
}

export async function fetchTopSolutions(): Promise<{ winner: TopSolution | null; solutions: TopSolution[] }> {
  const res = await fetch(`${API_BASE}/top-solutions`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch top solutions');
  return { winner: data.winner, solutions: data.solutions };
}

export async function fetchWinners(): Promise<WinnersData> {
  const res = await fetch(`${API_BASE}/winners`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch winners');
  return {
    ticket_winners: data.ticket_winners || [],
    solution_winners: data.solution_winners || [],
  };
}

export async function fetchIssueById(issueId: number): Promise<Issue> {
  const res = await fetch(`${API_BASE}/issues/${issueId}`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch issue');
  return data.issue;
}

const solutionsCache = new Map<number, Solution[]>();

export async function fetchSolutions(issueId: number): Promise<Solution[]> {
  if (solutionsCache.has(issueId)) {
    return solutionsCache.get(issueId)!;
  }
  const res = await fetch(`${API_BASE}/issues/${issueId}/solutions`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch solutions');
  solutionsCache.set(issueId, data.solutions);
  return data.solutions;
}

export function clearSolutionsCache(issueId?: number): void {
  if (issueId) {
    solutionsCache.delete(issueId);
  } else {
    solutionsCache.clear();
  }
}

export async function fetchStats(): Promise<DashboardStats> {
  const res = await fetch(`${API_BASE}/stats`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch stats');
  return data.stats;
}

export async function updateIssueStatus(issueId: number, status: string, note: string): Promise<void> {
  const res = await fetch(`${API_BASE}/issues/${issueId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, note, action_by: 'club' }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to update status');
}

export async function submitResolutionProof(
  issueId: number,
  resolvedBy: string,
  resolutionNote: string,
  proofMediaUrl?: string
): Promise<void> {
  const res = await fetch(`${API_BASE}/issues/${issueId}/resolve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resolved_by: resolvedBy,
      resolution_note: resolutionNote,
      proof_media_url: proofMediaUrl || '',
    }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to submit resolution');
}

export async function markSolutionUnique(solutionId: number): Promise<void> {
  const res = await fetch(`${API_BASE}/solutions/${solutionId}/mark-unique`, {
    method: 'POST',
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to mark unique');
  clearSolutionsCache();
}

export async function fetchResolutionRecord(issueId: number): Promise<ResolutionRecord[]> {
  const res = await fetch(`${API_BASE}/issues/${issueId}/resolution`);
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to fetch resolution records');
  return data.records;
}

export async function issueTicketReward(issueId: number): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/issues/${issueId}/issue-reward`, {
    method: 'POST',
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to issue ticket reward');
  return data;
}

export async function issueSolutionReward(solutionId: number): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/solutions/${solutionId}/issue-reward`, {
    method: 'POST',
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to issue solution reward');
  return data;
}

export async function uploadResolutionProof(file: File): Promise<{
  url: string;
  filename: string;
  media_type: 'image' | 'video';
}> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to upload proof media');
  return data;
}

export async function requestAiRecommendation(issueId: number): Promise<{
  ai_suggested_solution: string;
  ai_reason: string;
}> {
  const res = await fetch(`${API_BASE}/issues/${issueId}/ai-recommend`, {
    method: 'POST',
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to generate AI solution');
  return {
    ai_suggested_solution: data.ai_suggested_solution,
    ai_reason: data.ai_reason,
  };
}

export async function triggerSync(): Promise<{ success: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/sync`, { method: 'POST' });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to sync Google Sheet');
  return data;
}

export async function sendRewardEmail(type: 'ticket' | 'solution', id: number): Promise<{
  success: boolean;
  message: string;
  recipient?: string;
}> {
  const res = await fetch(`${API_BASE}/send-reward-email`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ type, id }),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.error || 'Failed to send reward email');
  return data;
}

export function getImageUrl(url?: string): string {
  if (!url) return '';
  const match = url.match(/id=([a-zA-Z0-9_-]+)/) || url.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) {
    return `${API_BASE}/image/${match[1]}`;
  }
  return url;
}
