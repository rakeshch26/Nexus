const BASE_URL = "/api"; // TODO: replace with your real base URL

export async function fetchApplications() {
  const res = await fetch(`${BASE_URL}/applications`);
  if (!res.ok) throw new Error(`Failed to fetch applications (${res.status})`);
  return res.json();
}
