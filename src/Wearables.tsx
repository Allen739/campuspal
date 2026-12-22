import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

const ink = '#29172b'
const lenses = {
  1: [
    'M-27 -12Q-27 -20 -16 -20H15Q28 -20 26 -8L23 6Q20 21 2 21Q-20 21 -24 6Z',
    '#171329',
    '#464273',
  ],
  3: ['M0 23C-39 1 -27 -31 -6 -19L0 -14L6 -19C27 -31 39 1 0 23Z', '#bb104e', '#ff679a'],
  4: ['M0 -26L8 -10L26 -7L14 6L16 24L0 16L-16 24L-14 6L-26 -7L-8 -10Z', '#ad5705', '#ffc429'],
} as const

// The mirror and shelf use the same artwork. All coordinates are in head space.
export function Glasses({ id }: { id: number }) {
  const [shape, rim, tint] = lenses[id === 3 || id === 4 ? id : 1]
  return (
    <G strokeLinejoin="round" strokeLinecap="round">
      <Path
        d="M37 119L68 126M152 126L183 119M99 125Q110 117 121 125"
        stroke={ink}
        strokeWidth={9}
        fill="none"
      />
      <Path
        d="M37 118L68 125M152 125L183 118M99 124Q110 116 121 124"
        stroke={tint}
        strokeWidth={4}
        fill="none"
      />
      {[81, 139].map((x) => (
        <G key={x} x={x} y={126}>
          <Path d={shape} y={3} fill="#230827" opacity={0.22} stroke="#230827" strokeWidth={7} />
          <Path
            d={shape}
            fill={tint}
            fillOpacity={id === 1 ? 1 : 0.35}
            stroke={rim}
            strokeWidth={7}
          />
          <Path d={shape} stroke={id === 1 ? '#9088bd' : tint} strokeWidth={2.6} fill="none" />
          {id === 1 && (
            <Path d="M-20 3Q-16 16 3 16Q16 16 18 7L21 -9Q5 1 -20 3Z" fill="#211d42" stroke="none" />
          )}
          <Path
            d={id === 4 ? 'M-11 -3L-4 -5L0 -13' : 'M-17 -5Q-16 -12 -10 -12'}
            stroke="#fffcfa"
            strokeWidth={4}
            fill="none"
          />
          <Circle
            cx={id === 4 ? -7 : -4}
            cy={id === 4 ? 2 : -9}
            r={1.8}
            fill="#fff"
            stroke="none"
          />
        </G>
      ))}
    </G>
  )
}
export function Bow() {
  return (
    <G stroke={ink} strokeWidth={4} strokeLinejoin="round">
      {[1, -1].map((s) => (
        <G key={s} transform={`translate(110 190) scale(${s} 1)`}>
          <Path d="M0 -5Q38 -32 40 -14Q46 0 40 15Q37 29 0 5Z" fill="#ff4680" />
          <Path d="M8 4Q27 14 39 10Q37 26 8 4Z" fill="#c41d5c" stroke="none" />
          <Path d="M9 0L26 -6L19 0L26 6Z" fill="#b31a54" stroke="none" />
          <Path d="M28 -12L33 -13" stroke="#ffbbd6" strokeLinecap="round" />
        </G>
      ))}
      <Rect x={99} y={178} rx={8} width={22} height={24} fill="#dd185c" />
      <Path d="M105 186Q105 184 110 184" stroke="#ff9ac2" strokeLinecap="round" fill="none" />
    </G>
  )
}
export function Band() {
  const arc = 'M21 123C7 -15 213 -15 199 123'
  return (
    <G fill="none" strokeLinecap="round">
      <Path d={arc} stroke={ink} strokeWidth={19} />
      <Path d={arc} stroke="#7562ee" strokeWidth={11} />
      <Path d="M36 62Q58 25 104 24" stroke="#c9beff" strokeWidth={4} />
    </G>
  )
}
export function EarCups() {
  return (
    <G>
      {[1, -1].map((s) => (
        <G
          key={s}
          transform={`translate(110 120) scale(${s} 1) rotate(-8 80 0)`}
          stroke={ink}
          strokeWidth={4}
        >
          <Rect x={77} y={-20} width={22} height={41} rx={11} fill="#ff653d" />
          <Rect x={65} y={-26} width={22} height={54} rx={10} fill="#5645ae" />
          <Rect x={66} y={-25} width={14} height={46} rx={7} fill="#aa98ff" stroke="none" />
          <Path d="M72 -16V-6M93 -7V0" stroke="#ffefcc" strokeWidth={3} strokeLinecap="round" />
        </G>
      ))}
    </G>
  )
}
export function Accessory({ id, size }: { id: number; size: number }) {
  if (id < 0) return null
  return (
    <Svg
      width={size}
      height={size * 0.62}
      viewBox={id === 0 ? '59 159 102 63' : id === 2 ? '4 6 212 150' : '27 74 166 103'}
    >
      {id === 0 ? (
        <Bow />
      ) : id === 2 ? (
        <>
          <Band />
          <EarCups />
        </>
      ) : (
        <Glasses id={id} />
      )}
    </Svg>
  )
}
