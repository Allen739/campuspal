import { Arcade } from './src/arcade/Arcade'
import { Invite } from './src/Invite'
import { Trail } from './src/world/Trail'
import { useAlerts } from './src/Alerts'
import { Connect } from './src/Connect'
import { Atlas, CottageSheet, Preview, Focus, Reward } from './src/Atlas'
import { useContext, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, Animated, AppState, BackHandler, Platform, View } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { Inter_400Regular as Body } from '@expo-google-fonts/inter/400Regular'
import { Inter_500Medium as Medium } from '@expo-google-fonts/inter/500Medium'
import { Inter_600SemiBold as Strong } from '@expo-google-fonts/inter/600SemiBold'
import { Nunito_800ExtraBold as Round } from '@expo-google-fonts/nunito/800ExtraBold'
import { Emblem, tabIcons } from './src/Emblem'
import { Paused, Reduced, useMotionPreference, feedback, Enter } from './src/Motion'
import { post, readToken, saveToken, loadOrigin } from './src/api'
import {
  Button,
  center,
  Context,
  ink,
  muted,
  pale,
  row,
  T,
  Tap,
  useApp,
  useSize,
  type Layer,
} from './src/ui'
import { type Snapshot } from './src/model'
import { SignIn, Profile, Stats, Status } from './src/Account'
import { FreeNow, PlaceGroup } from './src/Map'
import { Campus } from './src/Map'
import { Badges } from './src/Leaderboard'
import { Chats, Chat } from './src/Chat'
import { Shop, Wardrobe, SendGift } from './src/Shop'
import { useTracker, Walk } from './src/Walk'

function Tabs({ tab: selected }: { tab: number }) {
  const order = [0, 1, 4, 2, 3],
    tab = order.indexOf(selected)
  const reduce = useContext(Reduced)
  const { s, me, go } = useApp(),
    { w, bottom } = useSize()
  const unread = s.messages.filter((m) => m.dst === me.id && !m.seen).length
  const x = useRef(new Animated.Value(tab)).current,
    unit = (w - 50) / 5
  useEffect(() => {
    if (reduce) {
      x.setValue(tab)
      return
    }
    Animated.spring(x, {
      toValue: tab,
      damping: 18,
      stiffness: 260,
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }, [tab, x, reduce])
  return (
    <View
      style={{
        ...row,
        position: 'absolute',
        bottom,
        left: 20,
        right: 20,
        borderRadius: 35,
        padding: 4,
        backgroundColor: '#fffffffa',
        borderWidth: 1,
        borderColor: '#ffffffcc',
        boxShadow: '0 10px 28px #17153626, 0 2px 5px #17153610',
      }}
    >
      <Animated.View
        style={{
          position: 'absolute',
          left: 4,
          backgroundColor: '#d9fa78',
          borderRadius: 36,
          width: unit,
          height: 56,
          transform: [{ translateX: Animated.multiply(x, unit) }],
        }}
      />
      {order.map((id, i) => {
        const icon = id === 4 ? 'play' : tabIcons[id]!
        const color = tab === i ? ink : '#71717a',
          name = ['Map', 'Leaderboard', 'Chats', 'Shop', 'Play'][id]!
        return (
          <Tap
            key={name}
            label={name}
            onPress={() => go(id)}
            style={{ ...center, gap: 2, height: 56, width: unit }}
          >
            <Animated.View
              style={{
                transform: [
                  {
                    translateY: x.interpolate({
                      inputRange: [i - 0.7, i, i + 0.7],
                      outputRange: [0, -2, 0],
                      extrapolate: 'clamp',
                    }),
                  },
                  {
                    scale: x.interpolate({
                      inputRange: [i - 0.7, i, i + 0.7],
                      outputRange: [1, 1.16, 1],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
              }}
            >
              <Emblem name={icon} size={25} />
            </Animated.View>
            <T bold={1} size={w < 365 ? 10 : 12} color={color}>
              {id === 1 ? 'Ranks' : name}
            </T>
            {id === 2 && !!unread && (
              <View
                style={{
                  ...center,
                  position: 'absolute',
                  top: 1,
                  right: unit * 0.18,
                  minWidth: 19,
                  height: 19,
                  borderRadius: 15,
                  backgroundColor: '#ff5b20',
                  borderWidth: 1.5,
                  borderColor: 'white',
                }}
              >
                <T size={10} color="white" bold={2}>
                  {unread}
                </T>
              </View>
            )}
          </Tap>
        )
      })}
    </View>
  )
}
function Home({ token, exit }: { token: string; exit: () => void }) {
  const [data, set] = useState<Snapshot>(),
    [offline, flag] = useState(false),
    [tab, select] = useState(4),
    [layer, open] = useState<Layer | null>(null),
    [notice, message] = useState('')
  const [resetPage, reset] = useState(0)
  const revision = useRef(''),
    number = useRef(0),
    latest = useRef(0),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  function notify(t: string) {
    if (timer.current) clearTimeout(timer.current)
    message(t)
    timer.current = setTimeout(() => message(''), 3200)
  }
  function go(i: number) {
    if (i !== tab) feedback()
    else if (i === 4 || i === 1) reset((n) => n + 1)
    open(null)
    select(i)
  }
  async function send(path: string, p: object = {}) {
    const n = ++number.current
    try {
      const { state } = await post(path, token, p)
      if (state && n >= latest.current) {
        revision.current = state.revision
        state.journey.receivedAt = Date.now()
        set(state)
        latest.current = n
        flag(false)
      }
      return state
    } catch (e) {
      if ((e as { status?: number }).status === 401) exit()
      else if (path === 'state' || path === 'changes') flag(true)
      else if (path !== 'typing') notify((e as Error).message)
    }
  }
  useEffect(() => {
    let active = true,
      pending = false
    let timerId: ReturnType<typeof setTimeout>
    async function sync() {
      if (!active || pending || AppState.currentState === 'background') return
      pending = true
      clearTimeout(timerId)
      const state = await send(revision.current ? 'changes' : 'state', {
        revision: revision.current,
      })
      pending = false
      if (active) timerId = setTimeout(sync, state ? 80 : 2500)
    }
    void sync()

    const sub = AppState.addEventListener('change', (mode) => {
      if (mode === 'active') {
        revision.current = ''
        void sync()
      }
    })
    return () => {
      active = false
      sub.remove()
      clearTimeout(timerId)
      if (timer.current) clearTimeout(timer.current)
    }
  }, [token])
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab === 4) return false
      go(4)
      return true
    })
    return () => sub.remove()
  }, [tab])
  useAlerts(data, (id) => {
    select(2)
    open({ page: 'chat', id })
  })
  if (!data)
    return (
      <View style={{ flex: 1, ...center, gap: 18, padding: 25 }}>
        {offline ? (
          <>
            <T>Can’t reach your circle. Reconnecting…</T>
            <Button onPress={() => send('state')}>Retry</Button>
            <Button light onPress={exit}>
              Sign out on this device
            </Button>
          </>
        ) : (
          <ActivityIndicator />
        )}
      </View>
    )
  const me = data.people.find((p) => p.id === data.id)!
  return (
    <Context.Provider
      value={{
        me,
        s: data,
        open,
        go,
        send,
        notify,
        photo: async (id) => (await post('photo', token, { message: id })).uri,
        logout: async (password) => {
          try {
            await post(password ? 'delete' : 'logout', token, { password })
            exit()
          } catch (e) {
            notify((e as Error).message)
          }
        },
      }}
    >
      <Screen
        resetPage={resetPage}
        token={token}
        tab={tab}
        layer={layer}
        notice={notice}
        offline={offline}
      />
    </Context.Provider>
  )
}
function Screen({
  resetPage,
  token,
  tab,
  layer,
  notice,
  offline,
}: {
  resetPage: number
  token: string
  tab: number
  layer: Layer | null
  notice: string
  offline: boolean
}) {
  const { s } = useApp(),
    tracker = useTracker(s),
    friend = s.people.find((p) => p.id === layer?.id)
  const Page = [Campus, Campus, Chats, Shop][tab]!
  const [immersive, hide] = useState(false)
  const gaming = tab === 4 || tab === 1
  return (
    <>
      <Paused.Provider value={!!layer}>
        <Enter key={tab} flex travel={15}>
          {gaming ? (
            <Arcade key={resetPage} token={token} ranking={tab === 1} hide={hide} />
          ) : tab === 0 ? (
            <Campus meters={tracker.trip.meters} />
          ) : (
            <Page />
          )}
        </Enter>
      </Paused.Provider>
      {(!gaming || !immersive) && <Tabs tab={tab} />}
      {(notice || offline) && !layer && (
        <View
          pointerEvents="none"
          style={{
            ...center,
            position: 'absolute',
            bottom: 107,
            alignSelf: 'center',
            maxWidth: '92%',
            backgroundColor: ink,
            padding: 14,
            borderRadius: 30,
          }}
        >
          <T color="white">{notice || 'Offline · Reconnecting…'}</T>
        </View>
      )}
      {layer?.page === 'atlas' && <Atlas notice={notice} start={layer.id} />}
      {layer?.page === 'cottage' && <CottageSheet notice={notice} />}
      {layer?.page === 'preview' && <Preview notice={notice} index={layer.id!} />}
      {layer?.page === 'focus' && <Focus notice={notice} />}
      {layer?.page === 'reward' && <Reward notice={notice} earned={layer.id!} />}
      {layer?.page === 'free' && <FreeNow notice={notice} />}
      {layer?.page === 'place' && <PlaceGroup id={layer.id!} notice={notice} />}
      {layer?.page === 'status' && <Status notice={notice} />}
      {layer?.page === 'profile' && <Profile token={token} notice={notice} />}
      {layer?.page === 'trail' && <Trail notice={notice} key={s.journey.island} />}
      {layer?.page === 'invite' && <Invite notice={notice} />}
      {layer?.page === 'plan' && friend && (
        <Chat key={'plan' + friend.id} p={friend} notice={notice} plan />
      )}
      {layer?.page === 'chat' && friend && <Chat key={friend.id} p={friend} notice={notice} />}
      {layer?.page === 'badges' && <Badges start={layer.id ?? 2} notice={notice} />}
      {layer?.page === 'walk' && <Walk notice={notice} tracker={tracker} friend={layer.id} />}
      {layer?.page === 'stats' && <Stats notice={notice} />}
      {layer?.page === 'gift' && <SendGift item={layer.id!} notice={notice} />}
      {layer?.page === 'wardrobe' && <Wardrobe notice={notice} />}
    </>
  )
}
export default function App() {
  const reduced = useMotionPreference()
  const [ready, error] = useFonts({
    Body,
    Medium,
    Strong,
    Round,
    heavy: require('@expo-google-fonts/nunito/900Black/Nunito_900Black.ttf'),
  })
  const [token, set] = useState<string | null>(null)
  const [needsHost, configure] = useState(false)
  function boot() {
    void loadOrigin()
      .then(async (ok) => {
        configure(!ok)
        set(ok ? (await readToken()) || '' : '')
      })
      .catch(() => {
        configure(Platform.OS !== 'web' && !__DEV__ && !process.env.EXPO_PUBLIC_API_URL)
        set('')
      })
  }
  useEffect(boot, [])
  async function start(t: string) {
    await saveToken(t)
    set(t)
  }
  return (
    <Reduced.Provider value={reduced}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#e4e4ea' }}>
          <View
            style={{
              flex: 1,
              width: '100%',
              maxWidth: 540,
              overflow: 'hidden',
              backgroundColor: pale,
            }}
          >
            {token === null || (!ready && !error) ? (
              <View style={{ flex: 1, ...center }}>
                <ActivityIndicator color={muted} />
              </View>
            ) : needsHost ? (
              <Connect onReady={boot} />
            ) : token ? (
              <Home token={token} exit={() => void start('')} />
            ) : (
              <SignIn start={start} />
            )}
          </View>
        </View>
      </SafeAreaProvider>
    </Reduced.Provider>
  )
}
