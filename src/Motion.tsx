import { useEffect, useState, useRef, createContext, useContext, type ReactNode } from 'react'
import { AccessibilityInfo, Animated, Easing, Platform } from 'react-native'
import * as Haptics from 'expo-haptics'

export const native = Platform.OS !== 'web'
export const Reduced = createContext(false)
export function useMotionPreference() {
  const [reduce, set] = useState(false)
  useEffect(() => {
    if (!native) {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)')
      const sync = () => set(media.matches)
      sync()
      media.addEventListener('change', sync)
      return () => media.removeEventListener('change', sync)
    }
    void AccessibilityInfo.isReduceMotionEnabled().then(set)
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', set)
    return () => sub.remove()
  }, [])
  return reduce
}
export function feedback(success = false) {
  if (native)
    void (
      success
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.selectionAsync()
    ).catch(() => {})
}
export function Float({
  children,
  seed = 0,
  lift = 4,
}: {
  children: ReactNode
  seed?: number
  lift?: number
}) {
  const reduce = useContext(Reduced),
    v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce) {
      v.setValue(0)
      return
    }
    const step = (toValue: number) =>
      Animated.timing(v, {
        toValue,
        duration: 1600 + (seed % 5) * 117,
        easing: Easing.inOut(Easing.sin),
        isInteraction: false,
        useNativeDriver: native,
      })
    const a = Animated.loop(Animated.sequence([step(1), step(0)]))
    a.start()
    return () => a.stop()
  }, [v, reduce, seed])
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: Animated.multiply(v, -lift) },
          {
            rotate: v.interpolate({
              inputRange: [0, 1],
              outputRange: ['0deg', seed % 2 ? '2deg' : '-2deg'],
            }),
          },
        ],
      }}
    >
      {children}
    </Animated.View>
  )
}
