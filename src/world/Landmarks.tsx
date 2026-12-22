import { Path, G, Ellipse, Circle, Rect } from 'react-native-svg'
const red = '#df5043',
  blue = '#344361',
  gold = '#ffbe47',
  cream = '#fff3cc'
export function Landmark({ name, night }: { name: string; night: boolean }) {
  const glass = night ? '#ffda73' : '#7bc8d5'
  if (/Windmill|Mill/.test(name))
    return (
      <G>
        <Ellipse rx={68} ry={20} fill="#134754" opacity={0.2} />
        <Path d="M-44 0L-28 -109H27L44 0Q3 21 -44 0" fill={cream} />
        <Path d="M10 8L8 -100H27L44 0Q22 9 10 8" fill="#ddac7b" />
        <Path d="M-41 -93Q-24 -134 0 -143Q21 -135 41 -93Q0 -75 -41 -93" fill={red} />
        <Path d="M-14 8V-21Q0 -38 14 -21V8Z" fill={blue} />
        {[0, 90, 180, 270].map((r) => (
          <G key={r} transform={`translate(0 -89) rotate(${r + 28})`}>
            <Path d="M0 0V-81H-21L-14 -17H0Z" fill="#fffef0" stroke="#a26b49" strokeWidth={5} />
            <Path d="M0 -68H-18M0 -49H-16M0 -32H-15" stroke="#ffad45" strokeWidth={4} />
          </G>
        ))}
        <Circle cy={-89} r={10} fill={gold} stroke={blue} strokeWidth={4} />
      </G>
    )
  if (/Steps|Wharf|Koi Bridge|Ford|Pool|Falls|Beach|Club|Bank|Lake|Arcade/.test(name))
    return (
      <G>
        <Ellipse cy={-55} rx={83} ry={74} fill="#76b6ad" stroke={cream} strokeWidth={8} />
        <Ellipse cy={-60} rx={69} ry={60} fill="#4ab5cd" />
        {[-1, 1].map((n) => (
          <G key={n} x={n * 30} y={n === 1 ? -16 : -106}>
            <Circle r={14} fill="#329b6b" />
            <Path d="M0 0Q-26 -12 -8 -11Q-1 -34 5 -13Q25 -20 0 0" fill="#ffd0df" />
          </G>
        ))}
        <G rotation={-19} origin="0,-55">
          <Path d="M-89 -49Q0 -138 89 -49" stroke="#944638" strokeWidth={44} fill="none" />
          <Path d="M-89 -55Q0 -143 89 -55" stroke="#ffc974" strokeWidth={31} fill="none" />
          <Path
            d="M-89 -55Q0 -143 89 -55"
            stroke="#bd7535"
            strokeWidth={26}
            strokeDasharray="2 8"
            fill="none"
          />
          {[-15, 14].map((y) => (
            <G y={y} key={y}>
              <Path
                d="M-89 -77Q0 -165 89 -77M-87 -50V-80M-40 -82V-113M0 -97V-126M40 -82V-113M87 -50V-80"
                stroke={red}
                fill="none"
                strokeWidth={7}
                strokeLinecap="round"
              />
            </G>
          ))}
        </G>
      </G>
    )
  if (/South Gate|Lantern Row/.test(name))
    return (
      <G>
        <Ellipse rx={82} ry={16} fill="#2b4358" opacity={0.24} />
        {[-53, 53].map((x) => (
          <G x={x} key={x}>
            <Rect x={-9} y={-121} width={18} height={117} fill={red} />
            <Rect x={-12} y={-25} width={24} height={24} fill={blue} />
          </G>
        ))}
        <Path d="M-78 -95H78M-82 -124H82" stroke={red} strokeWidth={13} />
        <Path d="M-90 -147Q0 -124 90 -147L83 -124Q0 -102 -83 -124Z" fill={blue} />
        <Rect x={-12} y={-124} width={24} height={27} fill={gold} />
        {[-29, 0, 29].map((x, i) => (
          <G key={x} x={x} y={i === 1 ? 8 : 0}>
            <Path d="M0 -95V-70" stroke={blue} strokeWidth={4} />
            <Rect
              x={-10}
              y={-75}
              width={20}
              height={28}
              rx={8}
              fill="#ff7350"
              stroke="#963640"
              strokeWidth={3}
            />
            <Path d="M0 -69V-54" stroke={cream} strokeWidth={5} />
          </G>
        ))}
      </G>
    )
  if (/Terrace|Light|Signal/.test(name))
    return (
      <G>
        <Ellipse rx={61} ry={22} fill="#335874" opacity={0.26} />
        <Path d="M-46 -7L-24 -120H24L46 -7Q0 21 -46 -7" fill={cream} />
        <Path d="M-39 -42L-34 -70H34L39 -42Q0 -21 -39 -42" fill={red} />
        <Rect x={-36} y={-145} width={72} height={45} rx={12} fill={blue} />
        <Rect x={-28} y={-136} width={56} height={27} rx={6} fill={glass} />
        <Path d="M-42 -142Q0 -203 42 -142Z" fill={red} />
        <Path d="M-13 2V-19Q0 -35 13 -19V2Z" fill={blue} />
        {night && <Circle cy={-122} r={53} fill="#fff0a5" opacity={0.29} />}
      </G>
    )
  if (/Market|Shack|Cart/.test(name))
    return (
      <G>
        <Ellipse rx={77} ry={19} fill={blue} opacity={0.21} />
        <Path d="M-65 0V-104H65V0Z" fill="#9f5731" />
        <Path d="M-56 -40V-90H56V-40Z" fill="#583746" />
        {Array.from({ length: 7 }, (_, i) => (
          <G key={i} x={-70 + 20 * i}>
            <Path d="M0 -116H20L30 -73Q20 -57 10 -73Z" fill={i % 2 ? cream : red} />
            <Circle cx={10} cy={-42} r={11} fill={i % 2 ? '#ff914a' : '#b8e760'} />
          </G>
        ))}
        <Rect x={-74} y={-39} width={148} height={14} rx={3} fill="#edb55b" />
      </G>
    )
  return null
}
export const special =
  /Windmill|Mill|Steps|Wharf|Koi Bridge|Ford|Pool|Falls|Beach|Club|Bank|Lake|Arcade|South Gate|Lantern Row|Terrace|Light|Signal|Market|Shack|Cart/
