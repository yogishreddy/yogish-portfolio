// Isometric server chassis, drawn once per rack unit.
export default function Stack() {
  return (
    <svg className="rack" viewBox="0 0 560 470" fill="none" aria-hidden="true">
      <defs>
        <pattern id="mesh" width="36" height="18" patternUnits="userSpaceOnUse">
          <path
            d="M0 9 18 0 36 9 18 18Z"
            stroke="#385450"
            strokeWidth=".6"
            opacity=".55"
          />
        </pattern>
        <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="#61887d" opacity=".45" />
        </pattern>
        <radialGradient id="fade">
          <stop offset=".48" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="edge">
          <rect width="560" height="470" fill="url(#fade)" />
        </mask>
        <linearGradient id="surface" x2="1" y2="1">
          <stop stopColor="#203b3b" />
          <stop offset="1" stopColor="#0c151e" />
        </linearGradient>
        <linearGradient id="face">
          <stop stopColor="#15272b" />
          <stop offset="1" stopColor="#0b1219" />
        </linearGradient>
        <filter id="glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <g id="unit" strokeLinejoin="round">
          <path
            d="m120 150 160 80 160-80v39l-160 80-160-80Z"
            fill="url(#face)"
            stroke="#517478"
          />
          <path d="M280 230v39l160-80v-39Z" fill="#0a1018" stroke="#567474" />
          <path
            d="m120 150 160-80 160 80-160 80Z"
            fill="url(#surface)"
            stroke="#91b5af"
          />
          <path
            d="m123 183 157 78 157-78"
            stroke="#29ffc1"
            strokeWidth="6"
            filter="url(#glow)"
          />
          <path d="m121 183 159 79 159-79" stroke="#66f5c8" strokeWidth="2" />
          <g transform="matrix(1 .5 0 1 134 170)">
            {[0, 10, 20].map((x) => (
              <circle key={x} cx={x} r="2.6" fill="#76ffd2" />
            ))}
            {Array.from({ length: 14 }, (_, i) => (
              <path
                key={i}
                d={`M${54 + i * 5} -6v13`}
                stroke="#030b11"
                strokeWidth="3"
              />
            ))}
          </g>
          <g transform="matrix(1 -.5 0 1 300 235)">
            {[0, 42, 84].map((x) => (
              <g key={x}>
                <rect
                  x={x}
                  y="-6"
                  width="34"
                  height="12"
                  rx="2"
                  fill="#040a10"
                  stroke="#385051"
                />
                <path d={`M${x + 5} 0h7`} stroke="#55e7b7" strokeWidth="2" />
              </g>
            ))}
          </g>
        </g>
      </defs>
      <g mask="url(#edge)">
        <rect width="560" height="470" fill="url(#dots)" />
        <path d="M0 200h560v270H0Z" fill="url(#mesh)" />
        {[0, 1].map((n) => (
          <g
            key={n}
            transform={n ? "translate(560) scale(-1 1)" : ""}
            stroke="#48c9a4"
          >
            <path d="M270 347 99 432H8M228 321 117 376H65L0 409M199 300l-90 45-98-49M135 293l-40 20-80-40M139 253l-64-32v-43l-56-28M142 190l-66-33V92L8 58" />
            {[
              [117, 376],
              [109, 345],
              [75, 178],
              [76, 92],
              [95, 313],
            ].map(([cx, cy]) => (
              <circle key={cy} {...{ cx, cy }} r="4" fill="#8fffdc" />
            ))}
          </g>
        ))}
      </g>
      {[146, 73, 0].map((y) => (
        <use key={y} href="#unit" y={y} />
      ))}
      <g transform="matrix(1 .5 -1 .5 280 70)">
        <rect
          x="9"
          y="9"
          width="142"
          height="142"
          fill="url(#mesh)"
          stroke="#557d79"
        />
        {[0, 90, 180, 270].map((a) => (
          <g key={a} transform={`rotate(${a} 80 80)`} stroke="#5c998e">
            {Array.from({ length: 9 }, (_, i) => (
              <path key={i} d={`M${48 + i * 8} 42v-10l${i * 3 - 12} -12`} />
            ))}
          </g>
        ))}
        <rect
          x="40"
          y="40"
          width="80"
          height="80"
          rx="7"
          fill="#0a181c"
          stroke="#64ffd1"
          strokeWidth="2"
        />
        <path d="m59 66 15 14-15 14m23 0h21" stroke="#63ffd1" strokeWidth="6" />
      </g>
    </svg>
  );
}
