import { Platform, Share, View } from 'react-native'
import { Emblem } from './Emblem'
import { useApp, Face, Sheet, T, Tap, Button, row, muted, green, card } from './ui'
import { places } from './model'
export function Invite({ notice }: { notice: string }) {
  const { s, me, open, notify } = useApp()
  const friends = s.people.filter((p) => p.id !== me.id).sort((a, b) => b.until - a.until)
  async function share() {
    const message =
      'Join ' + s.circle + ' on CampusPal. Choose “Join with a code” and enter ' + s.code + '.'
    try {
      if (Platform.OS === 'web') {
        await navigator.clipboard.writeText(message)
        notify('Invite copied')
      } else await Share.share({ message })
    } catch {
      notify('Share your code privately with a friend.')
    }
  }
  return (
    <Sheet
      title="Make a plan"
      subtitle={s.circle}
      notice={notice}
      icon={<Emblem name="send" size={50} />}
    >
      <T size={15}>
        {friends.length
          ? 'Pick a friend to suggest a walk, coffee, lunch or study break.'
          : 'Your first adventure can be solo. Invite a friend to share every world you unlock.'}
      </T>
      {friends.map((p) => (
        <Tap
          key={p.id}
          label={'Plan with ' + p.name}
          onPress={() => open({ page: 'plan', id: p.id })}
          style={{ ...card, ...row, gap: 12 }}
        >
          <Face p={p} size={51} />
          <View style={{ flex: 1 }}>
            <T bold={2}>{p.name}</T>
            <T size={14} color={muted}>
              {p.until > Date.now() ? 'Free at ' + places[p.place] : 'Send an invitation'}
            </T>
          </View>
          <Emblem name="send" />
        </Tap>
      ))}
      <View style={{ ...card, backgroundColor: '#edf8cb' }}>
        <T bold={3} size={22}>
          Circle code · {s.code}
        </T>
        <T size={14}>
          Anyone with the code can join and see shared meeting spots. Share it privately.
        </T>
        <Button onPress={share} style={{ backgroundColor: green }}>
          <T bold={2}>Share circle invite</T>
        </Button>
      </View>
      <Button light onPress={() => open({ page: 'status' })}>
        Share when I’m free
      </Button>
    </Sheet>
  )
}
