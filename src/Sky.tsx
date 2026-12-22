import { View } from 'react-native'
import Svg, { G, Path, Rect, Circle } from 'react-native-svg'
import { Drift, Float } from './Motion'

export function Spark({ size = 20, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Path d="M3 18Q2 3 26 4C31 23 18 30 7 22L2 29L0 26L18 11Q11 15 3 18Z" fill={color} />
    </Svg>
  )
}

export function Dusk() {
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 400 475" preserveAspectRatio="none">
        {Array.from({ length: 36 }, (_, i) => (
          <Circle
            key={i}
            cx={(i * 83) % 399}
            cy={(i * 57) % 217}
            r={i % 3 === 0 ? 1.5 : 0.9}
            fill="white"
            opacity={0.26 + (i % 4) * 0.14}
          />
        ))}
        <Circle cx={315} cy={66} r={53} fill="#fff1b5" opacity={0.06} />
        <Circle cx={315} cy={66} r={39} fill="#fff1b5" opacity={0.09} />
        <Path d="M325 39A29 29 0 1 0 342 76A28 28 0 0 1 325 39" fill="#fff4c5" />
        <Path d="M0 248Q60 193 155 226T400 222V475H0" fill="#776abb" />
        <Path d="M0 284Q114 209 242 253T400 270V475H0" fill="#4a468c" />
        {[8, 63, 117, 218, 272, 348].map((x, i) => (
          <G key={x} x={x} y={217 + Math.cos(i * 7) * 35}>
            <Rect x={0} y={0} width={48} height={111} fill="#383969" />
            <Path d="M-5 1L24 -18 53 1Z" fill="#292b59" />
            {Array.from({ length: 9 }, (_, j) => (
              <Rect
                key={j}
                x={7 + 14 * (j % 3)}
                y={7 + 18 * Math.floor(j / 3)}
                width={6}
                height={10}
                rx={1.5}
                fill={j % 4 === 0 ? '#ffdaa8' : '#635f94'}
              />
            ))}
          </G>
        ))}
        <Path d="M0 292Q90 264 186 297T400 291V475H0" fill="#252342" />
      </Svg>
      {[
        [14, 13, 19],
        [58, 8, 12],
        [82, 32, 22],
        [31, 26, 15],
      ].map(([x, y, z], i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: (x + '%') as `${number}%`,
            top: (y + '%') as `${number}%`,
          }}
        >
          <Float seed={i}>
            <Spark size={z} color="#fff3cf" />
          </Float>
        </View>
      ))}
      {[
        [14, 70],
        [212, 113],
      ].map(([x, y], i) => (
        <View key={i} style={{ position: 'absolute', left: x, top: y }}>
          <Drift range={i === 0 ? 21 : -27}>
            <Svg width={114} height={43} viewBox="0 0 114 43">
              <Path
                d="M0 35Q0 19 19 21C23 -6 60 -7 67 19Q88 9 93 28Q107 24 114 35Z"
                fill="#fff"
                opacity=".16"
              />
            </Svg>
          </Drift>
        </View>
      ))}
    </View>
  )
}
