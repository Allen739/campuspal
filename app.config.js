// The project ID is public. Keep signing credentials and EXPO_TOKEN outside the app.
module.exports = ({ config }) => {
  const projectId = process.env.EXPO_PUBLIC_PROJECT_ID || config.extra?.eas?.projectId
  if (!projectId) {
    if (process.env.EAS_BUILD === 'true')
      throw Error('Set EXPO_PUBLIC_PROJECT_ID for this EAS build.')
    return { ...config, updates: { enabled: false } }
  }
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(projectId))
    throw Error('Expected an Expo project UUID.')
  const channel = process.env.EAS_BUILD_PROFILE || process.env.CAMPUSPAL_CHANNEL || 'preview'
  return {
    ...config,
    android: {
      ...config.android,
      ...(process.env.GOOGLE_SERVICES_JSON
        ? { googleServicesFile: process.env.GOOGLE_SERVICES_JSON }
        : {}),
    },
    extra: { ...config.extra, eas: { ...config.extra?.eas, projectId } },
    runtimeVersion: { policy: 'fingerprint' },
    updates: {
      url: 'https://u.expo.dev/' + projectId,
      checkAutomatically: 'ON_LOAD',
      fallbackToCacheTimeout: 0,
      requestHeaders: { 'expo-channel-name': channel },
    },
  }
}
