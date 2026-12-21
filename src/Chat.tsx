import { useEffect, useRef, useState } from 'react'
import { View, ScrollView, TextInput, Image, Keyboard, ActivityIndicator } from 'react-native'
import { ArrowUp, MapPin, Paperclip, UserRoundPlus, Footprints } from 'lucide-react-native'
import * as Picker from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { awards, places, type Message, type Person } from './model'
import {
  Badge,
  Button,
  card,
  center,
  Face,
  green,
  ink,
  muted,
  Pop,
  row,
  Sheet,
  T,
  Tap,
  useApp,
  useSize,
} from './ui'
import { Title } from './Leaderboard'
import { Places } from './Account'
function status(p: Person) {
  return p.until > Date.now()
    ? places[p.place] +
        ' · free till ' +
        new Date(p.until).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Busy'
}
function preview(m: Message) {
  switch (m.kind) {
    case 'text':
      return m.body
    case 'badge':
      return awards[+m.body]![0]
    case 'invite':
      return (m.accepted ? 'Meeting at ' : 'Walk from ') + m.body
    case 'photo':
      return 'Photo'
    case 'wave':
      return 'Sent a wave'
  }
}
export function Chats() {
  const { me, s, open } = useApp(),
    { bottom } = useSize()
  const people = s.people
    .filter((p) => p.id !== me.id)
    .map((p) => ({
      p,
      last: s.messages.filter((m) => m.src === p.id || m.dst === p.id).at(-1),
      unread: s.messages.some((m) => m.src === p.id && !m.seen),
    }))
    .sort((a, b) => (b.last?.at || 0) - (a.last?.at || 0))
  return (
    <View style={{ flex: 1 }}>
      <Title
        title="Chats"
        label="Invite friends"
        onPress={() => open({ page: 'profile' })}
        caption={s.circle}
        icon={<UserRoundPlus color={ink} size={20} />}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 9, paddingBottom: bottom + 90 }}>
        {people.map(({ p, last, unread }) => (
          <Tap
            label={'Message ' + p.name}
            key={p.id}
            onPress={() => open({ page: 'chat', id: p.id })}
            style={{ ...card, ...row, padding: 13 }}
          >
            <Face p={p} size={61} />
            <View style={{ flex: 1, gap: 3 }}>
              <T bold={3} size={20} lines={1}>
                {p.name}
              </T>
              <T lines={1} size={14} color={unread ? ink : muted}>
                {last ? preview(last) : status(p)}
              </T>
            </View>
            {unread ? (
              <View
                style={{ backgroundColor: '#ff591e', width: 12, height: 12, borderRadius: 6 }}
              />
            ) : (
              !!p.until && (
                <View
                  style={{ width: 12, height: 12, borderRadius: 7, backgroundColor: '#98c324' }}
                />
              )
            )}
          </Tap>
        ))}
        {!people.length && (
          <View style={{ ...center, gap: 14, padding: 25, marginTop: 50 }}>
            <Badge size={135} id={3} />
            <T bold={3} size={26}>
              Who’s up for a walk?
            </T>
            <T color={muted} style={{ textAlign: 'center' }}>
              Share your circle code with a friend to start chatting and plan your first walk.
            </T>
            <Button onPress={() => open({ page: 'profile' })}>Invite a friend</Button>
          </View>
        )}
      </ScrollView>
    </View>
  )
}
function Photo({ id }: { id: number }) {
  const { photo } = useApp(),
    [uri, set] = useState(''),
    [full, show] = useState(false)
  useEffect(() => {
    photo(id)
      .then(set)
      .catch(() => set('failed'))
  }, [id])
  return (
    <Tap
      label="Expand photo"
      onPress={() => show(!full)}
      style={{ ...center, width: full ? 250 : 162, minHeight: 100 }}
    >
      {!uri ? (
        <ActivityIndicator />
      ) : uri === 'failed' ? (
        <T>Photo unavailable</T>
      ) : (
        <Image
          source={{ uri }}
          style={{
            width: '100%',
            height: full ? 315 : 192,
            borderRadius: 21,
            transform: [{ rotate: full ? '0deg' : '3deg' }],
          }}
          resizeMode={full ? 'contain' : 'cover'}
        />
      )}
    </Tap>
  )
}
function Bubble({ m, p }: { m: Message; p: Person }) {
  const { me, open, send } = useApp(),
    mine = m.src === me.id
  const accepted = !!m.accepted,
    expired = Date.now() - (m.accepted || m.at) > 7200000
  return (
    <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '88%' }}>
      {m.kind === 'photo' ? (
        <Photo id={m.id} />
      ) : m.kind === 'badge' ? (
        <View style={center}>
          <Badge size={118} id={+m.body} />
          <T bold={2} size={14}>
            {preview(m)}
          </T>
        </View>
      ) : m.kind === 'wave' ? (
        <Pop>
          <Face p={mine ? me : p} size={105} />
        </Pop>
      ) : m.kind === 'invite' ? (
        <View style={{ ...card, backgroundColor: accepted ? '#ebfcc0' : 'white' }}>
          <View style={{ ...row, gap: 8 }}>
            <Footprints size={18} color={ink} />
            <T bold={2}>Meet at {m.body}</T>
          </View>
          {expired ? (
            <T size={14} color={muted}>
              Invitation ended
            </T>
          ) : accepted ? (
            <Button onPress={() => open({ page: 'walk', id: p.id })}>Walk together</Button>
          ) : mine ? (
            <T size={14}>Waiting for {p.name}</T>
          ) : (
            <Button onPress={() => send('accept', { message: m.id })}>Accept walk</Button>
          )}
        </View>
      ) : (
        <View
          style={{
            backgroundColor: mine ? '#198bf9' : 'white',
            paddingVertical: 10,
            paddingHorizontal: 15,
            borderRadius: 22,
            borderBottomRightRadius: mine ? 6 : 22,
            borderBottomLeftRadius: mine ? 22 : 6,
          }}
        >
          <T color={mine ? 'white' : ink}>{m.body}</T>
        </View>
      )}
    </View>
  )
}
export function Chat({ p, notice }: { p: Person; notice: string }) {
  const { s, send, me, notify } = useApp()
  const [text, set] = useState(''),
    [invite, toggle] = useState(false),
    [spot, choose] = useState(p.place < 0 ? 7 : p.place),
    [busy, wait] = useState(false)
  const messages = s.messages.filter((m) => m.src === p.id || m.dst === p.id)
  const last = messages.at(-1)?.id,
    unread = messages.filter((m) => m.src === p.id && !m.seen).at(-1)?.id
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null)
  function end() {
    requestAnimationFrame(() => ref.current?.scrollToEnd({ animated: true }))
  }
  useEffect(() => {
    if (unread) void send('seen', { to: p.id, last: unread })
  }, [unread, p.id])
  useEffect(end, [last])
  async function deliver(kind: string, body?: string | number) {
    if (busy) return
    wait(true)
    const result = await send('message', { to: p.id, kind, body })
    if (result) {
      if (kind === 'text') set('')
      toggle(false)
    }
    wait(false)
  }
  async function attach() {
    try {
      const picked = await Picker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 })
      const file = picked.assets?.[0]
      if (!file) return
      const image = ImageManipulator.manipulate(file.uri)
      if (Math.max(file.width, file.height) > 1080)
        image.resize(file.width > file.height ? { width: 1080 } : { height: 1080 })
      const result = await (
        await image.renderAsync()
      ).saveAsync({ format: SaveFormat.JPEG, compress: 0.74, base64: true })
      await deliver('photo', result.base64)
    } catch {
      notify('Could not attach this photo. Try a different image.')
    }
  }
  return (
    <Sheet
      title={p.name}
      icon={<Face p={p} size={77} />}
      subtitle={status(p)}
      notice={notice}
      full
      plain
    >
      <ScrollView
        ref={ref}
        style={{ flex: 1 }}
        onLayout={end}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 15, gap: 10, flexGrow: 1, justifyContent: 'flex-end' }}
      >
        <T size={13} color={muted} style={{ textAlign: 'center', marginBottom: 12 }}>
          {messages.length
            ? new Date(messages[0]!.at).toLocaleDateString()
            : 'Say hello or suggest a meeting spot.'}
        </T>
        {messages.map((m) => (
          <Bubble key={m.id} p={p} m={m} />
        ))}
      </ScrollView>
      {invite && (
        <View style={{ ...card, margin: 12 }}>
          <T bold={2}>Invite {p.name} for a walk</T>
          <Places value={spot} set={choose} />
          <Button disabled={busy} onPress={() => deliver('invite', spot)}>
            Send invitation
          </Button>
        </View>
      )}
      <View style={{ ...row, gap: 8, paddingHorizontal: 14, paddingVertical: 7 }}>
        <Tap
          label="Plan a walk"
          style={{
            ...center,
            width: 48,
            height: 48,
            borderRadius: 30,
            backgroundColor: invite ? green : 'white',
          }}
          onPress={() => {
            Keyboard.dismiss()
            toggle(!invite)
          }}
        >
          <MapPin color={ink} size={21} />
        </Tap>
        <View
          style={{
            ...row,
            flex: 1,
            backgroundColor: '#fff',
            borderRadius: 25,
            paddingHorizontal: 5,
          }}
        >
          <TextInput
            style={{
              flex: 1,
              minWidth: 0,
              width: 0,
              fontSize: 16,
              color: ink,
              fontFamily: 'Body',
              paddingHorizontal: 10,
              height: 48,
            }}
            placeholderTextColor="#96969e"
            placeholder={'Message ' + p.name}
            value={text}
            editable={!busy}
            onFocus={() => toggle(false)}
            onChangeText={set}
            maxLength={1500}
            submitBehavior="submit"
            returnKeyType="send"
            onSubmitEditing={() => {
              if (text.trim()) void deliver('text', text)
            }}
          />
          {busy ? (
            <ActivityIndicator />
          ) : text.trim() ? (
            <Tap
              label="Send"
              onPress={() => deliver('text', text)}
              style={{
                ...center,
                backgroundColor: '#198bf9',
                width: 39,
                height: 39,
                borderRadius: 22,
              }}
            >
              <ArrowUp color="white" />
            </Tap>
          ) : (
            <>
              <Tap label="Send photo" onPress={attach} style={{ padding: 10 }}>
                <Paperclip color={muted} size={20} />
              </Tap>
              <Tap label="Send a wave" onPress={() => deliver('wave')}>
                <Face p={me} size={40} />
              </Tap>
            </>
          )}
        </View>
      </View>
    </Sheet>
  )
}
