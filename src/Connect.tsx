import { useState } from 'react'
import { Image, View, KeyboardAvoidingView, ScrollView, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { StatusBar } from 'expo-status-bar'
import { connect } from './api'
import { Float, feedback } from './Motion'
import { Button, Field, T, green, center, useSize } from './ui'

export function Connect({ onReady }: { onReady: () => void }) {
  const [input, edit] = useState(''),
    [message, notify] = useState(''),
    [busy, wait] = useState(false)
  const { top, bottom } = useSize()
  async function join() {
    if (busy) return
    wait(true)
    notify('')
    try {
      await connect(input)
      feedback(true)
      onReady()
    } catch (e) {
      notify((e as Error).message)
    } finally {
      wait(false)
    }
  }
  return (
    <LinearGradient colors={['#343363', '#131428']} style={{ flex: 1 }}>
      <StatusBar style="light" />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'center',
            gap: 18,
            paddingHorizontal: 24,
            paddingTop: top + 18,
            paddingBottom: bottom + 24,
          }}
        >
          <View style={center}>
            <Float lift={9}>
              <Image source={require('../assets/mascot.png')} style={{ width: 134, height: 134 }} />
            </Float>
          </View>
          <T size={35} color="white" bold={3}>
            Connect to CampusPal
          </T>
          <T color="#d1d0ea" style={{ lineHeight: 24 }}>
            Paste the server link shared by your circle organizer. Only use a link you trust. You’ll
            enter the invite code after connecting.
          </T>
          <Field
            placeholder="https://your-circle.onrender.com"
            accessibilityLabel="Server address"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={input}
            onChangeText={edit}
            editable={!busy}
            onSubmitEditing={join}
          />
          {!!message && <T color="#ffb999">{message}</T>}
          <Button
            light
            disabled={!input.trim() || busy}
            style={{ backgroundColor: green }}
            onPress={join}
          >
            {busy ? 'Waking the server…' : 'Connect'}
          </Button>
          <T size={14} color="#c6c5de">
            The free server can take a minute to wake up.
          </T>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  )
}
