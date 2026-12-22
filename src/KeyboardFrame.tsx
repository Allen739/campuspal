import { useEffect, useState, type ReactNode } from 'react'
import { Keyboard, KeyboardAvoidingView, Platform, View } from 'react-native'

// A transparent Android modal can be resized independently from the Activity.
// Measure the modal itself so we only consume overlap the OS hasn't removed.
export function KeyboardFrame({ children }: { children: ReactNode }) {
  const [height, measure] = useState(0)
  const [edge, update] = useState<number>()
  useEffect(() => {
    if (Platform.OS === 'web') {
      const viewport = window.visualViewport
      if (!viewport) return
      const resize = () => update(viewport.height + viewport.offsetTop)
      resize()
      viewport.addEventListener('resize', resize)
      viewport.addEventListener('scroll', resize)
      return () => {
        viewport.removeEventListener('resize', resize)
        viewport.removeEventListener('scroll', resize)
      }
    }
    if (Platform.OS === 'android') {
      update(Keyboard.metrics()?.screenY)
      const show = Keyboard.addListener('keyboardDidShow', (e) => update(e.endCoordinates.screenY))
      const hide = Keyboard.addListener('keyboardDidHide', () => update(undefined))
      return () => {
        show.remove()
        hide.remove()
      }
    }
  }, [])
  return (
    <View style={{ flex: 1 }} onLayout={(e) => measure(e.nativeEvent.layout.height)}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{
          flex: 1,
          justifyContent: 'flex-end',
          alignItems: 'center',
          marginBottom: edge == null ? 0 : Math.max(0, height - edge),
        }}
      >
        {children}
      </KeyboardAvoidingView>
    </View>
  )
}
