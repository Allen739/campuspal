import { memo, useContext, useEffect, useState } from 'react'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { Paused, Reduced } from './Motion'
import { Patch } from './Badge'
import { Band, Bow, EarCups, Glasses } from './Wearables'
import type { Person } from './model'

const ink = '#2b151a',
  orange = '#ff7b24',
  violet = '#cdb8ff'
export const faces = ['Pal', 'Callum', 'Priya', 'Leo', 'Joan', 'Tola', 'Marcus', 'Mina'] as const
const skin = [
  '#a04422',
  '#ffbf85',
  '#a95c38',
  '#76d6fc',
  '#ffcbad',
  '#783a26',
  '#955333',
  '#ffcea8',
]
const shade = [
  '#792b17',
  '#ec8651',
  '#793524',
  '#419bdd',
  '#ff9278',
  '#55221b',
  '#71351e',
  '#ee8f72',
]
const tilts = [-7, -4, 4, 7, -6, 5, -4, 5]
const crown =
  'M22 103Q24 83 49 77C48 5 164 -1 170 76Q192 82 198 103Q200 115 185 110Q111 85 34 110Q16 116 22 103Z'

function Back({ i }: { i: number }) {
  switch (i) {
    case 1:
      return (
        <>
          <Circle cx={111} cy={32} r={25} fill={orange} />
          <Path
            d="M100 20Q107 13 119 20M97 31Q111 21 126 30"
            stroke="#ffbe59"
            strokeWidth={4}
            fill="none"
          />
          <Rect x={89} y={42} width={42} height={12} rx={6} fill="#ab72ff" />
        </>
      )
    case 2:
    case 7:
      return (
        <Path
          d="M24 164Q20 27 108 24Q192 18 196 168Q198 194 173 190Q110 180 47 190Q20 194 24 164Z"
          fill={i === 2 ? '#54222a' : '#292033'}
        />
      )
    case 4:
      return (
        <Path
          d="M41 163C3 165 3 124 19 117Q-1 89 24 75Q15 46 50 45Q48 18 82 23Q111 -2 137 23Q168 15 171 48Q201 43 195 77Q222 96 199 120Q213 154 177 164Z"
          fill={violet}
        />
      )
    case 5:
      return <Path d="M78 46Q63 4 107 36Q147 -7 152 27L132 53" fill="#ffcf44" />
    default:
      return null
  }
}

function Hair({ i, flower }: { i: number; flower: boolean }) {
  switch (i) {
    case 1:
      return (
        <>
          <Path d="M39 123C3 28 195 3 183 119Q154 108 129 77Q100 101 58 101Z" fill={orange} />
          <Path
            d="M51 84Q74 52 111 56M62 92Q98 85 122 67"
            fill="none"
            stroke="#ffbf57"
            strokeWidth={6}
          />
          <Path d="M160 95L182 47L188 36L192 50L170 100Z" fill="#ffcc49" strokeWidth={3} />
          <Path d="M182 47L188 36L192 50Z" fill="#fff3d8" strokeWidth={3} />
          <Path
            d="M43 135Q43 150 63 145Q78 138 108 145Q140 139 155 145Q174 151 178 134C198 148 181 174 168 173Q170 189 145 189Q128 211 108 196Q88 210 74 190Q47 191 49 172Q22 166 43 135Z"
            fill={orange}
          />
          <Path
            d="M49 157Q53 166 62 165M157 161Q168 164 172 155M91 188L102 191"
            stroke="#ffb544"
            strokeWidth={4}
            fill="none"
          />
        </>
      )
    case 2:
      return (
        <>
          <Path
            d="M32 136Q13 32 107 27Q203 22 186 141Q166 108 164 83Q115 44 55 84Q55 120 32 136Z"
            fill="#562732"
          />
          <Path
            d="M51 75Q74 40 102 40M151 47Q179 66 178 100"
            fill="none"
            stroke="#a05346"
            strokeWidth={7}
          />
          <Path d="M151 38Q184 65 176 128Q162 55 151 38Z" fill="#ffa43e" strokeWidth={3} />
          <Circle cx={42} cy={154} r={9} fill="#ffbc38" />
          <Circle cx={178} cy={154} r={9} fill="#ffbc38" />
        </>
      )
    case 3:
      return (
        <>
          <Path
            d="M37 107Q14 84 35 71Q23 39 57 43Q61 14 90 30Q115 4 133 31Q167 16 169 49Q201 54 185 85L175 110Q138 62 37 107Z"
            fill="#303471"
          />
          <Path
            d="M50 62Q56 47 72 53M91 48Q100 32 115 46M139 50Q152 43 158 57"
            fill="none"
            stroke="#6467c4"
            strokeWidth={5}
          />
          <Path d="M31 78Q109 58 189 78L183 104Q110 86 37 104Z" fill="#fc3c7c" />
          <Path d="M36 87Q109 69 185 87" stroke="white" strokeWidth={5} fill="none" />
        </>
      )
    case 4:
      return (
        <>
          <Path
            d="M34 132C14 125 13 95 30 89Q21 63 52 59Q53 28 85 36Q109 10 138 36Q167 30 169 58Q201 63 189 93Q211 122 177 133L165 97Q149 104 140 84Q119 101 95 81Q83 101 59 96L44 133Z"
            fill={violet}
            stroke="#543769"
          />
          <Path
            d="M45 82Q49 69 62 71M78 61Q85 50 98 57M115 47Q131 39 138 55M154 69Q169 59 175 80"
            fill="none"
            stroke="#eee2ff"
            strokeWidth={6}
          />
        </>
      )
    case 5:
      return (
        <>
          <Path d="M36 118C14 16 195 8 184 117Q120 55 36 118Z" fill="#ffc83a" />
          <Path
            d="M52 80Q64 57 91 53M139 51Q159 59 166 77"
            stroke="#fff291"
            fill="none"
            strokeWidth={5}
          />
          <Path d="M34 92Q106 53 186 92L181 112Q106 76 39 112Z" fill="#ff4387" />
          <Path d="M41 96Q62 85 83 84" stroke="#ffadbb" strokeWidth={4} fill="none" />
          <Circle cx={110} cy={41} r={14} fill="#fd4886" />
          {[31, 189].map((x) => (
            <Circle key={x} cx={x} cy={156} r={14} fill="none" stroke="#ffc32f" strokeWidth={7} />
          ))}
        </>
      )
    case 6:
      return (
        <>
          <Path d="M39 104Q34 25 118 32Q184 26 178 105Z" fill="#20895c" />
          <Path d="M51 79Q65 45 106 45" stroke="#56d990" strokeWidth={7} fill="none" />
          <Path d="M142 78Q141 47 182 24Q196 54 142 78Z" fill="#ff8737" />
          <Path
            d="M30 104Q44 62 145 76L181 91Q191 103 170 104Q99 93 48 111Q26 119 30 104"
            fill="#3bc877"
          />
          <Path d="M50 98Q85 83 148 90" stroke="#196549" strokeWidth={4} fill="none" />
          <Path
            d="M42 138Q53 154 78 146Q112 135 147 145Q167 148 178 136C195 180 148 205 110 200Q40 198 42 138Z"
            fill="#fff6dd"
          />
        </>
      )
    case 7:
      return (
        <>
          <Path
            d="M27 158Q12 17 113 25C182 22 198 98 189 166L170 146L162 95L124 95L117 75L114 95H55L47 150Z"
            fill="#292033"
          />
          <Path d="M53 70Q75 36 111 41" fill="none" stroke="#554568" strokeWidth={8} />
          <Path d="M149 64L174 54M155 76L180 66" stroke="#73ddff" strokeWidth={6} />
        </>
      )
    default:
      return (
        <>
          <Path d={crown} fill="#d1fa10" />
          <Path
            d="M50 74Q50 62 55 56Q105 67 165 54L169 74Q104 62 50 79"
            fill="#548707"
            stroke="none"
          />
          <Path d="M37 100Q102 68 179 92" fill="none" strokeWidth={2.8} />
          <Path d="M65 48Q75 33 98 31" stroke="#f7ff86" strokeWidth={6} fill="none" />
          {flower && (
            <G x={146} y={62}>
              <Path
                d="M-7 -15C-5 -29 12 -25 12 -12C28 -12 27 6 15 7C21 23 2 25 -3 14C-14 26 -27 12 -17 3C-31 -4 -22 -20 -7 -15Z"
                fill="#fff"
                strokeWidth={4}
              />
              <Circle cx={0} cy={0} r={8} fill="#ffbd17" stroke="none" />
            </G>
          )}
          <Circle cx={41} cy={157} r={11} stroke="#ffcb32" strokeWidth={6} fill="none" />
        </>
      )
  }
}

function Expression({ i, blink, gear }: { i: number; blink: number; gear: number }) {
  const glasses = gear === 1 || gear === 3 || gear === 4
  const frames = i === 2 ? '#ff428e' : i === 4 ? '#6954dc' : i === 7 ? '#ed3344' : null
  const cheek = i === 3 ? '#537ae4' : '#ff6c55'
  const gaze = [5, -5, 4, 3, -4, -4, 3, 4][i]!
  return (
    <>
      {[0, 1].map((j) => (
        <G key={j} x={j ? 137 : 83} y={125}>
          <Ellipse cx={j ? 21 : -21} cy={19} rx={10} ry={5} fill={cheek} stroke="none" />
          {i === 5 && (
            <Path
              d={j ? 'M13 -10L22 -18M15 -4L24 -8' : 'M-13 -10L-22 -18M-15 -4L-24 -8'}
              strokeWidth={4}
            />
          )}
          {gear === 1 ? null : blink === 2 ? (
            <Path d="M-15 3Q0 -9 15 3" strokeWidth={6} fill="none" />
          ) : (
            <G
              scaleX={gear === 4 ? 0.62 : gear === 3 ? 0.75 : 1}
              scaleY={blink === 1 ? 0.45 : gear === 4 ? 0.62 : gear === 3 ? 0.75 : 1}
            >
              <Ellipse cx={0} cy={0} rx={18} ry={22} strokeWidth={3.5} fill="#fffdf8" />
              <Ellipse cx={gaze} cy={-3} rx={12} ry={16} fill="#2a1319" stroke="none" />
              <Circle cx={gaze + 3} cy={-10} r={4} fill="white" stroke="none" />
              <Circle cx={gaze + 7} cy={-3} r={1.8} fill="white" stroke="none" />
            </G>
          )}
        </G>
      ))}
      {i === 6 || i === 3 ? (
        <>
          <Path d="M92 170Q110 186 128 170" strokeWidth={4} fill="none" />
          <Path
            d="M110 148C94 136 76 158 62 147Q67 177 110 159Q152 177 158 147C144 158 126 136 110 148Z"
            fill={i === 6 ? '#fffdf5' : '#313275'}
            strokeWidth={3.5}
          />
        </>
      ) : i === 7 ? (
        <>
          <Path d="M94 159Q114 170 128 153" fill="none" strokeWidth={4} />
          <Circle cx={142} cy={167} r={23} fill="#ff77b8" stroke="#9e3167" strokeWidth={3} />
          <Path d="M129 161Q130 156 136 154" stroke="white" fill="none" strokeWidth={5} />
        </>
      ) : (
        <>
          <Path d="M76 152Q105 161 144 150C135 193 89 193 76 152Z" fill="#8b0f29" strokeWidth={4} />
          <Path d="M80 155Q108 163 140 153L135 162Q106 171 86 163Z" fill="#fff" stroke="none" />
          <Path d="M98 176Q110 165 125 175Q112 184 98 176" fill="#ff6971" stroke="none" />
        </>
      )}
      {frames && !glasses && (
        <G fill="none" stroke={frames} strokeWidth={7}>
          <Path d="M103 124Q110 118 117 124M55 122L47 113M165 122L173 113" />
          {[81, 139].map((x) => (
            <Ellipse key={x} cx={x} cy={125} rx={24} ry={25} />
          ))}
        </G>
      )}
      {glasses && <Glasses id={gear} />}
    </>
  )
}

const Portrait = memo(function Portrait({
  i,
  size,
  gear,
  wear,
}: {
  i: number
  size: number
  gear: number
  wear: number
}) {
  const paused = useContext(Paused),
    reduced = useContext(Reduced)
  const [blink, setBlink] = useState(0)
  const canBlink = size >= 88 && !paused && !reduced && gear !== 1
  useEffect(() => {
    if (!canBlink) return
    let timer: ReturnType<typeof setTimeout>
    // Only schedule the four eyelid poses. Small map markers have no timers.
    const poses = [1, 2, 1, 0] as const
    const delays = [3200 + i * 153, 42, 72, 48]
    function step(n: number) {
      timer = setTimeout(() => {
        setBlink(poses[n]!)
        step((n + 1) % poses.length)
      }, delays[n])
    }
    step(0)
    return () => {
      clearTimeout(timer)
      setBlink(0)
    }
  }, [canBlink, i])
  return (
    <Svg width={size} height={size} viewBox="0 0 220 220">
      <G
        stroke={ink}
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        rotation={tilts[i]}
        origin="110,110"
      >
        <Back i={i} />
        <Path
          d="M40 110C41 25 178 25 180 110C218 101 214 163 175 148Q156 190 110 192Q64 190 45 148C6 164 3 101 40 110Z"
          fill={skin[i]}
        />
        <Path
          d="M44 124Q52 169 113 186Q60 185 45 142Q24 154 19 131Q28 140 44 124"
          fill={shade[i]}
          stroke="none"
        />
        <Path
          d="M26 128Q29 119 37 129M183 129Q191 119 194 128"
          strokeWidth={3}
          fill="none"
          opacity={0.65}
        />
        <Hair i={i} flower={wear < 0} />
        <Expression i={i} gear={gear} blink={canBlink ? blink : 0} />
        {gear === 2 && (
          <>
            <Band />
            <EarCups />
          </>
        )}
        {wear >= 0 && (
          <G transform={`translate(${i === 0 ? 119 : 115} ${i === 0 ? 34 : 31}) scale(0.55)`}>
            <Patch id={wear} />
          </G>
        )}
        {gear === 0 && <Bow />}
      </G>
    </Svg>
  )
})
export function Face({
  p,
  size = 60,
  gear,
}: {
  p: Pick<Person, 'face'> & Partial<Person>
  size?: number
  gear?: number
}) {
  return (
    <Portrait
      i={faces[p.face] ? p.face : 0}
      size={size}
      gear={gear ?? p.gear ?? -1}
      wear={p.wear ?? -1}
    />
  )
}
