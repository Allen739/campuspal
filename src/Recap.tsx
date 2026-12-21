import { useState } from 'react'
import { View, Platform, Share } from 'react-native'
import { Share2, ChevronDown, Check, Flame } from 'lucide-react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { distance, duration, goals, weekSummary } from './model'
import { feedback } from './Motion'
import { row, center, green, ink, T, Tap, useApp } from './ui'

export function Recap() {
  const { s, send, notify } = useApp()
  const [editing, edit] = useState(false)
  const [selected, select] = useState<number>()
  const { week, meters, walks, seconds, streak } = weekSummary(s.days)
  const max = Math.max(1, ...week.map((d) => d.meters))
  const day = week.find((d) => d.localday === selected)
  const pct = Math.floor((meters / s.goal) * 100)
  const progress = pct >= 100 ? 'Goal reached' : distance(s.goal - meters) + ' to go'
  const count = walks + (walks === 1 ? ' walk' : ' walks')
  async function share() {
    const message =
      'My week on CampusPal · ' +
      distance(meters) +
      ' across ' +
      count +
      ' in ' +
      duration(seconds) +
      '. ' +
      pct +
      '% of my ' +
      s.goal / 1000 +
      ' km goal.'
    try {
      if (Platform.OS === 'web' && !navigator.share) {
        await navigator.clipboard.writeText(message)
        notify('Recap copied')
      } else await Share.share({ message })
    } catch {
      notify('Could not share your recap.')
    }
  }
  return (
    <LinearGradient
      colors={['#22233a', '#161623']}
      style={{ padding: 19, borderRadius: 30, gap: 12 }}
    >
      <View style={{ ...row, justifyContent: 'space-between' }}>
        <View>
          <T size={14} color="#c1c1d5" bold={1}>
            {day ? day.label + ' · ' + duration(day.seconds) : 'Last 7 days'}
          </T>
          <T bold={3} size={38} color="white">
            {distance(day?.meters ?? meters)}
          </T>
        </View>
        <Tap
          label="Share weekly recap"
          onPress={share}
          style={{ ...center, backgroundColor: '#39394d', width: 45, height: 45, borderRadius: 24 }}
        >
          <Share2 color="white" size={20} />
        </Tap>
      </View>
      <View style={{ ...row, justifyContent: 'space-between' }}>
        {week.map((d, i) => (
          <Tap
            key={d.localday}
            label={d.label + ' ' + distance(d.meters)}
            onPress={() => select(selected === d.localday ? undefined : d.localday)}
            style={{ ...center, flex: 1, gap: 7 }}
          >
            <View
              style={{
                width: '62%',
                height: 88,
                justifyContent: 'flex-end',
                borderRadius: 18,
                backgroundColor: '#35354b',
              }}
            >
              <View
                style={{
                  backgroundColor: day === d ? '#ffb68e' : green,
                  borderRadius: 18,
                  height: d.meters ? Math.max(8, (d.meters / max) * 88) : 0,
                }}
              />
            </View>
            <T size={12} bold={1} color={day === d ? '#ffb68e' : i === 6 ? green : '#c1c1d5'}>
              {d.label}
            </T>
          </Tap>
        ))}
      </View>
      <View
        style={{ ...row, justifyContent: 'space-between', paddingVertical: 4, flexWrap: 'wrap' }}
      >
        <T size={14} color="white">
          {count} · {duration(seconds)}
        </T>
        <View style={{ ...row, gap: 4 }}>
          <Flame size={16} color="#ffb68e" fill="#ffb68e" />
          <T size={14} color="white">
            {streak} day streak
          </T>
        </View>
      </View>
      <Tap
        label="Edit weekly goal"
        onPress={() => edit(!editing)}
        style={{ backgroundColor: '#36364d', gap: 9, padding: 14, borderRadius: 19 }}
      >
        <View style={{ ...row, justifyContent: 'space-between' }}>
          <View style={{ ...row, gap: 4 }}>
            <T bold={2} size={14} color="white">
              {s.goal / 1000} km goal
            </T>
            <ChevronDown size={16} color="white" />
          </View>
          <T bold={1} size={13} color={green}>
            {progress}
          </T>
        </View>
        <View style={{ height: 7, borderRadius: 5, backgroundColor: '#565672' }}>
          <View
            style={{
              height: 7,
              borderRadius: 5,
              backgroundColor: green,
              width: (Math.min(100, pct) + '%') as `${number}%`,
            }}
          />
        </View>
      </Tap>
      {editing && (
        <View style={{ ...row, flexWrap: 'wrap', gap: 6 }}>
          {goals.map((goal) => (
            <Tap
              key={goal}
              label={'Set goal to ' + goal / 1000 + ' km'}
              style={{
                ...row,
                ...center,
                width: '31%',
                minHeight: 44,
                borderRadius: 19,
                backgroundColor: s.goal === goal ? green : 'white',
              }}
              onPress={async () => {
                if (await send('goal', { goal })) {
                  feedback()
                  edit(false)
                }
              }}
            >
              {s.goal === goal && <Check size={16} color={ink} />}
              <T bold={2} size={14}>
                {goal / 1000} km
              </T>
            </Tap>
          ))}
        </View>
      )}
    </LinearGradient>
  )
}
