// Reuse Expo's adaptive layers on cold starts instead of the Android template grid.
const { AndroidConfig, withAndroidStyles, withDangerousMod } = require('expo/config-plugins')
const { writeFile } = require('node:fs/promises')
const { join } = require('node:path')

module.exports = function withLauncherSplash(config) {
  withAndroidStyles(config, (mod) => {
    const parent = { name: 'Theme.App.SplashScreen' }
    for (const [name, value] of [
      ['android:windowBackground', '@drawable/campuspal_launch'],
      ['android:windowSplashScreenBackground', '@color/iconBackground'],
      ['android:windowSplashScreenAnimatedIcon', '@mipmap/ic_launcher'],
    ]) {
      AndroidConfig.Styles.assignStylesValue(mod.modResults, { parent, name, value, add: true })
    }
    return mod
  })
  return withDangerousMod(config, [
    'android',
    async (mod) => {
      const res = join(mod.modRequest.platformProjectRoot, 'app/src/main/res')
      await writeFile(
        join(res, 'drawable/campuspal_launch.xml'),
        `<layer-list xmlns:android="http://schemas.android.com/apk/res/android">
  <item android:drawable="@color/iconBackground" />
  <item android:gravity="center" android:width="224dp" android:height="224dp"
    android:drawable="@mipmap/ic_launcher_foreground" />
</layer-list>
`,
      )
      return mod
    },
  ])
}
