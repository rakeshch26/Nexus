const STORAGE = {
  domain: "jira_domain",
  email: "jira_email",
  apiToken: "jira_api_token",
  projectKeys: "jira_project_keys",
};

export function getJiraConfig() {
  let projectKeys = [];
  try {
    const raw = localStorage.getItem(STORAGE.projectKeys);
    projectKeys = raw ? JSON.parse(raw) : [];
    // migrate legacy single-key storage
    if (!projectKeys.length) {
      const legacy = localStorage.getItem("jira_project_key");
      if (legacy) projectKeys = [legacy];
    }
  } catch {
    projectKeys = [];
  }

  return {
    domain: localStorage.getItem(STORAGE.domain) || "",
    email: localStorage.getItem(STORAGE.email) || "",
    apiToken: localStorage.getItem(STORAGE.apiToken) || "",
    projectKeys,
  };
}

export function saveJiraConfig(config) {
  localStorage.setItem(STORAGE.domain, config.domain ?? "");
  localStorage.setItem(STORAGE.email, config.email ?? "");
  localStorage.setItem(STORAGE.apiToken, config.apiToken ?? "");
  localStorage.setItem(STORAGE.projectKeys, JSON.stringify(config.projectKeys ?? []));
}

export function isJiraConfigured(config) {
  return !!(config.domain && config.email && config.apiToken && config.projectKeys?.length > 0);
}

export async function uploadAttachment(config, issueKey, file) {
  const token = btoa(`${config.email}:${config.apiToken}`);
  const form = new FormData();
  form.append("file", file);

  // Note: do NOT set Content-Type manually — the browser adds the multipart boundary.
  const res = await fetch(`/jira-proxy/rest/api/3/issue/${issueKey}/attachments`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${token}`,
      "X-Jira-Domain": config.domain,
      "X-Atlassian-Token": "no-check", // required by Jira to allow attachment uploads
    },
    body: form,
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg =
      body.errorMessages?.[0] ||
      Object.values(body.errors ?? {})[0] ||
      `Attachment upload failed: ${res.status}`;
    throw new Error(msg);
  }

  return res.json(); // array of attachment objects
}

export async function createJiraStory(config, { summary, description, issueType, priority, projectKey }) {
  const token = btoa(`${config.email}:${config.apiToken}`);

  // Route through the Vite dev-server proxy to avoid CORS on direct Jira calls.
  const res = await fetch("/jira-proxy/rest/api/3/issue", {
    method: "POST",
    headers: {
      Authorization: `Basic ${token}`,
      "X-Jira-Domain": config.domain,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      fields: {
        project: { key: projectKey },
        summary,
        description: {
          type: "doc",
          version: 1,
          content: [
            {
              type: "paragraph",
              content: [{ type: "text", text: description }],
            },
          ],
        },
        issuetype: { name: issueType },
        priority: { name: priority },
      },
    }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg =
      body.errorMessages?.[0] ||
      Object.values(body.errors ?? {})[0] ||
      `Jira API error ${res.status}`;
    throw new Error(msg);
  }

  return res.json(); // { id, key, self }
}
