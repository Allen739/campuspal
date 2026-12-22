import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg'
const ink = '#301c39'
const colors = [
  '#bf9cff',
  '#8ae5fa',
  '#ffbf49',
  '#fc6396',
  '#78dbac',
  '#a48afa',
  '#ff9555',
  '#55509c',
  '#fe9bcc',
  '#9dda82',
  '#ff9c5b',
  '#6ad5fd',
  '#e7a2fb',
  '#ffc649',
  '#84e6c3',
  '#f4889c',
  '#ad94fd',
  '#8fd4fe',
]
function Critter({ id }: { id: number }) {
  switch (id) {
    case 9:
      return (
        <>
          <Path d="M44 34Q16 8 18 27Q19 39 40 43M56 34Q84 8 82 27Q81 39 60 43" fill="#c7fb73" />
          <Path d="M26 34Q50 22 74 34L78 65Q50 91 22 65Z" fill="#fff4cb" />
          <Path d="M42 26Q30 10 56 14L54 26Z" fill="#4fba70" />
        </>
      )
    case 10:
      return (
        <>
          <Path d="M18 31Q33 20 50 30Q67 20 82 31V75Q65 65 50 75Q34 65 18 75Z" fill="#fffcdd" />
          <Path d="M29 24V39L35 34L41 39V24Z" fill="#dc5257" />
        </>
      )
    case 11:
      return (
        <>
          <Circle cx={50} cy={50} r={30} fill="#ffefd0" />
          <Path d="M35 36Q22 28 30 22Q47 13 66 27L81 35H35Z" fill="#91d136" />
          <Path d="M24 68Q50 77 76 68L69 80H32Z" fill="#f84c42" />
        </>
      )
    case 12:
      return (
        <>
          <Path d="M33 50L12 44Q10 61 26 61M67 50L88 44Q90 61 74 61" fill="#ec8e34" />
          <Circle cx={50} cy={51} r={27} fill="#ffed63" />
          <Path d="M41 57L50 67L59 57Z" fill="#ff7542" />
        </>
      )
    case 13:
      return <Path d="M16 28L36 39L50 14L65 39L84 28L75 73H25Z" fill="#fff39a" />
    case 14:
      return (
        <>
          <Path d="M19 30H81V72H19Z" fill="#ffe9cb" />
          <Path d="M19 30L50 46L81 30Z" fill="#f6bb8c" />
          <Path d="M50 36C28 21 46 12 50 23C55 12 74 21 50 36Z" fill="#f85161" />
        </>
      )
    case 15:
      return (
        <>
          <Path d="M49 35Q18 22 36 18Q46 14 49 35Q61 9 70 22Q74 29 49 35" fill="#ed605e" />
          <Path d="M24 36H76V73H24Z" fill="#fff0a5" />
          <Path d="M17 27H83V40H17Z" fill="#ec6360" />
        </>
      )
    case 16:
      return (
        <>
          <Path d="M27 37H73V75H27Z" fill="#ffdc95" />
          <Path d="M15 39L50 14L85 39Z" fill="#ee6847" />
        </>
      )
    case 17:
      return (
        <>
          <Ellipse cx={50} cy={69} rx={35} ry={11} fill="#5cbdd5" />
          <Path d="M13 61L86 61L70 76H30Z" fill="#d3583f" />
          <Path d="M25 61L47 16L73 61Z" fill="#fff3c3" />
        </>
      )
    case 0:
      return (
        <>
          <Circle cx={60} cy={53} r={26} fill="#ff8240" />
          <Path
            d="M72 61Q77 38 59 39Q39 40 51 56Q56 62 62 52"
            stroke="#fff780"
            strokeWidth={6}
            fill="none"
          />
          <Path d="M19 39L30 56L42 32M26 46L20 29" />
          <Path d="M78 78H31C7 77 13 42 31 42S45 63 56 63H75Q88 70 78 78Z" fill="#ffe19f" />
        </>
      )
    case 1:
      return (
        <>
          <Path
            d="M15 59Q13 43 22 39C21 20 43 15 50 31C57 15 79 20 78 39Q90 46 85 61C81 91 19 91 15 59Z"
            fill="#83e563"
          />
          <Path d="M25 62Q42 79 75 62Q52 51 25 62" fill="#e7ff92" stroke="none" />
        </>
      )
    case 2:
    case 6:
      return (
        <>
          <Path d="M26 52Q11 45 11 59Q15 75 34 66M74 52Q89 45 89 59Q85 75 66 66" fill="#a33824" />
          <Path d="M43 32Q28 17 45 18L50 26Q60 10 65 20L58 31" fill="#ff5550" />
          <Ellipse cx={50} cy={54} rx={30} ry={27} fill={id === 2 ? '#e55c31' : '#ffe66c'} />
          <Ellipse cx={50} cy={64} rx={22} ry={15} fill="#fff4d1" stroke="none" />
        </>
      )
    case 3:
      return (
        <>
          <Path d="M28 42Q16 24 24 20M58 43Q52 23 68 21" fill="none" />
          <Circle cx={24} cy={20} r={5} fill="#ffcf52" />
          <Circle cx={68} cy={21} r={5} fill="#ffcf52" />
          <Circle cx={72} cy={64} r={14} fill="#96cf22" />
          <Circle cx={57} cy={63} r={18} fill="#b7ed49" />
          <Circle cx={39} cy={55} r={25} fill="#d4ff67" />
          <Path d="M34 80H25M57 82H48M78 78H72" stroke="#fff7c9" strokeWidth={7} />
        </>
      )
    case 4:
      return (
        <>
          <Path d="M22 37Q12 64 29 76Q50 88 71 76Q88 64 78 37Q50 15 22 37Z" fill="#ffeac0" />
          <Path
            d="M31 31C21 15 4 53 15 59Q27 65 31 31ZM69 31C79 15 96 53 85 59Q73 65 69 31Z"
            fill="#bd6c44"
          />
          <Ellipse cx={50} cy={59} rx={7} ry={5} fill={ink} />
        </>
      )
    case 5:
      return (
        <>
          <Path d="M32 41C3 -4 52 1 45 41M55 41C48 1 97 -4 68 41" fill="white" />
          <Ellipse cx={50} cy={55} rx={31} ry={24} fill="white" />
          <Path
            d="M36 70V85M46 70H54V85H46ZM64 70H72V85H64Z"
            stroke="#fb4980"
            fill="white"
            strokeWidth={5}
          />
        </>
      )
    case 7:
      return (
        <>
          <Path d="M55 16C15 18 6 76 47 83Q73 90 87 55C64 70 40 41 55 16Z" fill="#ffdf65" />
          <Path
            d="M75 17L79 30L90 34L78 38L75 50L71 38L59 34L71 30Z"
            fill="#fff6d2"
            stroke="none"
          />
        </>
      )
    default:
      return <Path d="M50 84C-19 47 26 -1 50 34C74 -1 119 47 50 84Z" fill="#f93363" />
  }
}
export function Patch({ id }: { id: number }) {
  const x = id === 0 ? 30 : id === 3 ? 39 : id === 7 ? 37 : 50,
    y = [54, 43, 47, 49, 48, 48, 47, 57, 47][id] ?? 47
  return (
    <G stroke={ink} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round">
      <Circle cx={50} cy={50} r={47} fill={colors[id]} stroke="white" strokeWidth={5} />
      <Circle
        cx={50}
        cy={50}
        r={41}
        stroke="#fff"
        strokeWidth={2}
        strokeDasharray="4 6"
        fill="none"
        opacity={0.7}
      />
      <Critter id={id} />
      <G x={x} y={y}>
        {[-1, 1].map((side) => (
          <G key={side} x={side * (id === 0 ? 6 : id === 7 ? 7 : 10)}>
            <Ellipse cx={0} cy={0} rx={4} ry={6} stroke="none" fill={ink} />
            <Circle cx={1} cy={-2} r={1.5} stroke="none" fill="#fff" />
          </G>
        ))}
        {id === 2 || id === 6 ? (
          <Path d="M-10 10Q0 3 10 10Q0 23 -10 10Z" fill="#ffb023" />
        ) : (
          <Path d={id === 4 ? 'M-6 17Q0 22 6 17' : 'M-5 9Q0 16 5 9'} fill="none" strokeWidth={3} />
        )}
      </G>
    </G>
  )
}
export function Badge({ id, size }: { id: number; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Patch id={id} />
    </Svg>
  )
}
