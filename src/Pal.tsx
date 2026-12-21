import { Paused, Reduced } from './Motion'
import { useContext, useEffect, useState } from 'react'
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'

// Keep the main character crisp from a map pin up to the wardrobe mirror.
export function Pal({ size, flower }: { size: number; flower: boolean }) {
  const paused = useContext(Paused)
  const reduce = useContext(Reduced) || paused
  const [blink, set] = useState(false)
  useEffect(() => {
    if (size < 54 || reduce) {
      set(false)
      return
    }
    let reopen: ReturnType<typeof setTimeout>
    const timer = setInterval(() => {
      set(true)
      reopen = setTimeout(() => set(false), 145)
    }, 3750)
    return () => {
      clearTimeout(reopen)
      clearInterval(timer)
    }
  }, [size, reduce])
  const cap =
    'M12 184 Q20 145 59 130 C64 26 232 13 237 117 Q286 127 295 157 Q299 173 276 168 Q161 144 26 198 Q6 207 12 184Z'
  const face = 'M42 195C1 209 29 273 64 250Q158 322 252 219C308 243 319 163 272 166L234 118L56 145Z'
  return (
    <Svg width={size} height={size} viewBox="0 0 314 314">
      <G strokeLinejoin="round" stroke="#fff" strokeWidth={16} fill="white">
        <Path d={face} />
        <Path d={cap} />
        <Circle cx={44} cy={260} r={10} />
      </G>
      <Path d={face} fill="#974220" />
      <Path
        d="M36 236Q30 208 56 211M295 202Q294 178 268 187M147 219q6 -10 12 -5"
        stroke="#461b11"
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <G fill="#2d0f08" rotation={-14} origin="160,178">
        {[45, 65, 239, 259].map((x, i) => (
          <G key={x}>
            <Rect x={x} y={148} width={21} height={i % 2 ? 43 : 37} rx={10} />
            <Path
              d={'M' + (x + 4) + ' 163l10 -4m-10 14l10 -4'}
              stroke="#77321f"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </G>
        ))}
      </G>
      <G rotation={-11} origin="160,200">
        {[118, 189].map((x) =>
          blink ? (
            <Path
              key={x}
              d={'M' + (x - 23) + ' 205q23 -24 46 0'}
              stroke="#260d05"
              strokeWidth={7}
              fill="none"
              strokeLinecap="round"
            />
          ) : (
            <G key={x}>
              <Ellipse cx={x} cy={194} rx={25} ry={38} fill="#fff" />
              <Path d={'M' + (x - 25) + ' 194a25 38 0 1 1 50 0Z'} fill="#240f08" />
            </G>
          ),
        )}
        <Ellipse cx={78} cy={223} rx={15} ry={9} fill="#d43d28" />
        <Ellipse cx={229} cy={223} rx={15} ry={9} fill="#d43d28" />
        <Path d="M102 229Q150 248 206 229C194 300 112 291 102 229Z" fill="#960b20" />
        <Path d="M102 229Q150 248 206 229L201 246Q146 260 108 246Z" fill="white" />
        <Path d="M132 274Q151 252 181 272Q160 285 132 274Z" fill="#f66985" />
      </G>
      <Circle cx={44} cy={260} r={10} fill="none" stroke="#ffd459" strokeWidth={5} />
      <Path d={cap} fill="#c8ef43" />
      <Path d="M59 130Q145 141 237 117L234 97Q151 120 63 108Z" fill="#9bc519" />
      <Path
        d="M26 179Q125 122 279 149"
        fill="none"
        stroke="#92ba16"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path
        d="M77 88Q84 64 111 55M75 97L74 99"
        stroke="white"
        opacity={0.74}
        strokeWidth={5}
        fill="none"
        strokeLinecap="round"
      />
      {flower && (
        <G>
          {[0, 72, 144, 216, 288].map((r) => (
            <Circle key={r} cx={208} cy={101} r={11} fill="#fff" rotation={r} origin="208,114" />
          ))}
          <Circle cx={208} cy={114} r={8} fill="#ffd14a" />
        </G>
      )}
    </Svg>
  )
}
