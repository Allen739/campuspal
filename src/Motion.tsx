import {
  useMemo,
  useEffect,
  useState,
  useRef,
  createContext,
  useContext,
  type ReactNode,
} from 'react'
import { AppState, AccessibilityInfo, Animated, Easing, Platform, View } from 'react-native'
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
// Start from the current position when an interaction reverses mid-flight.
export function useSpring(value: number, delay = 0, from = value) {
  const reduced = useContext(Reduced)
  const progress = useRef(new Animated.Value(reduced ? value : from)).current
  useEffect(() => {
    if (reduced) {
      progress.setValue(value)
      return
    }
    const animation = Animated.spring(progress, {
      toValue: value,
      mass: 0.86,
      stiffness: 230,
      damping: 22,
      delay,
      useNativeDriver: native,
    })
    animation.start()
    return () => animation.stop()
  }, [value, delay, reduced, progress])
  return progress
}

export function Enter({
  children,
  delay = 0,
  travel = 18,
  flex = false,
}: {
  children: ReactNode
  delay?: number
  travel?: number
  flex?: boolean
}) {
  const v = useSpring(1, delay, 0)
  return (
    <Animated.View
      style={{
        flex: flex ? 1 : undefined,
        alignSelf: flex ? 'stretch' : undefined,
        opacity: v.interpolate({ inputRange: [0, 0.7], outputRange: [0, 1], extrapolate: 'clamp' }),
        transform: [
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [travel, 0] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  )
}

export function Beacon({ size, color = '#c6ef42' }: { size: number; color?: string }) {
  const reduce = useContext(Reduced)
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce) return
    const wave = Animated.loop(
      Animated.timing(v, {
        toValue: 1,
        duration: 2400,
        easing: Easing.out(Easing.cubic),
        isInteraction: false,
        useNativeDriver: native,
      }),
    )
    wave.start()
    return () => wave.stop()
  }, [reduce, v])
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size,
        backgroundColor: color + '36',
        borderColor: color + '99',
        borderWidth: 1,
      }}
    >
      {!reduce && (
        <Animated.View
          style={{
            width: size,
            height: size,
            borderRadius: size,
            borderWidth: 2,
            borderColor: color,
            opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }),
            transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.87, 1.6] }) }],
          }}
        />
      )}
    </View>
  )
}

// Deterministic trajectories keep an unlock celebration stable through live updates.
export function Burst({ size }: { size: number }) {
  const reduce = useContext(Reduced)
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce) return
    const a = Animated.timing(v, {
      toValue: 1,
      duration: 1050,
      delay: 120,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    })
    a.start()
    return () => a.stop()
  }, [v, reduce])
  if (reduce) return null
  return (
    <View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {Array.from({ length: 19 }, (_, i) => {
        const theta = (i * 2 * Math.PI) / 19
        const d = size * (0.58 + (i % 3) * 0.08)
        return (
          <Animated.View
            key={i}
            style={{
              position: 'absolute',
              backgroundColor: ['#ff794c', '#c2ef50', '#826aff', '#ff86a9', '#ffbf40'][i % 5],
              width: 6,
              height: i % 2 ? 13 : 6,
              borderRadius: i % 2 ? 2 : 6,
              opacity: v.interpolate({ inputRange: [0, 0.35, 0.78, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                {
                  translateX: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.sin(theta) * d],
                  }),
                },
                {
                  translateY: v.interpolate({
                    inputRange: [0, 0.8, 1],
                    outputRange: [0, Math.cos(theta) * d * 0.8, Math.cos(theta) * d + 26],
                  }),
                },
                {
                  rotate: v.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0deg', i * 54 + 'deg'],
                  }),
                },
              ],
            }}
          />
        )
      })}
    </View>
  )
}

export function Drift({
  children,
  range = 14,
  period = 4800,
}: {
  children: ReactNode
  range?: number
  period?: number
}) {
  const reduce = useContext(Reduced),
    v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (reduce) {
      v.setValue(0)
      return
    }
    const to = (x: number) =>
      Animated.timing(v, {
        toValue: x,
        duration: period,
        useNativeDriver: native,
        easing: Easing.inOut(Easing.sin),
        isInteraction: false,
      })
    const move = Animated.loop(Animated.sequence([to(1), to(0)]))
    move.start()
    return () => move.stop()
  }, [reduce, period, v])
  return (
    <Animated.View style={{ transform: [{ translateX: Animated.multiply(v, range) }] }}>
      {children}
    </Animated.View>
  )
}
