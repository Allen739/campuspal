import { useState } from 'react'
import { View, ScrollView } from 'react-native'
import Svg, { Circle, Path, G, Rect } from 'react-native-svg'
import { ChevronDown, Check, Mail as Letter } from 'lucide-react-native'
import { Face, Tap, T, center, row, green, ink, muted, useApp, useSize } from '../ui'
import { Emblem, worldIcons } from '../Emblem'
import { deliveryRoute, stampCount } from '../journey'
import { House } from './Scenery'
import { guide } from './guide'

export function Postcard({ island, from }: { island: number; from: string }) {
  const t = guide(island)
  return (
    <View
      style={{
        width: 246,
        backgroundColor: '#fffdf3',
        borderRadius: 12,
        padding: 9,
        boxShadow: '0 5px 9px #15293a1c',
        transform: [{ rotate: '-2deg' }],
      }}
    >
      <View style={{ borderRadius: 7, overflow: 'hidden' }}>
        <Svg width={228} height={132} viewBox="0 0 228 132">
          <Rect width={228} height={132} fill={t.biome === 9 ? '#373d79' : '#ffcca5'} />
          <Circle cx={159} cy={58} r={38} fill="#ffed93" />
          <Path d="M0 25Q46 18 117 73Q184 41 228 48V132H0Z" fill={t.shade} />
          <Path d="M0 96Q118 50 228 90V132H0Z" fill={t.lawn} />
          <Path d="M0 104Q92 139 228 90V132H0Z" fill="#6fd3e5" />
          <G transform="translate(92 103) scale(.46)">
            <House theme={t} stop={7} night={t.biome === 9} />
          </G>
        </Svg>
        <View
          style={{
            position: 'absolute',
            top: 7,
            right: 7,
            padding: 5,
            backgroundColor: 'white',
            borderWidth: 2,
            borderStyle: 'dashed',
            borderColor: '#e3c48d',
          }}
        >
          <Emblem name={worldIcons[t.biome]!} size={25} />
        </View>
      </View>
      <T bold={3} size={19} lines={1} style={{ marginTop: 7 }}>
        {t.name}
      </T>
      <T size={13} color={muted} lines={1}>
        Wish you were here! · {from}
      </T>
    </View>
  )
}

export function Mail({ close, move }: { close: () => void; move: (id: number) => void }) {
  const { me, s, open, send, notify } = useApp()
  const { bottom, height, top } = useSize()
  const { island, delivery } = s.journey
  const [sending, set] = useState(false)
  const t = guide(island)
  if (!delivery) return null
  const route = deliveryRoute(island, delivery.day)
  const complete = delivery.pieces === 7
  const friends = s.people.filter((p) => p.id !== me.id)
  async function share(to: number) {
    if (sending) return
    set(true)
    const result = await send('message', { kind: 'postcard', to, body: island })
    set(false)
    if (result) open({ page: 'chat', id: to })
    else {
      close()
      notify('Couldn’t send this postcard. Try again.')
    }
  }
  return (
    <View
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#15223c96',
        justifyContent: 'flex-end',
      }}
    >
      <View
        style={{
          borderTopLeftRadius: 34,
          borderTopRightRadius: 34,
          backgroundColor: 'white',
          padding: 21,
          paddingBottom: bottom + 12,
          maxHeight: height - top - 8,
          gap: 12,
        }}
      >
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <T size={24} bold={3}>
            {complete ? 'Signed and sealed' : 'The lost letters'}
          </T>
          <Tap label="Close letters" style={{ padding: 9 }} onPress={close}>
            <ChevronDown color={ink} />
          </Tap>
        </View>
        <ScrollView contentContainerStyle={{ gap: 12 }}>
          <View
            style={{ ...center, paddingVertical: 20, backgroundColor: '#edf4de', borderRadius: 24 }}
          >
            <Postcard island={island} from={me.name} />
          </View>
          {complete ? (
            <>
              <T>Today’s postcard is yours. Send it to a friend in {s.circle}.</T>
              {friends.length ? (
                friends.map((p) => (
                  <Tap
                    key={p.id}
                    disabled={sending}
                    onPress={() => share(p.id)}
                    label={'Send postcard to ' + p.name}
                    style={{
                      ...row,
                      gap: 12,
                      padding: 8,
                      backgroundColor: '#f2f4f7',
                      borderRadius: 22,
                    }}
                  >
                    <Face p={p} size={46} />
                    <T bold={2} style={{ flex: 1 }}>
                      {p.name}
                    </T>
                    <Emblem name="send" />
                  </Tap>
                ))
              ) : (
                <Tap
                  style={{ ...center, borderRadius: 24, height: 48, backgroundColor: green }}
                  onPress={() => open({ page: 'invite' })}
                >
                  <T bold={2}>Invite a friend</T>
                </Tap>
              )}
            </>
          ) : (
            <>
              <T size={15}>
                The wind scattered three letters across {t.name}. Visit their stops today to earn
                this postcard for a friend. New routes arrive daily.
              </T>
              {route.map((id, i) => {
                const found = !!(delivery.pieces & (1 << i))
                return (
                  <Tap
                    key={id}
                    label={'Find letter at ' + t.stops[id]![0]}
                    style={{
                      ...row,
                      gap: 10,
                      backgroundColor: found ? green : '#f2f4f7',
                      borderRadius: 20,
                      padding: 16,
                    }}
                    onPress={() => {
                      close()
                      void move(id)
                    }}
                  >
                    {found ? <Check color={ink} /> : <Letter color={ink} />}
                    <T bold={2}>{t.stops[id]![0]}</T>
                  </Tap>
                )
              })}
              <T size={14} color={muted}>
                {stampCount(delivery.pieces)} of 3 letters found · No GPS needed
              </T>
            </>
          )}
        </ScrollView>
      </View>
    </View>
  )
}
