import { Postcard } from './world/Mail'
import { destination } from './journey'
import { Emblem } from './Emblem'
import { useEffect, useRef, useState } from 'react'
import {
  View,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  Keyboard,
  ActivityIndicator,
} from 'react-native'
import { MapPin, Paperclip, UserRoundPlus, Heart, Reply, X, Search } from 'lucide-react-native'
import * as Picker from 'expo-image-picker'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import { products, activities, awards, places, type Message, type Person } from './model'
import {
  Accessory,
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
import { InviteForm, PlanCard, Overlap } from './Plans'
function status(p: Person) {
  return p.until > Date.now()
    ? places[p.place] +
        ' · free till ' +
        new Date(p.until).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Busy'
}
function preview(m: Message) {
  switch (m.kind) {
    case 'postcard':
      return 'Postcard from ' + destination(+m.body).name
    case 'gift':
      return 'Gift · ' + products[+m.body]
    case 'text':
      return m.body
    case 'badge':
      return awards[+m.body]![0]
    case 'invite':
      return m.closed
        ? 'Plan ended'
        : (m.accepted
            ? 'Meeting at '
            : m.activity === 0
              ? 'Walk from '
              : activities[m.activity] + ' at ') + m.body
    case 'photo':
      return 'Photo'
    case 'wave':
      return 'Sent a wave'
  }
}
export function Chats() {
  const { me, s, open } = useApp(),
    { bottom } = useSize()
  const [query, search] = useState('')
  const people = s.people
    .filter((p) => p.id !== me.id && p.name.toLowerCase().includes(query.trim().toLowerCase()))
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
        {s.people.length > 1 && (
          <View
            style={{
              ...row,
              paddingHorizontal: 15,
              backgroundColor: 'white',
              borderRadius: 22,
              gap: 8,
            }}
          >
            <Search size={18} color={muted} />
            <TextInput
              placeholder="Find a friend"
              placeholderTextColor={muted}
              style={{
                fontFamily: 'Body',
                fontSize: 15,
                minWidth: 0,
                flex: 1,
                height: 47,
                color: ink,
              }}
              value={query}
              onChangeText={search}
            />
            {!!query && (
              <Tap label="Clear search" onPress={() => search('')}>
                <X color={ink} size={19} />
              </Tap>
            )}
          </View>
        )}
        {s.people.some((p) => p.id !== me.id && p.until > Date.now()) && (
          <>
            <T size={14} bold={2} style={{ marginTop: 8 }}>
              Free now
            </T>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 9, paddingVertical: 5 }}
            >
              {people
                .filter(({ p }) => p.until > Date.now())
                .map(({ p }) => (
                  <Tap
                    key={p.id}
                    label={'Meet ' + p.name}
                    onPress={() => open({ page: 'chat', id: p.id })}
                    style={{
                      ...center,
                      gap: 4,
                      backgroundColor:
                        p.activity === me.activity && me.until > Date.now() ? '#e3f9a4' : 'white',
                      borderRadius: 24,
                      padding: 12,
                      width: 109,
                    }}
                  >
                    <Face p={p} size={53} />
                    <T bold={2} size={14} lines={1}>
                      {p.name}
                    </T>
                    <T size={12}>
                      {activities[p.activity]} · {Math.ceil((p.until - Date.now()) / 60000)}m
                    </T>
                  </Tap>
                ))}
            </ScrollView>
            <T size={14} bold={2} style={{ marginVertical: 6 }}>
              Messages
            </T>
          </>
        )}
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
                {s.typing.includes(p.id) ? 'Typing…' : last ? preview(last) : status(p)}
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
        {!people.length && !!query && <T color={muted}>No matching friends.</T>}
        {!people.length && !query && (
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
function Bubble({ m, p, reply }: { m: Message; p: Person; reply: () => void }) {
  const { me, open, send } = useApp(),
    mine = m.src === me.id
  const [actions, show] = useState(false)
  return (
    <View
      style={{
        alignSelf: mine ? 'flex-end' : 'flex-start',
        maxWidth: '90%',
        gap: 3,
        alignItems: mine ? 'flex-end' : 'flex-start',
      }}
    >
      {m.quote && (
        <View
          style={{ borderLeftWidth: 3, paddingLeft: 7, borderColor: '#a4be68', marginVertical: 4 }}
        >
          <T lines={2} color={muted} size={13}>
            {m.quote}
          </T>
        </View>
      )}
      {m.kind === 'postcard' ? (
        <Postcard island={+m.body} from={mine ? me.name : p.name} />
      ) : m.kind === 'photo' ? (
        <Photo id={m.id} />
      ) : m.kind === 'gift' ? (
        <Tap
          onPress={() => open({ page: 'wardrobe' })}
          style={{ ...card, ...center, backgroundColor: '#ffefc8' }}
        >
          <Accessory id={Number(m.body)} size={97} />
          <T bold={2}>{products[Number(m.body)]}</T>
          <T size={13}>{mine ? 'Gift sent' : 'In your wardrobe'}</T>
        </Tap>
      ) : m.kind === 'badge' ? (
        <Pop style={center}>
          <Badge size={118} id={+m.body} />
          <T bold={2} size={14}>
            {preview(m)}
          </T>
        </Pop>
      ) : m.kind === 'wave' ? (
        <Pop>
          <Face p={mine ? me : p} size={105} />
        </Pop>
      ) : m.kind === 'invite' ? (
        <PlanCard m={m} p={p} />
      ) : (
        <Pressable
          onPress={() => show(!actions)}
          onLongPress={reply}
          style={{
            backgroundColor: mine ? '#187df5' : 'white',
            paddingVertical: 11,
            paddingHorizontal: 15,
            borderRadius: 22,
            borderBottomRightRadius: mine ? 6 : 22,
            borderBottomLeftRadius: mine ? 22 : 6,
          }}
        >
          <T color={mine ? 'white' : ink}>{m.body}</T>
        </Pressable>
      )}
      <View style={{ ...row, gap: 5 }}>
        {!mine && (
          <Tap
            label={m.heart ? 'Remove heart' : 'Heart message'}
            onPress={() => send('heart', { message: m.id, active: !m.heart })}
            style={{ padding: 6 }}
          >
            <Heart
              size={15}
              color={m.heart ? '#ff3662' : '#83848b'}
              fill={m.heart ? '#ff3662' : 'none'}
            />
          </Tap>
        )}
        {mine && !!m.heart && <Heart color="#ff3662" size={16} fill="#ff3662" />}
        <Tap label="Reply to message" onPress={reply} style={{ padding: 6 }}>
          <Reply size={15} color="#7d7e88" />
        </Tap>
        {(mine || actions) && (
          <T size={11} color={muted}>
            {new Date(m.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            {mine && m.seen ? ' · Seen' : ''}
          </T>
        )}
      </View>
    </View>
  )
}
export function Chat({ p, notice, plan = false }: { p: Person; notice: string; plan?: boolean }) {
  const { s, send, me, notify } = useApp()
  const [text, set] = useState(''),
    [invite, toggle] = useState(plan),
    [reply, quote] = useState<Message>(),
    [busy, wait] = useState(false)
  const [linesHeight, resize] = useState(48)
  const lastTyped = useRef(0),
    input = useRef<React.ComponentRef<typeof TextInput>>(null)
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
  useEffect(end, [last, reply, invite])
  async function deliver(kind: string, body?: string | number) {
    if (busy) return
    wait(true)
    const result = await send('message', { to: p.id, kind, body, reply: reply?.id })
    if (result) {
      if (kind === 'text') set((current) => (current === body ? '' : current))
      quote(undefined)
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
      {!invite && <Overlap person={p} />}
      <ScrollView
        ref={ref}
        style={{ flex: 1 }}
        onLayout={end}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 15, gap: 10, flexGrow: 1, justifyContent: 'flex-end' }}
      >
        <T size={13} color={muted} style={{ textAlign: 'center', marginBottom: 12 }}>
          {messages.length
            ? new Date(messages[0]!.at).toLocaleDateString()
            : 'Say hello or suggest a meeting spot.'}
        </T>
        {messages.map((m) => (
          <Bubble
            key={m.id}
            p={p}
            m={m}
            reply={() => {
              quote(m)
              toggle(false)
              input.current?.focus()
            }}
          />
        ))}
      </ScrollView>
      {s.typing.includes(p.id) && (
        <View style={{ ...row, paddingLeft: 21, gap: 5 }}>
          <Face p={p} size={29} />
          <T color={muted} size={14}>
            {p.name} is typing…
          </T>
        </View>
      )}
      {invite && <InviteForm p={p} close={() => toggle(false)} />}
      {reply && !invite && (
        <View
          style={{
            ...row,
            backgroundColor: 'white',
            marginHorizontal: 14,
            borderRadius: 19,
            paddingHorizontal: 14,
            paddingVertical: 8,
            gap: 10,
          }}
        >
          <Reply color={ink} size={17} />
          <View style={{ flex: 1 }}>
            <T size={13} bold={2}>
              {reply.src === me.id ? 'You' : p.name}
            </T>
            <T size={13} lines={1}>
              {preview(reply)}
            </T>
          </View>
          <Tap label="Cancel reply" style={{ padding: 6 }} onPress={() => quote(undefined)}>
            <X size={18} color={ink} />
          </Tap>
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
              height: text ? linesHeight : 48,
              paddingVertical: 12,
              lineHeight: 22,
            }}
            multiline
            onContentSizeChange={(e) =>
              resize(Math.min(108, Math.max(48, Math.ceil(e.nativeEvent.contentSize.height) + 4)))
            }
            placeholderTextColor="#96969e"
            placeholder={'Message ' + p.name}
            value={text}
            onFocus={() => {
              toggle(false)
              end()
            }}
            ref={input}
            onChangeText={(value) => {
              set(value)
              if (value.trim() && Date.now() - lastTyped.current > 2400) {
                lastTyped.current = Date.now()
                void send('typing', { to: p.id })
              }
            }}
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
              <Emblem name="send" size={26} />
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
