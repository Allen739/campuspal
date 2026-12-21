// A standalone beta without a compiled API address can join a Render deployment.
export function renderOrigin(input: string) {
  const host = input
    .trim()
    .toLowerCase()
    .replace(/^https:\/\//, '')
    .replace(/\/$/, '')
  if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.onrender\.com$/.test(host)) return null
  return 'https://' + host
}
