import { useState } from 'react'
import { View, Linking, ScrollView, Platform } from 'react-native'
import {
  Coffee,
  Footprints,
  BookOpen,
  Utensils,
  MapPinned,
  Navigation,
  Check,
  MapPin,
} from 'lucide-react-native'
import * as Location from 'expo-location'
import { activities, places, type Person, type Pin, type Message } from './model'
import {
  green,
  ink,
  muted,
  pale,
  card,
  row,
  center,
  T,
  Tap,
  Button,
  Field,
  useApp,
  useSize,
} from './ui'

export const icons = [Footprints, Utensils, BookOpen, Coffee]
export function Intent({ id, set }: { id: number; set: (n: number) => void }) {
  return (
    <View style={{ ...row, gap: 6 }}>
      {activities.map((title, i) => {
        const Icon = icons[i]!
        return (
          <Tap
            key={title}
            onPress={() => set(i)}
            style={{
              flex: 1,
              ...center,
              paddingVertical: 11,
              borderRadius: 19,
              gap: 5,
              backgroundColor: i === id ? ink : pale,
            }}
          >
            <Icon size={20} color={i === id ? green : ink} />
            <T size={13} bold={1} color={i === id ? 'white' : ink}>
              {title}
            </T>
          </Tap>
        )
      })}
    </View>
  )
}
export function InviteForm({ p, close }: { p: Person; close: () => void }) {
  const { notify, send } = useApp(),
    { height } = useSize()
  const [spot, choose] = useState(p.place < 0 ? 7 : p.place),
    [activity, set] = useState(p.activity),
    [note, type] = useState(''),
    [pin, attach] = useState<Pin>(),
    [busy, wait] = useState(false)
  async function locate() {
    if (pin) {
      attach(undefined)
      return
    }
    wait(true)
    try {
      const allowed = await Location.requestForegroundPermissionsAsync()
      if (!allowed.granted) {
        notify('Location permission is off. Send a named spot instead.')
        return
      }
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      })
      attach({ latitude: +coords.latitude.toFixed(5), longitude: +coords.longitude.toFixed(5) })
    } catch {
      notify('Could not find your position. Add a landmark instead.')
    } finally {
      wait(false)
    }
  }
  async function invite() {
    wait(true)
    const ok = await send('message', {
      to: p.id,
      kind: 'invite',
      body: spot,
      note: note.trim(),
      activity,
      pin,
    })
    wait(false)
    if (ok) close()
  }
  return (
    <ScrollView
      keyboardShouldPersistTaps="handled"
      style={{ maxHeight: height * 0.55, margin: 10, borderRadius: 28, backgroundColor: 'white' }}
      contentContainerStyle={{ padding: 15, gap: 12 }}
    >
      <T size={20} bold={3}>
        Meet up with {p.name}
      </T>
      <Intent id={activity} set={set} />
      <Places value={spot} set={choose} />
      <Field
        placeholder="Landmark or time (optional)"
        value={note}
        onChangeText={type}
        maxLength={60}
      />
      <Tap disabled={busy} onPress={locate} style={{ ...row, gap: 11, padding: 5 }}>
        <MapPinned size={21} color={pin ? '#527914' : ink} />
        <View style={{ flex: 1, gap: 3 }}>
          <T bold={2} size={14}>
            {pin ? 'Remove my current location' : 'Attach my current location'}
          </T>
          <T color={muted} size={12}>
            {pin
              ? 'Only ' + p.name + ' can see this pin until the plan ends.'
              : 'Optional. Adds a precise pin when you send.'}
          </T>
        </View>
      </Tap>
      <Button disabled={busy} onPress={invite}>
        {busy ? 'One moment…' : 'Send invitation'}
      </Button>
    </ScrollView>
  )
}
export function PlanCard({ m, p }: { m: Message; p: Person }) {
  const { me, send, open, notify } = useApp()
  const mine = me.id === m.src,
    accepted = !!m.accepted,
    expired = !!m.closed || Date.now() >= m.expires
  const Icon = icons[m.activity]!
  async function directions() {
    if (!m.pin) return
    const position = m.pin.latitude + ',' + m.pin.longitude
    try {
      await Linking.openURL(
        Platform.OS === 'ios'
          ? 'https://maps.apple.com/?dirflg=w&daddr=' + position
          : 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=' + position,
      )
    } catch {
      notify('Could not open maps.')
    }
  }
  return (
    <View
      style={{
        ...card,
        backgroundColor: accepted && !expired ? '#e4f9ac' : 'white',
        minWidth: 207,
      }}
    >
      <View style={{ ...row, gap: 7 }}>
        <Icon size={18} color={ink} />
        <T bold={2} size={14}>
          {activities[m.activity]} · {m.body}
        </T>
      </View>
      {!!m.note && <T size={15}>{m.note}</T>}
      {expired ? (
        <T size={14} color={muted}>
          Plan ended
        </T>
      ) : (
        <>
          {m.pin && (
            <Tap style={{ ...row, gap: 7, paddingVertical: 6 }} onPress={directions}>
              <Navigation size={16} color={ink} />
              <T bold={2} size={14}>
                Walking directions
              </T>
            </Tap>
          )}
          {accepted ? (
            <>
              <View style={{ ...row, gap: 4 }}>
                <Check size={15} color="#41750c" />
                <T size={13} color="#365808">
                  Confirmed
                </T>
              </View>
              <Button onPress={() => open({ page: 'walk', id: p.id })}>Walk together</Button>
              <Tap
                style={{ ...center, padding: 6 }}
                onPress={() =>
                  send('message', {
                    kind: 'text',
                    body: 'I’m on my way to ' + m.body + '!',
                    to: p.id,
                    reply: m.id,
                  })
                }
              >
                <T bold={2} size={14}>
                  I’m on my way
                </T>
              </Tap>
            </>
          ) : mine ? (
            <T size={14}>Waiting for {p.name}</T>
          ) : (
            <Button onPress={() => send('accept', { message: m.id })}>
              {m.activity === 0 ? 'Accept walk' : 'Accept plan'}
            </Button>
          )}
          <Tap
            onPress={() => send('dismiss', { message: m.id })}
            style={{ ...center, paddingVertical: 6 }}
          >
            <T size={13} color="#694539">
              {accepted ? 'End plan' : mine ? 'Cancel invitation' : 'Decline'}
            </T>
          </Tap>
        </>
      )}
    </View>
  )
}
export function Overlap({ person }: { person: Person }) {
  const { me } = useApp()
  const now = Date.now(),
    until = Math.min(me.until, person.until)
  const minutes = Math.max(0, Math.floor((until - now) / 60000))
  if (!minutes) return null
  return (
    <View
      style={{
        ...row,
        paddingVertical: 7,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: '#e7f7c0',
        gap: 4,
        alignSelf: 'center',
        maxWidth: '95%',
      }}
    >
      <MapPin size={14} color={ink} />
      <T lines={1} size={13} bold={1}>
        {minutes} min free together · {activities[person.activity]} at {places[person.place]}
      </T>
    </View>
  )
}
export function Places({ value, set }: { value: number; set: (n: number) => void }) {
  return (
    <View style={{ ...row, flexWrap: 'wrap', gap: 8 }}>
      {places.map((p, i) => (
        <Tap
          key={i}
          onPress={() => set(i)}
          style={{
            ...row,
            paddingHorizontal: 14,
            paddingVertical: 13,
            borderRadius: 23,
            gap: 5,
            backgroundColor: value === i ? green : pale,
          }}
        >
          <MapPin color={ink} size={14} />
          <T size={14} bold={1}>
            {p}
          </T>
        </Tap>
      ))}
    </View>
  )
}
