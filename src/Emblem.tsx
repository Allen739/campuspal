import { memo } from 'react'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

// A 32-unit sticker sheet shared by the map, atlas, activity buttons and dock.
const red = '#ff7159',
  gold = '#ffcd42',
  blue = '#79c4ff',
  purple = '#b69af8',
  leaf = '#9cdb58',
  white = '#fffef5',
  ink = '#202122'
const drawings = {
  play: (
    <>
      <Path
        d="M10 6Q4 6 3 15L1.8 23Q2 30 8 26L12 22H20L24 26Q30 30 30 23L29 15Q28 6 22 6Z"
        fill={purple}
      />
      <Path d="M7 14h7M10.5 10.5v7" />
      <Circle cx="21" cy="16" r="2" fill={gold} />
      <Circle cx="25" cy="12" r="2" fill={red} />
    </>
  ),
  wardrobe: (
    <>
      <Path d="M12 7A4 4 0 1 1 18 10L16 12V15" strokeWidth={3} />
      <Path d="M16 14L3 23Q0 27 6 27H26Q32 27 29 23Z" fill={purple} />
      <Path d="M10 23H22" stroke={white} />
    </>
  ),
  lunch: (
    <>
      <Path d="M3 15H29V19H3Z" fill={leaf} />
      <Path d="M3 14Q4 4 16 4Q28 4 29 14ZM3 20H29Q29 28 24 28H8Q3 28 3 20Z" fill={gold} />
      <Path d="M11 8h1M17 10h1M22 8h1" stroke={white} />
    </>
  ),
  study: (
    <>
      <Path d="M2 6Q10 3 16 8Q22 3 30 6V26Q22 23 16 28Q10 23 2 26Z" fill={white} />
      <Path d="M16 8V27M7 12H11M7 17H11M21 17H25" />
      <Path d="M21 5V13L24 11L27 13V5Z" fill={red} strokeWidth={1.5} />
    </>
  ),
  coffee: (
    <>
      <Path d="M22 12H26Q33 13 28 20L22 21Z" fill={white} />
      <Path d="M4 11H24Q24 26 17 26H11Q4 26 4 11Z" fill={red} />
      <Ellipse cx={14} cy={11} rx={10} ry={3.5} fill="#934e38" />
      <Path d="M10 4V2M17 4V2M3 28H26" />
    </>
  ),
  map: (
    <>
      <Path d="M3 8L11 5L21 8L29 5V24L21 27L11 24L3 27Z" fill={leaf} />
      <Path d="M11 5V24L21 27V8Z" fill={white} />
      <Path d="M4 19L11 15L21 20L28 16" stroke={blue} strokeWidth={3} />
      <Path d="M22 18S15 12 15 8A7 7 0 0 1 29 8Q29 12 22 18Z" fill={red} />
      <Circle cx={22} cy={8} r={2.6} fill={white} stroke="none" />
    </>
  ),
  cup: (
    <>
      <Path d="M8 7H2Q2 17 10 17M24 7H30Q30 17 22 17" fill={gold} />
      <Path d="M14 17V23L10 27H22L18 23V17" fill="#ffa735" />
      <Path d="M7 4H25Q25 20 16 20T7 4Z" fill={gold} />
      <Path d="M12 8L16 7V15M13 15H19" />
      <Rect x={8} y={25} width={16} height={4} rx={1.5} fill={red} />
    </>
  ),
  chats: (
    <>
      <Path d="M19 11Q30 11 30 20Q30 24 27 25L28 30L22 27Q12 28 10 20Z" fill={purple} />
      <Path d="M14 3Q26 3 26 13T12 23L4 27L6 21Q2 18 2 13Q2 3 14 3Z" fill={blue} />
      <Path d="M10 11v2M18 11v2M12 16q2 2 4 0" />
    </>
  ),
  shop: (
    <>
      <Rect x={5} y={10} width={22} height={18} rx={2} fill="#ffda87" />
      <Path d="M10 28V18H17V28M21 19H23" fill={white} />
      <Path d="M2 11L6 4H26L30 11V13Q27 18 23 13Q19 18 16 13Q12 18 9 13Q5 18 2 13Z" fill={red} />
      <Path
        d="M9 12L12 5H16V12Q12 17 9 12M23 12L21 5H25L29 12Q26 16 23 12"
        fill={white}
        stroke="none"
      />
    </>
  ),
  atlas: (
    <>
      <Circle cx={16} cy={16} r={13.5} fill={blue} />
      <Path
        d="M4 11L10 10L8 7L14 3L20 4L18 9L13 10L15 14L11 16L7 15L4 13M29 13L23 10L18 14L20 18L25 18L27 23Q30 18 29 13M9 18L13 17L18 21L14 27L11 26L11 22Z"
        fill={leaf}
        strokeWidth={1.6}
      />
    </>
  ),
  newIsland: (
    <>
      <Path d="M3 24Q13 11 24 20L30 25L24 28H8Z" fill={gold} />
      <Path d="M12 21V3Q18 7 28 5L24 10L28 15Q21 17 12 13" fill={red} />
      <Path
        d="M2 26Q5 30 9 26Q12 30 16 26Q20 30 23 26Q27 30 30 26"
        stroke="#269ce6"
        strokeWidth={3}
      />
    </>
  ),
  bolt: <Path d="M18 2L5 18H14L12 30L28 12H19L23 2Z" fill={gold} />,
  focus: (
    <>
      <Path d="M12 3H20M16 4V8M24 9L27 6" />
      <Circle cx={16} cy={18} r={12} fill={red} />
      <Circle cx={16} cy={18} r={8} fill={white} strokeWidth={1.65} />
      <Path d="M16 13V18L20 20" />
    </>
  ),
  walk: (
    <>
      <Path d="M2 23L6 8L13 6Q13 12 19 10Q20 15 27 17Q30 18 30 23V26H3Z" fill={leaf} />
      <Path d="M3 20Q16 24 30 21V26H3Z" fill={white} />
      <Path d="M18 11L14 15M22 14L19 17" />
    </>
  ),
  send: (
    <>
      <Path d="M2 13L30 3L23 29L14 20L10 26L9 17Z" fill={white} />
      <Path d="M9 17L30 3L14 20L10 26Z" fill={blue} strokeWidth={1.5} />
    </>
  ),
  moon: (
    <>
      <Path d="M20 3A13 13 0 1 0 29 21Q20 22 17 15Q14 9 20 3Z" fill={gold} />
      <Path d="M8 17q2 3 5 0" strokeWidth={1.8} />
    </>
  ),
  sun: (
    <>
      <Circle cx={16} cy={16} r={9} fill={gold} />
      <Path d="M16 1v2M16 29v2M1 16h2M29 16h2M5 5l2 2M25 25l2 2M27 5l-2 2M5 27l2-2M13 14v1M19 14v1M14 19q2 2 4 0" />
    </>
  ),
  locate: (
    <>
      <Path d="M4 15L29 3L18 29L14 19Z" fill={blue} />
      <Path d="M14 19L28 4" strokeWidth={1.75} />
    </>
  ),
  gift: (
    <>
      <Path d="M16 11C-3 9 11 -6 16 11C22 -6 34 10 16 11Z" fill={red} />
      <Rect x={5} y={12} width={22} height={17} rx={2} fill={gold} />
      <Rect x={3} y={10} width={26} height={6} rx={1.5} fill={gold} />
      <Path d="M13 10H19V29H13Z" fill={red} strokeWidth={1.6} />
    </>
  ),
  school: (
    <>
      <Path d="M5 12H27V26H5Z" fill={white} />
      <Path d="M2 12L16 3L30 12Z" fill={red} />
      <Path d="M10 16V23M16 16V23M22 16V23M3 27H29" />
    </>
  ),
  bay: (
    <>
      <Path d="M16 2V22H4Z" fill={white} />
      <Path d="M19 7L29 21H19Z" fill={red} />
      <Path d="M2 23H30L25 29H7Z" fill={gold} />
    </>
  ),
  koi: (
    <>
      <Path d="M20 21L30 17L27 24L29 30L17 26Q5 27 3 14Q3 2 11 2Q20 3 18 13Z" fill={white} />
      <Path d="M5 7Q11 12 17 8M9 19L16 16" stroke={red} strokeWidth={4} />
      <Circle cx={9} cy={6} r={1.4} fill={ink} stroke="none" />
    </>
  ),
  wood: (
    <>
      <Path d="M14 29V17H19V29" fill="#d19a5f" />
      <Path d="M14 22C0 27 0 13 7 11C7 -1 23 0 24 11C34 12 30 27 18 22Z" fill={leaf} />
      <Path d="M16 25V13M16 19L11 15M16 19L21 16" />
    </>
  ),
  train: (
    <>
      <Path d="M10 21L5 30M22 21L27 30M8 27H24" />
      <Rect x={5} y={2} width={22} height={21} rx={6} fill={white} />
      <Rect x={9} y={6} width={14} height={8} rx={2} fill={blue} strokeWidth={1.6} />
      <Path d="M10 18h1M21 18h1" stroke={red} strokeWidth={3} />
    </>
  ),
  coral: (
    <>
      <Path
        d="M8 25C-3 15 4 8 8 11Q9 2 16 5Q23 2 24 11C31 9 33 16 24 25L20 29H12Z"
        fill="#ff94a9"
      />
      <Path d="M11 24L8 13M16 23V10M21 24L24 13" strokeWidth={1.65} />
    </>
  ),
  orchard: (
    <>
      <Path d="M16 10Q6 -1 3 14C0 25 9 32 16 28Q27 32 29 17Q29 5 16 10Z" fill={red} />
      <Path d="M16 10Q14 1 26 2Q24 10 16 10Z" fill={leaf} />
      <Path d="M8 14L7 18" stroke={white} />
    </>
  ),
  peak: (
    <>
      <Path d="M2 27L15 3L30 27Z" fill={blue} />
      <Path d="M8 16L15 3L23 16L17 15L15 19L12 15Z" fill={white} />
    </>
  ),
  sky: (
    <>
      <Path d="M12 19L13 28H19L20 19Z" fill={gold} />
      <Path d="M11 22C-9 -3 41 -3 21 22Z" fill={red} />
      <Path d="M14 21Q9 4 16 3Q23 4 18 21Z" fill={white} stroke="none" />
    </>
  ),
  flower: (
    <>
      <Path d="M16 29Q13 21 5 21Q6 29 16 29L27 23Q18 20 16 29Z" fill={leaf} />
      <Path
        d="M11 14C-2 13 3 1 11 7C13 -2 24 2 21 9C32 4 32 18 23 16C28 25 17 25 16 18C9 26 1 17 11 14Z"
        fill={purple}
      />
      <Circle cx={16} cy={12} r={4} fill={gold} strokeWidth={1.6} />
    </>
  ),
}
export const tabIcons = ['map', 'cup', 'chats', 'shop'] as const
export const worldIcons = [
  'school',
  'bay',
  'wood',
  'coral',
  'orchard',
  'peak',
  'sky',
  'flower',
  'koi',
  'train',
] as const
export const Emblem = memo(function Emblem({
  name,
  size = 24,
}: {
  name: keyof typeof drawings
  size?: number
}) {
  return (
    <Svg width={size} height={size} viewBox="-1 -1 34 34" accessible={false}>
      <G stroke={ink} strokeLinecap="round" strokeLinejoin="round" fill="none" strokeWidth={2.35}>
        {drawings[name]}
      </G>
    </Svg>
  )
})
