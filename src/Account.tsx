import { Spark } from './Sky'
import { StatusBar } from 'expo-status-bar'
import { Emblem } from './Emblem'
import { Recap } from './Recap'
import { Float, Beacon, Enter } from './Motion'
import { useState } from 'react'
import {
  Image,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Share,
  ActivityIndicator,
  Text,
} from 'react-native'
import { ArrowLeft, ArrowRight, Share2 } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import {
  Button,
  center,
  Dot,
  Face,
  faces,
  Field,
  green,
  ink,
  muted,
  pale,
  Pop,
  row,
  Sheet,
  T,
  Tap,
  useApp,
  useSize,
  card,
} from './ui'
import { Intent, Places } from './Plans'
import { windows, distance, duration } from './model'
import { post } from './api'
function Picker({ value, set }: { value: number; set: (i: number) => void }) {
  const { w } = useSize()
  return (
    <View style={{ ...row, flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
      {faces.map((_, i) => (
        <Tap
          label={'Avatar ' + (i + 1)}
          key={i}
          style={{
            ...center,
            width: '22%',
            borderRadius: 22,
            paddingVertical: 5,
            backgroundColor: i === value ? green : pale,
          }}
          onPress={() => set(i)}
        >
          <Face p={{ face: i }} size={Math.min(62, (w - 72) / 5)} />
        </Tap>
      ))}
    </View>
  )
}
export function SignIn({ start }: { start: (t: string) => Promise<void> }) {
  const { w, height, bottom, top, k } = useSize()
  const [page, set] = useState<'home' | 'create' | 'join' | 'login'>('home'),
    [login, user] = useState(''),
    [password, pass] = useState(''),
    [name, rename] = useState(''),
    [code, invite] = useState(''),
    [circle, title] = useState(''),
    [face, pick] = useState(0),
    [error, warn] = useState(''),
    [busy, wait] = useState(false)
  const auth = page === 'login'
  const submit = async () => {
    wait(true)
    warn('')
    try {
      const result = await post(auth ? 'login' : 'signup', '', {
        login,
        password,
        name,
        circle,
        face,
        code: page === 'join' ? code.trim() : undefined,
      })
      await start(result.token)
    } catch (e) {
      warn((e as Error).message)
    } finally {
      wait(false)
    }
  }
  if (page === 'home')
    return (
      <View style={{ flex: 1, backgroundColor: '#131428' }}>
        <StatusBar style="light" />
        <View style={{ flex: 1, overflow: 'hidden', minHeight: 120 }}>
          <Image
            source={require('../assets/evening.png')}
            style={{
              position: 'absolute',
              width: w * 1.57,
              height: w * 2.55,
              top: -w * 0.6,
              left: -w * 0.3,
            }}
          />
          <LinearGradient
            colors={['#13142877', '#13142811', '#13142833', '#131428']}
            locations={[0, 0.25, 0.64, 1]}
            style={{ flex: 1 }}
          />
          {[
            [0.22, 0.28, 2, 76],
            [0.81, 0.35, 1, 82],
            [0.48, 0.57, 0, 127],
            [0.17, 0.74, 3, 64],
            [0.82, 0.78, 4, 65],
          ].map(([x, y, face, d], i) => (
            <Pop
              key={i}
              delay={100 * i}
              style={{
                position: 'absolute',
                left: w * x! - (d! * k) / 2,
                top: (y! * 100 + '%') as `${number}%`,
                marginTop: (-d! * k) / 2,
                ...center,
              }}
            >
              {i === 2 && (
                <View
                  style={{ position: 'absolute', top: 0, width: d! * k, height: d! * k, ...center }}
                >
                  <Beacon size={125 * k} />
                </View>
              )}
              <Float seed={i} lift={7}>
                {face === 0 ? (
                  <Image
                    source={require('../assets/mascot.png')}
                    style={{ width: d! * k, height: d! * k }}
                  />
                ) : (
                  <Face p={{ face: face! }} size={d! * k} />
                )}
              </Float>
              {(i === 1 || i === 0 || i === 2) && height > 670 && (
                <View
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 5,
                    borderRadius: 24,
                    backgroundColor: i === 2 ? green : '#ffffffed',
                  }}
                >
                  <T size={14} bold={1} color={ink}>
                    {['Library', 'Café', 'You'][i]}
                  </T>
                </View>
              )}
            </Pop>
          ))}
        </View>
        <Enter delay={75} travel={24}>
          <View
            style={{
              paddingBottom: bottom + 10,
              paddingHorizontal: 26,
              alignItems: 'center',
              gap: 10,
            }}
          >
            <View style={{ ...row }}>
              <T bold={3} color="white" size={53 * k} style={{ letterSpacing: -2.65 }}>
                Campus
                <T color={green} bold={3} size={53 * k} style={{ letterSpacing: -2.65 }}>
                  Pal
                </T>
              </T>
              <View style={{ position: 'absolute', right: -19, top: 2 }}>
                <Float>
                  <Spark color="#ffb680" size={23} />
                </Float>
              </View>
            </View>
            <T
              color="#c3c4d9"
              size={17}
              style={{ textAlign: 'center', maxWidth: 305, lineHeight: 24, marginBottom: 13 * k }}
            >
              Meet friends between classes. Walk or focus to unlock new worlds together.
            </T>
            <Button style={{ width: '100%', backgroundColor: green }} onPress={() => set('create')}>
              <T bold={2}>Create a circle</T>
              <ArrowRight color={ink} size={18} />
            </Button>
            <Button
              style={{
                width: '100%',
                backgroundColor: '#28293f',
                borderWidth: 1,
                borderColor: '#393b53',
              }}
              onPress={() => set('join')}
            >
              <T color="white" bold={2}>
                Join with a code
              </T>
            </Button>
            <Tap onPress={() => set('login')} style={{ padding: 12 }}>
              <T color="#dcddec" bold={1}>
                Sign in
              </T>
            </Tap>
          </View>
        </Enter>
      </View>
    )
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: 'white' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: top + 12,
          paddingHorizontal: 23,
          gap: 12,
          paddingBottom: bottom + 22,
        }}
      >
        <Dot
          label="Back"
          onPress={() => {
            set('home')
            warn('')
          }}
        >
          <ArrowLeft color={ink} />
        </Dot>
        <T size={35} bold={3}>
          {auth ? 'Welcome back' : page === 'create' ? 'Create a circle' : 'Join your friends'}
        </T>
        {!auth && (
          <>
            <T color={muted}>Pick a face for the map.</T>
            <Picker value={face} set={pick} />
            <Field
              placeholder="Your display name"
              maxLength={20}
              value={name}
              onChangeText={rename}
            />
            {page === 'create' ? (
              <Field placeholder="Circle name" value={circle} maxLength={40} onChangeText={title} />
            ) : (
              <Field
                placeholder="Invite code"
                autoCapitalize="characters"
                value={code}
                onChangeText={invite}
              />
            )}
          </>
        )}
        <Field
          placeholder="Username"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          value={login}
          onChangeText={user}
        />
        <Field
          placeholder={auth ? 'Password' : 'Password (8+ characters)'}
          value={password}
          autoCapitalize="none"
          autoComplete={auth ? 'current-password' : 'new-password'}
          secureTextEntry
          onChangeText={pass}
          onSubmitEditing={submit}
        />
        {!auth && (
          <T size={13} color={muted}>
            Your circle sees your name, avatar and walking totals. You decide when to share a
            meeting spot.
          </T>
        )}
        {error && <T color="#b53625">{error}</T>}
        <Button disabled={busy} onPress={submit}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : auth ? (
            'Sign in'
          ) : page === 'join' ? (
            'Join circle'
          ) : (
            'Create circle'
          )}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
export function Profile({ notice }: { notice: string }) {
  const { me, s, send, logout, open, notify } = useApp(),
    [name, set] = useState(me.name),
    [face, pick] = useState(me.face)
  const [deleting, confirm] = useState(false),
    [password, pass] = useState('')
  if (deleting)
    return (
      <Sheet title="Delete account?" notice={notice}>
        <T>
          This permanently deletes your profile, walks, purchases and conversations for both people.
          This cannot be undone.
        </T>
        <Field
          placeholder="Confirm your password"
          secureTextEntry
          value={password}
          onChangeText={pass}
        />
        <Button
          disabled={!password}
          onPress={() => logout(password)}
          style={{ backgroundColor: '#b12d24' }}
        >
          Permanently delete account
        </Button>
        <Button
          light
          onPress={() => {
            pass('')
            confirm(false)
          }}
        >
          Cancel
        </Button>
      </Sheet>
    )
  return (
    <Sheet title="Your circle" subtitle={s.circle} notice={notice} icon={<Face p={me} size={67} />}>
      <View style={{ ...card, backgroundColor: '#eff9cd' }}>
        <T bold={2}>Invite friends</T>
        <T size={14}>
          Anyone with this code can join and see shared spots. Only send it to people you trust.
        </T>
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <Text selectable style={{ fontFamily: 'Strong', fontSize: 21, letterSpacing: 1.5 }}>
            {s.code}
          </Text>
          <Dot
            label="Share invite"
            onPress={async () => {
              try {
                const message = 'Join ' + s.circle + ' on CampusPal with code ' + s.code
                if (Platform.OS === 'web') {
                  await navigator.clipboard.writeText(message)
                  notify('Invite copied')
                } else await Share.share({ message })
              } catch {
                notify('Select the invite code to copy it.')
              }
            }}
          >
            <Share2 size={19} color={ink} />
          </Dot>
        </View>
      </View>
      <T bold={2}>My avatar</T>
      <Picker value={face} set={pick} />
      <Field placeholder="Display name" maxLength={20} value={name} onChangeText={set} />
      <Button
        onPress={async () => {
          if (await send('profile', { name, face })) open(null)
        }}
      >
        Save profile
      </Button>
      <Button light onPress={() => logout()}>
        Sign out
      </Button>
      <Tap onPress={() => confirm(true)} style={{ ...center, padding: 10 }}>
        <T size={14} color="#a4312a">
          Delete account
        </T>
      </Tap>
    </Sheet>
  )
}
export function Status({ notice }: { notice: string }) {
  const { me, send, open } = useApp(),
    [spot, set] = useState(me.place < 0 ? 7 : me.place),
    [activity, choose] = useState(me.activity),
    [minutes, duration] = useState(60)
  async function update(free: boolean) {
    if (await send('status', { free, place: spot, minutes, activity })) open(null)
  }
  return (
    <Sheet title="Where can you meet?" icon={<Face p={me} size={64} />} notice={notice}>
      <T color={muted} size={14}>
        Your circle sees a meeting spot and a time window. Your GPS position stays private.
      </T>
      <Intent id={activity} set={choose} />
      <T bold={2}>Meeting spot</T>
      <Places value={spot} set={set} />
      <T bold={2}>Free for</T>
      <View style={{ ...row, gap: 7 }}>
        {windows.map((n) => (
          <Tap
            key={n}
            style={{
              ...center,
              backgroundColor: n === minutes ? green : pale,
              borderRadius: 25,
              paddingVertical: 13,
              flex: 1,
            }}
            onPress={() => duration(n)}
          >
            <T bold={1} size={13}>
              {n >= 60 ? n / 60 + ' hr' : n + ' min'}
            </T>
          </Tap>
        ))}
      </View>
      <Button onPress={() => update(true)}>
        {minutes === 60 ? 'I’m free for an hour' : 'Share for ' + minutes + ' min'}
      </Button>
      {!!me.until && (
        <Button light onPress={() => update(false)}>
          Stop sharing
        </Button>
      )}
      <Button light onPress={() => open({ page: 'profile' })}>
        My profile & invites
      </Button>
    </Sheet>
  )
}
export function Stats({ notice }: { notice: string }) {
  const { s, open } = useApp()
  return (
    <Sheet title="My walks" notice={notice} subtitle={s.circle} plain>
      <Recap />
      <Button onPress={() => open({ page: 'walk' })}>
        <Emblem name="walk" size={26} />
        <T color="white" bold={1}>
          {s.walking ? 'Resume walk' : 'Start a walk'}
        </T>
      </Button>
      <T color={muted} size={14}>
        Rankings count your last 7, 30 or 365 days. Spending distance never lowers your rank.
      </T>
      {!s.history.length && <T>Take your first walk to start your history.</T>}
      {s.history.map((h, i) => (
        <View key={i} style={{ ...card, ...row, justifyContent: 'space-between' }}>
          <View style={{ flex: 1 }}>
            <T bold={2}>{h.buddy ? 'With ' + h.buddy : 'Solo walk'}</T>
            <T color={muted} size={13}>
              {new Date(h.at).toLocaleDateString()} · {duration(h.seconds)}
            </T>
          </View>
          <T bold={2}>{distance(h.meters)}</T>
        </View>
      ))}
    </Sheet>
  )
}
