import { LinearGradient } from 'expo-linear-gradient'
import { Burst, feedback, Float, native, Paused, Reduced } from './Motion'
import { Spark } from './Sky'
import { Emblem } from './Emblem'
import { useContext, useEffect, useRef, useState } from 'react'
import { View, Animated, PanResponder, Platform } from 'react-native'
import { Check } from 'lucide-react-native'
import Svg, { Rect, Path, Circle } from 'react-native-svg'
import { Title } from './Leaderboard'
import {
  Accessory,
  Button,
  center,
  Face,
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
} from './ui'
import { products, costs, distance, km } from './model'
function Stall() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 402 325" preserveAspectRatio="none">
      <Path d="M0 185Q4 156 55 178H353Q393 131 402 179V310Q203 337 0 310" fill="#36b66f" />
      <Rect x={28} y={36} width={346} height={240} fill="#ac602d" />
      <Rect x={40} y={40} width={322} height={227} fill="#262067" />
      {Array.from({ length: 8 }, (_, i) => (
        <Rect key={i} x={42 + 40 * i} y={60} width={20} height={207} fill="#322d7f" />
      ))}
      <Path d="M40 83Q180 122 362 83" stroke="#1c174f" strokeWidth={2} fill="none" />
      {[82, 123, 279, 319].map((x, i) => (
        <Circle key={x} cx={x} cy={i === 1 || i === 2 ? 99 : 92} r={6} fill="#ffe071" />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <Path
          key={i}
          fill={i % 2 ? '#fff2dc' : '#ff5c37'}
          d={'M' + (33 + i * 37.3) + ' 6h38L' + (49 + i * 43.5) + ' 57v7a22 22 0 0 1 -44 0v-7Z'}
        />
      ))}
      <Rect x="30" width="342" height="8" rx="4" fill="#be3718" />
      <Rect x={12} y={260} width={378} height={43} fill="#c8793c" />
      <Rect x={6} y={257} width={390} height={14} fill="#ffc582" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Rect
          key={i}
          x={23 + i * 73}
          y={[252, 244, 214, 235, 249][i]}
          width={67}
          height={[8, 16, 46, 25, 11][i]}
          rx={4}
          stroke="#fac482"
          strokeWidth={4}
          fill="#de904c"
        />
      ))}
    </Svg>
  )
}
function Item({ id, d, select }: { id: number; d: number; select: () => void }) {
  const pan = useRef(new Animated.ValueXY()).current
  const [held, set] = useState(false)
  function reset() {
    set(false)
    Animated.spring(pan, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: Platform.OS !== 'web',
    }).start()
  }
  const responder = PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 4,
    onPanResponderGrant: () => set(true),
    onPanResponderMove: (_, g) => pan.setValue({ x: g.dx, y: g.dy }),
    onPanResponderTerminate: reset,
    onPanResponderRelease: (_, g) => {
      if (g.dy > d * 0.18) select()
      reset()
    },
  })
  const big = id === 2
  return (
    <View
      {...responder.panHandlers}
      style={{
        position: 'absolute',
        left: d * (0.043 + id * 0.18) - (big ? d * 0.07 : 0),
        bottom: d * [0.18, 0.197, 0.274, 0.218, 0.18][id]!,
        zIndex: held ? 50 : big ? 1 : 2,
      }}
    >
      <Animated.View style={{ transform: pan.getTranslateTransform() }}>
        <Tap label={products[id]} onPress={select}>
          <Float seed={id} lift={held ? 0 : 3}>
            <Accessory id={id} size={big ? d * 0.32 : d * 0.195} />
          </Float>
        </Tap>
      </Animated.View>
    </View>
  )
}
export function Shop() {
  const { me, s, send, open } = useApp(),
    { w, height, bottom, top } = useSize(),
    [tryOn, set] = useState(-1)
  const reduced = useContext(Reduced)
  const paused = useContext(Paused)
  const nod = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (tryOn < 0 || paused || reduced) {
      nod.setValue(0)
      return
    }
    nod.setValue(1)
    const animation = Animated.spring(nod, {
      toValue: 0,
      stiffness: 230,
      damping: 13,
      mass: 0.8,
      isInteraction: false,
      useNativeDriver: native,
    })
    animation.start()
    return () => animation.stop()
  }, [nod, paused, reduced, tryOn])
  const d = Math.max(130, Math.min(w, (height - bottom - top - 222) / 1.48)),
    owned = s.owned.includes(tryOn),
    equipped = me.gear === tryOn
  return (
    <View style={{ flex: 1, backgroundColor: '#fff4dc', paddingBottom: bottom + 76 }}>
      <LinearGradient
        colors={['#ffefcc', '#ffdcc0', '#fff8e8']}
        style={{ position: 'absolute', top: 0, right: 0, left: 0, bottom: 0 }}
      />
      <Title
        title="Shop"
        caption={km(s.balance) + ' to spend'}
        label="Wardrobe"
        icon={<Emblem name="wardrobe" size={26} />}
        onPress={() => open({ page: 'wardrobe' })}
      />
      <View style={{ ...center, flex: 1 }}>
        <Pop style={{ width: d, height: d * 0.81 }}>
          <Stall />
          {products.map((_, i) => (
            <Item
              key={i}
              d={d}
              id={i}
              select={() => {
                feedback()
                set(i)
              }}
            />
          ))}
          <View
            style={{
              ...row,
              position: 'absolute',
              left: '5%',
              right: '5%',
              bottom: '7%',
              justifyContent: 'space-between',
            }}
          >
            {costs.map((v, i) => (
              <Tap
                key={i}
                onPress={() => set(i)}
                style={{
                  ...center,
                  width: '19%',
                  height: d * 0.069,
                  borderRadius: 9,
                  backgroundColor: i === tryOn ? green : 'white',
                  transform: [{ rotate: (i % 2 ? 4 : -3) + 'deg' }],
                }}
              >
                {s.owned.includes(i) ? (
                  <Check size={17} color={ink} />
                ) : (
                  <T bold={3} size={d * 0.038}>
                    {v / 1000} km
                  </T>
                )}
              </Tap>
            ))}
          </View>
        </Pop>
        <Pop style={{ marginTop: -d * 0.03, ...center }}>
          <View
            style={{
              position: 'absolute',
              bottom: d * 0.03,
              width: d * 0.4,
              height: d * 0.035,
              borderRadius: 100,
              backgroundColor: '#6b260f19',
            }}
          />
          {tryOn >= 0 && <Burst key={tryOn} size={d * 0.55} />}
          <View style={{ position: 'absolute', top: d * 0.21, left: -d * 0.055 }}>
            <Float lift={9}>
              <Spark color="#ff8658" size={28} />
            </Float>
          </View>
          <View style={{ position: 'absolute', top: d * 0.33, right: -d * 0.08 }}>
            <Float lift={7}>
              <Spark color="#8f65c9" size={20} />
            </Float>
          </View>
          <Float seed={3} lift={6}>
            <Animated.View
              testID="shop-preview"
              style={{
                transform: [
                  { translateY: Animated.multiply(nod, 6) },
                  {
                    rotate: nod.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0deg', tryOn % 2 ? '5deg' : '-5deg'],
                    }),
                  },
                  { scale: nod.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }) },
                ],
              }}
            >
              <Face size={d * 0.64} p={me} gear={tryOn === -1 ? me.gear : tryOn} />
            </Animated.View>
          </Float>
        </Pop>
      </View>
      <View style={{ ...row, ...center, height: 60, gap: 8, paddingHorizontal: 12 }}>
        {tryOn === -1 ? (
          <T color={muted} size={15}>
            Tap an item or drag it down to try it on
          </T>
        ) : (
          <>
            <Tap style={{ padding: 9 }} onPress={() => set(-1)}>
              <T>Cancel</T>
            </Tap>
            <Button
              style={{ flexShrink: 1 }}
              disabled={!owned && s.balance < costs[tryOn]!}
              onPress={async () => {
                if (await send(owned ? 'equip' : 'buy', { item: equipped ? -1 : tryOn })) {
                  feedback(true)
                  set(-1)
                }
              }}
            >
              {owned
                ? equipped
                  ? 'Take off'
                  : 'Wear it'
                : s.balance < costs[tryOn]!
                  ? 'Walk ' + distance(costs[tryOn]! - s.balance) + ' more'
                  : 'Buy for ' + costs[tryOn]! / 1000 + ' km'}
            </Button>
            <Tap
              label="Gift this item"
              onPress={() => open({ page: 'gift', id: tryOn })}
              style={{ ...center, width: 48, height: 48, borderRadius: 24, backgroundColor: green }}
            >
              <Emblem name="gift" size={26} />
            </Tap>
          </>
        )}
      </View>
    </View>
  )
}
export function Wardrobe({ notice }: { notice: string }) {
  const { me, s, open, send } = useApp()
  return (
    <Sheet
      title="Wardrobe"
      notice={notice}
      subtitle={distance(s.balance) + ' to spend'}
      icon={<Face p={me} size={75} />}
    >
      {!s.owned.length && (
        <T color={muted}>
          Walk 2 km to unlock your first purchase. Tap any item in the shop to try it on.
        </T>
      )}
      {s.owned.map((i) => (
        <Tap
          key={i}
          style={{ ...row, gap: 15, backgroundColor: pale, borderRadius: 21, padding: 12 }}
          onPress={() => send('equip', { item: me.gear === i ? -1 : i })}
        >
          <Accessory size={72} id={i} />
          <T style={{ flex: 1 }}>{products[i]}</T>
          <T bold={2}>{me.gear === i ? 'Take off' : 'Wear'}</T>
        </Tap>
      ))}
      <Button onPress={() => open({ page: 'walk' })}>Take a walk</Button>
    </Sheet>
  )
}

export function SendGift({ item, notice }: { item: number; notice: string }) {
  const { s, me, send, open } = useApp()
  const [to, pick] = useState(0),
    [sending, setSending] = useState(false)
  const cost = costs[item]!
  const friends = s.people.filter((p) => p.id !== me.id)
  const friend = friends.find((p) => p.id === to)
  async function give() {
    setSending(true)
    if (await send('gift', { to, item })) {
      feedback(true)
      open({ page: 'chat', id: to })
    } else setSending(false)
  }
  return (
    <Sheet
      title={'Gift ' + products[item]!.toLowerCase()}
      subtitle={distance(s.balance) + ' to spend'}
      notice={notice}
      icon={<Accessory size={68} id={item} />}
    >
      {friends.length === 0 ? (
        <Button onPress={() => open({ page: 'profile' })}>Invite a friend</Button>
      ) : (
        <>
          <T color={muted}>
            Pick a friend to preview their new look. The gift goes straight to their wardrobe.
          </T>
          <View style={{ ...row, flexWrap: 'wrap', gap: 8 }}>
            {friends.map((p) => (
              <Tap
                key={p.id}
                label={'Gift to ' + p.name}
                onPress={() => pick(p.id)}
                style={{
                  ...center,
                  backgroundColor: to === p.id ? green : pale,
                  borderRadius: 23,
                  padding: 7,
                  width: '30%',
                }}
              >
                <Face size={73} p={p} gear={item} />
                <T size={14} bold={2}>
                  {p.name}
                </T>
              </Tap>
            ))}
          </View>
          {friend && s.balance >= cost && (
            <T color={muted} size={14}>
              For {friend.name} · {distance(s.balance - cost)} left after sending
            </T>
          )}
          {cost > s.balance ? (
            <Button onPress={() => open({ page: 'walk' })}>
              Walk {distance(cost - s.balance)} more
            </Button>
          ) : (
            <Button disabled={!friend || sending} onPress={give}>
              {sending ? 'Sending…' : 'Send for ' + distance(cost).replace('.0 km', ' km')}
            </Button>
          )}
        </>
      )}
    </Sheet>
  )
}
