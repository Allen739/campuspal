import {
  useMemo,
  useEffect,
  useState,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from 'react'
import { AppState, AccessibilityInfo, Animated, Easing, Platform } from 'react-native'
import * as Haptics from 'expo-haptics'

export const native = Platform.OS !== 'web'
export const Paused = createContext(false)
export const Reduced = createContext(false)
export function useMotionPreference() {
  const [reduce, set] = useState(false)
  const [background, pause] = useState(AppState.currentState === 'background')
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => pause(s !== 'active'))
    return () => sub.remove()
  }, [])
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
  return reduce || background
}
export function feedback(success = false) {
  if (native)
    void (
      success
        ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
        : Haptics.selectionAsync()
    ).catch(() => {})
}
// Map markers share a timeline even in a full circle. The phase offset keeps
// neighbouring faces from bobbing in lockstep.
const Tide = createContext<Animated.Value | null>(null)
export function MarkerMotion({ children }: { children: ReactNode }) {
  const reduce = useContext(Reduced),
    paused = useContext(Paused)
  const clock = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce || paused) {
      clock.setValue(0)
      return
    }
    const loop = Animated.loop(
      Animated.timing(clock, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: native,
        isInteraction: false,
      }),
    )
    loop.start()
    return () => loop.stop()
  }, [reduce, paused, clock])
  return <Tide.Provider value={clock}>{children}</Tide.Provider>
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
  const paused = useContext(Paused),
    tide = useContext(Tide)
  const reduce = useContext(Reduced),
    v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce || paused || tide) {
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
  }, [v, reduce, seed, paused, tide])
  const phase = useMemo(() => {
    if (!tide || reduce || paused) return v.interpolate({ inputRange: [0, 1], outputRange: [0, 1] })
    const stops = Array.from({ length: 17 }, (_, i) => i / 16)
    return tide.interpolate({
      inputRange: stops,
      outputRange: stops.map((t) => 0.5 - 0.5 * Math.cos((t + seed * 0.17) * 2 * Math.PI)),
    })
  }, [reduce, paused, tide, v, seed])
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: Animated.multiply(phase, -lift) },
          {
            rotate: phase.interpolate({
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
