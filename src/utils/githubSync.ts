// GitHub commit status checker & unread badge synchronizer

const GH_LAST_SHA_KEY = 'gh_last_sha';
const GH_UNREAD_BADGE_KEY = 'gh_unread_badge';
const GH_REPO_CONFIG_KEY = 'gh_repo_config';
const GH_SYNC_EVENT = 'angkor-github-synced';

export interface GitHubRepoConfig {
  owner: string;
  repo: string;
}

export function getConfiguredGitHubRepo(): GitHubRepoConfig | null {
  try {
    const envOwner = (import.meta as any).env?.VITE_GITHUB_OWNER as string | undefined;
    const envRepo = (import.meta as any).env?.VITE_GITHUB_REPO as string | undefined;
    if (envOwner?.trim() && envRepo?.trim()) {
      return { owner: envOwner.trim(), repo: envRepo.trim() };
    }
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(GH_REPO_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<GitHubRepoConfig>;
        if (parsed.owner?.trim() && parsed.repo?.trim()) {
          return { owner: parsed.owner.trim(), repo: parsed.repo.trim() };
        }
      }
    }
  } catch {
    // ignore storage/env errors
  }
  return null;
}

export function clearGitHubUnreadBadge(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GH_UNREAD_BADGE_KEY, '0');
    window.dispatchEvent(new CustomEvent(GH_SYNC_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function hasGitHubUnreadBadge(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(GH_UNREAD_BADGE_KEY) !== '0';
  } catch {
    return false;
  }
}

// ពិនិត្យ commit ចុងក្រោយលើ GitHub ហើយជូនដំណឹង + លុបសញ្ញាក្រហមពេល update រួច
export async function syncGitHubStatus(
  owner: string,
  repo: string,
  onSynced: (msg: string) => void
): Promise<void> {
  if (!owner || !repo) return;
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/commits?per_page=1`,
      { headers: { Accept: 'application/vnd.github+json' } }
    );
    if (!res.ok) return;
    const data = await res.json();
    const latest = Array.isArray(data) ? data[0] : undefined;
    const lastSeenSha = typeof window !== 'undefined' ? window.localStorage.getItem(GH_LAST_SHA_KEY) : null;

    if (latest?.sha && latest.sha !== lastSeenSha) {
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(GH_LAST_SHA_KEY, latest.sha);
        window.localStorage.setItem(GH_UNREAD_BADGE_KEY, '0');
        window.dispatchEvent(new CustomEvent(GH_SYNC_EVENT, { detail: latest }));
      }
      const shortMsg = String(latest.commit?.message || 'Latest commit').split('\n')[0];
      onSynced(`GitHub Updated: ${shortMsg} (${String(latest.sha).slice(0, 7)})`);
    } else if (typeof window !== 'undefined') {
      window.localStorage.setItem(GH_UNREAD_BADGE_KEY, '0');
      window.dispatchEvent(new CustomEvent(GH_SYNC_EVENT));
    }
  } catch {
    // Ignore transient network errors when checking GitHub status
  }
}
