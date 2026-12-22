import { Reduced } from './Motion'
export { Face, faces } from './Pal'
export { Badge } from './Badge'
export { Accessory } from './Wearables'
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import {
  Animated,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  StyleSheet,
  PanResponder,
  KeyboardAvoidingView,
  Modal,
  type TextInputProps,
  type TextStyle,
  type StyleProp,
  type ViewStyle,
  useWindowDimensions,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ChevronDown } from 'lucide-react-native'
import { BlurView } from 'expo-blur'
import type { Person, Snapshot } from './model'
export const ink = '#131315',
  green = '#c6ef42',
  muted = '#71717a',
  pale = '#eeeef1'
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center' }
export const center: ViewStyle = { alignItems: 'center', justifyContent: 'center' }
export const card: ViewStyle = { backgroundColor: '#fff', borderRadius: 25, padding: 16, gap: 10 }
export type Layer = {
  page:
    | 'gift'
    | 'free'
    | 'place'
    | 'profile'
    | 'status'
    | 'stats'
    | 'chat'
    | 'badges'
    | 'walk'
    | 'wardrobe'
    | 'atlas'
    | 'preview'
    | 'cottage'
    | 'reward'
    | 'focus'
  id?: number
}
export type Session = {
  s: Snapshot
  me: Person
  open: (l: Layer | null) => void
  send: (path: string, p?: object) => Promise<Snapshot | undefined>
  photo: (id: number) => Promise<string>
  notify: (t: string) => void
  logout: (password?: string) => void
  go: (i: number) => void
}
export const Context = createContext<Session>(null!)
export const useApp = () => useContext(Context)
export function useSize() {
  const { width, height } = useWindowDimensions(),
    inset = useSafeAreaInsets()
  const w = Math.min(width, 540),
    bottom = Math.max(14, inset.bottom),
    top = Math.max(inset.top, Platform.OS === 'web' ? 28 : 12)
  return { w, height, top, bottom, k: Math.min(w / 402, height / 830, 1.15) }
}
export function T({
  children,
  size = 16,
  bold = 0,
  color = ink,
  style,
  lines,
}: {
  children: ReactNode
  size?: number
  bold?: number
  color?: string
  style?: StyleProp<TextStyle>
  lines?: number
}) {
  return (
    <Text
      maxFontSizeMultiplier={1.35}
      numberOfLines={lines}
      style={[
        {
          fontFamily: ['Body', 'Medium', 'Strong', 'Round'][bold],
          color,
          fontSize: size,
          letterSpacing: size > 24 ? -1.25 : -0.25,
          includeFontPadding: false,
        },
        style,
      ]}
    >
      {children}
    </Text>
  )
}
const Press = Animated.createAnimatedComponent(Pressable)
export function Tap({
  children,
  onPress,
  label,
  style,
  disabled = false,
}: {
  children: ReactNode
  onPress: () => void
  label?: string
  style?: StyleProp<ViewStyle>
  disabled?: boolean
}) {
  const reduce = useContext(Reduced)
  const v = useRef(new Animated.Value(1)).current
  const press = (down: boolean) => {
    if (reduce) return
    Animated.spring(v, {
      toValue: down ? 0.943 : 1,
      damping: down ? 30 : 14,
      stiffness: 450,
      mass: 0.65,
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }
  const shape = StyleSheet.flatten(style)
  const transform = Array.isArray(shape?.transform) ? shape.transform : []
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPressIn={() => press(true)}
      onPressOut={() => press(false)}
      onPress={onPress}
      style={[
        style,
        !reduce && { transform: [...transform, { scale: v }] },
        disabled && { opacity: 0.48 },
      ]}
    >
      {children}
    </Press>
  )
}
export function Button({
  children,
  onPress,
  light = false,
  disabled = false,
  style,
}: {
  children: ReactNode
  onPress: () => void
  light?: boolean
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}) {
  return (
    <Tap
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          ...row,
          ...center,
          minHeight: 53,
          paddingHorizontal: 14,
          borderRadius: 30,
          backgroundColor: light ? '#eaeaec' : ink,
          gap: 8,
        },
        style,
      ]}
    >
      {typeof children === 'string' ? (
        <T bold={1} color={light ? ink : 'white'}>
          {children}
        </T>
      ) : (
        children
      )}
    </Tap>
  )
}
export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#85858d"
      {...props}
      style={[
        {
          fontFamily: 'Body',
          fontSize: 16,
          backgroundColor: '#f2f2f5',
          borderRadius: 20,
          minHeight: 51,
          paddingHorizontal: 16,
          color: ink,
        },
        props.style,
      ]}
    />
  )
}
export function Dot({
  onPress,
  label,
  children,
}: {
  onPress: () => void
  label: string
  children: ReactNode
}) {
  return (
    <Tap
      label={label}
      onPress={onPress}
      style={{ ...center, backgroundColor: '#1010200c', width: 44, height: 44, borderRadius: 30 }}
    >
      {children}
    </Tap>
  )
}
export function Pop({
  children,
  delay = 0,
  style,
}: {
  children: ReactNode
  delay?: number
  style?: StyleProp<ViewStyle>
}) {
  const reduce = useContext(Reduced)
  const v = useRef(new Animated.Value(reduce ? 1 : 0)).current
  useEffect(() => {
    if (reduce) {
      v.setValue(1)
      return
    }
    const a = Animated.spring(v, {
      toValue: 1,
      damping: 12,
      stiffness: 180,
      delay,
      useNativeDriver: Platform.OS !== 'web',
    })
    a.start()
    return () => a.stop()
  }, [v, delay, reduce])
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v.interpolate({
            inputRange: [0, 0.65],
            outputRange: [0, 1],
            extrapolate: 'clamp',
          }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.72, 1] }) },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  )
}
export function Sheet({
  children,
  title,
  subtitle,
  icon,
  action,
  full = false,
  plain = false,
  notice,
}: {
  children: ReactNode
  title: string
  subtitle?: string
  icon?: ReactNode
  action?: ReactNode
  full?: boolean
  plain?: boolean
  notice: string
}) {
  const { open } = useApp(),
    { height, w, bottom, top } = useSize()
  const reduce = useContext(Reduced)
  const y = useRef(new Animated.Value(reduce ? 0 : height)).current
  const rise = () =>
    Animated.spring(y, {
      toValue: 0,
      damping: 27,
      stiffness: 290,
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  const close = () =>
    Animated.timing(y, {
      toValue: height,
      duration: reduce ? 0 : 210,
      useNativeDriver: Platform.OS !== 'web',
    }).start(() => open(null))
  useEffect(rise, [])
  const pan = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 4,
    onPanResponderMove: (_, g) => y.setValue(Math.max(0, g.dy)),
    onPanResponderRelease: (_, g) => (g.dy > 90 || g.vy > 1 ? close() : rise()),
    onPanResponderTerminate: rise,
  })
  return (
    <Modal transparent visible onRequestClose={close} statusBarTranslucent>
      <Animated.View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            opacity: y.interpolate({
              inputRange: [0, height],
              outputRange: [1, 0],
              extrapolate: 'clamp',
            }),
          },
        ]}
      >
        <BlurView
          intensity={24}
          style={[StyleSheet.absoluteFill, { backgroundColor: '#13131d55' }]}
        />
      </Animated.View>
      <KeyboardAvoidingView
        style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable accessibilityLabel="Dismiss" style={StyleSheet.absoluteFill} onPress={close} />
        <Animated.View
          style={{
            width: w,
            maxHeight: height - top - 10,
            height: full ? height * 0.877 : undefined,
            flexShrink: 1,
            borderTopLeftRadius: 38,
            borderTopRightRadius: 38,
            paddingBottom: bottom + 8,
            backgroundColor: plain ? '#f2f2f5' : '#fdfdfd',
            transform: [{ translateY: y }],
          }}
        >
          <View
            {...pan.panHandlers}
            style={{ ...row, paddingHorizontal: 19, minHeight: 84, gap: 10 }}
          >
            <View
              style={{
                position: 'absolute',
                top: 9,
                width: 38,
                height: 5,
                borderRadius: 4,
                backgroundColor: '#cfcfd3',
                left: w / 2 - 19,
              }}
            />
            {icon && <View style={{ marginTop: -24 }}>{icon}</View>}
            <View style={{ flex: 1 }}>
              <T size={23} bold={3} lines={1}>
                {title}
              </T>
              {subtitle && (
                <T size={14} color={muted} lines={2}>
                  {subtitle}
                </T>
              )}
            </View>
            {action}
            <Dot label="Close" onPress={close}>
              <ChevronDown size={22} color={ink} />
            </Dot>
          </View>
          {full ? (
            children
          ) : (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10, gap: 12 }}
            >
              {children}
            </ScrollView>
          )}
          {notice && (
            <View
              pointerEvents="none"
              style={{
                ...center,
                backgroundColor: ink,
                borderRadius: 24,
                padding: 14,
                position: 'absolute',
                top: 72,
                alignSelf: 'center',
                maxWidth: '90%',
              }}
            >
              <T color="white">{notice}</T>
            </View>
          )}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
