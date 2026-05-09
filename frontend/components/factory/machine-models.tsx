"use client"

/**
 * Stylized low-poly 3D models for each machine on the factory floor.
 *
 * Each model is rendered with:
 *   - origin at the rectangle center (x = 0, z = 0)
 *   - bottom resting on the floor (y = 0)
 *
 * Models scale themselves to fit inside the supplied `width` × `depth`
 * footprint (in world units). Heights are model-specific and exported
 * via `MODEL_HEIGHT` so labels and status indicators can be placed.
 */

export type ModelProps = {
  width: number
  depth: number
  /** Zone fill color (pastel) */
  color: string
  /** Zone stroke color (saturated) */
  accent: string
}

const STEEL = "#94a3b8"
const DARK_STEEL = "#475569"
const HOUSING = "#1f2937"
const SAFETY_YELLOW = "#facc15"
const CARDBOARD = "#d97706"

// ---------------------------------------------------------------------------
// MACHINING BAY
// ---------------------------------------------------------------------------

function CncMill({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Base cabinet */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.85, 0.4, d * 0.85]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.2} />
      </mesh>
      {/* Worktable */}
      <mesh position={[0, 0.46, 0.05]} castShadow>
        <boxGeometry args={[w * 0.55, 0.1, d * 0.55]} />
        <meshStandardMaterial color={STEEL} roughness={0.35} metalness={0.7} />
      </mesh>
      {/* Gantry columns */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * w * 0.38, 0.95, -d * 0.32]}
          castShadow
        >
          <boxGeometry args={[0.14, 1.1, 0.14]} />
          <meshStandardMaterial color={accent} roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
      {/* Crossbeam */}
      <mesh position={[0, 1.45, -d * 0.32]} castShadow>
        <boxGeometry args={[w * 0.85, 0.18, 0.22]} />
        <meshStandardMaterial color={accent} roughness={0.35} metalness={0.5} />
      </mesh>
      {/* Spindle head */}
      <mesh position={[0, 1.32, -d * 0.32 + 0.18]} castShadow>
        <boxGeometry args={[0.22, 0.22, 0.22]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.7} />
      </mesh>
      {/* Spindle */}
      <mesh position={[0, 1.05, -d * 0.32 + 0.18]} castShadow>
        <cylinderGeometry args={[0.06, 0.04, 0.36, 16]} />
        <meshStandardMaterial color={STEEL} metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  )
}

function Lathe({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Bed */}
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.9, 0.32, d * 0.45]} />
        <meshStandardMaterial color={color} metalness={0.2} />
      </mesh>
      {/* Headstock */}
      <mesh position={[-w * 0.3, 0.55, 0]} castShadow>
        <boxGeometry args={[w * 0.22, 0.55, d * 0.45]} />
        <meshStandardMaterial color={accent} metalness={0.4} />
      </mesh>
      {/* Chuck */}
      <mesh
        position={[-w * 0.16, 0.5, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.16, 0.16, 0.1, 18]} />
        <meshStandardMaterial color={STEEL} metalness={0.8} roughness={0.25} />
      </mesh>
      {/* Workpiece */}
      <mesh
        position={[0.04, 0.5, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.06, 0.06, w * 0.42, 16]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.85} />
      </mesh>
      {/* Tailstock */}
      <mesh position={[w * 0.32, 0.5, 0]} castShadow>
        <boxGeometry args={[w * 0.18, 0.45, d * 0.35]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Cross-slide on bed */}
      <mesh position={[-w * 0.05, 0.42, d * 0.1]} castShadow>
        <boxGeometry args={[0.18, 0.1, 0.16]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.5} />
      </mesh>
    </group>
  )
}

function PressBrake({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Base */}
      <mesh position={[0, 0.2, d * 0.1]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.9, 0.4, d * 0.6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* C-frame side plates */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * w * 0.4, 0.95, 0]} castShadow>
          <boxGeometry args={[0.18, 1.5, d * 0.55]} />
          <meshStandardMaterial color={accent} metalness={0.4} />
        </mesh>
      ))}
      {/* Upper ram */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <boxGeometry args={[w * 0.85, 0.22, d * 0.18]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.7} />
      </mesh>
      {/* Punch tool */}
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[w * 0.7, 0.16, 0.06]} />
        <meshStandardMaterial color={STEEL} metalness={0.85} />
      </mesh>
      {/* Die bed */}
      <mesh position={[0, 0.46, 0]} castShadow>
        <boxGeometry args={[w * 0.7, 0.1, 0.1]} />
        <meshStandardMaterial color={STEEL} metalness={0.75} />
      </mesh>
      {/* Sheet metal piece */}
      <mesh position={[0, 0.5, d * 0.18]} castShadow>
        <boxGeometry args={[w * 0.55, 0.02, d * 0.25]} />
        <meshStandardMaterial color={STEEL} metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  )
}

function SpotWelder({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Base */}
      <mesh position={[0, 0.15, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.5, 0.3, d * 0.6]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Vertical post (transformer housing) */}
      <mesh position={[-w * 0.15, 0.85, 0]} castShadow>
        <boxGeometry args={[0.22, 1.1, 0.22]} />
        <meshStandardMaterial color={accent} metalness={0.4} />
      </mesh>
      {/* Upper arm */}
      <mesh position={[w * 0.05, 1.22, 0]} castShadow>
        <boxGeometry args={[w * 0.45, 0.1, 0.12]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Lower arm */}
      <mesh position={[w * 0.05, 0.78, 0]} castShadow>
        <boxGeometry args={[w * 0.45, 0.1, 0.12]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Upper electrode */}
      <mesh position={[w * 0.25, 1.1, 0]} castShadow>
        <coneGeometry args={[0.05, 0.18, 12]} />
        <meshStandardMaterial
          color="#b91c1c"
          emissive="#7f1d1d"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Lower electrode */}
      <mesh
        position={[w * 0.25, 0.9, 0]}
        rotation={[Math.PI, 0, 0]}
        castShadow
      >
        <coneGeometry args={[0.05, 0.18, 12]} />
        <meshStandardMaterial
          color="#b91c1c"
          emissive="#7f1d1d"
          emissiveIntensity={0.4}
        />
      </mesh>
      {/* Control box */}
      <mesh position={[-w * 0.15, 0.55, d * 0.22]} castShadow>
        <boxGeometry args={[0.16, 0.18, 0.05]} />
        <meshStandardMaterial color={HOUSING} />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// ASSEMBLY
// ---------------------------------------------------------------------------

function Conveyor({ width: w, depth: d, color, accent }: ModelProps) {
  const rollerR = Math.min(d * 0.35, 0.18)
  return (
    <group>
      {/* Legs */}
      {[-0.42, -0.14, 0.14, 0.42].map((fx) => (
        <mesh key={fx} position={[fx * w, 0.13, 0]} castShadow>
          <boxGeometry args={[0.08, 0.26, d * 0.6]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      ))}
      {/* Belt deck */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.95, 0.04, d * 0.7]} />
        <meshStandardMaterial color={DARK_STEEL} roughness={0.95} />
      </mesh>
      {/* End rollers */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * w * 0.46, 0.32, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[rollerR, rollerR, d * 0.7, 18]} />
          <meshStandardMaterial color={STEEL} metalness={0.7} />
        </mesh>
      ))}
      {/* Side rails */}
      {[-1, 1].map((s) => (
        <mesh
          key={`rail${s}`}
          position={[0, 0.4, s * d * 0.36]}
          castShadow
        >
          <boxGeometry args={[w * 0.95, 0.06, 0.03]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {/* Sample packages */}
      {[
        { x: -w * 0.3, z: -d * 0.08 },
        { x: -w * 0.05, z: d * 0.1 },
        { x: w * 0.22, z: -d * 0.05 },
      ].map((p, i) => (
        <mesh
          key={i}
          position={[p.x, 0.46, p.z]}
          rotation={[0, i * 0.4, 0]}
          castShadow
        >
          <boxGeometry args={[0.2, 0.18, 0.2]} />
          <meshStandardMaterial color={CARDBOARD} roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function RobotArm({ width: w, depth: d, color, accent }: ModelProps) {
  const baseR = Math.min(w, d) * 0.3
  return (
    <group>
      {/* Base disc */}
      <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[baseR, baseR * 1.05, 0.2, 24]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Pillar */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.18, 0.5, 16]} />
        <meshStandardMaterial color={accent} metalness={0.5} />
      </mesh>
      {/* Shoulder joint */}
      <mesh position={[0, 0.7, 0]} castShadow>
        <sphereGeometry args={[0.16, 18, 14]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Upper arm */}
      <group position={[0, 0.7, 0]} rotation={[0, 0, -0.55]}>
        <mesh position={[0.42, 0, 0]} castShadow>
          <boxGeometry args={[0.85, 0.16, 0.16]} />
          <meshStandardMaterial color={accent} metalness={0.5} />
        </mesh>
        {/* Elbow joint */}
        <mesh position={[0.85, 0, 0]} castShadow>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
        </mesh>
        {/* Forearm */}
        <group position={[0.85, 0, 0]} rotation={[0, 0, -0.85]}>
          <mesh position={[0.3, 0, 0]} castShadow>
            <boxGeometry args={[0.6, 0.12, 0.12]} />
            <meshStandardMaterial color={color} metalness={0.4} />
          </mesh>
          {/* Wrist */}
          <mesh position={[0.6, 0, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.1, 12]} />
            <meshStandardMaterial color={DARK_STEEL} metalness={0.7} />
          </mesh>
          {/* Gripper jaws */}
          {[-1, 1].map((s) => (
            <mesh
              key={s}
              position={[0.7, s * 0.05, 0]}
              castShadow
            >
              <boxGeometry args={[0.08, 0.04, 0.12]} />
              <meshStandardMaterial color={SAFETY_YELLOW} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  )
}

function QcStation({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Table top */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.85, 0.08, d * 0.7]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Legs */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz], i) => (
        <mesh
          key={i}
          position={[sx * w * 0.38, 0.22, sz * d * 0.3]}
          castShadow
        >
          <boxGeometry args={[0.06, 0.45, 0.06]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      ))}
      {/* Vertical post */}
      <mesh
        position={[w * 0.32, 0.85, -d * 0.25]}
        castShadow
      >
        <cylinderGeometry args={[0.04, 0.04, 0.85, 12]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Horizontal arm */}
      <mesh position={[w * 0.16, 1.2, -d * 0.25]} castShadow>
        <boxGeometry args={[0.36, 0.05, 0.05]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Camera body */}
      <mesh position={[0, 1.13, -d * 0.25]} castShadow>
        <boxGeometry args={[0.18, 0.16, 0.22]} />
        <meshStandardMaterial color={HOUSING} metalness={0.4} />
      </mesh>
      {/* Lens */}
      <mesh position={[0, 1.05, -d * 0.25]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.95} roughness={0.1} />
      </mesh>
      {/* Inspected part */}
      <mesh position={[0, 0.55, d * 0.05]} castShadow>
        <boxGeometry args={[0.18, 0.1, 0.18]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Indicator light */}
      <mesh position={[w * 0.28, 0.55, d * 0.25]} castShadow>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial
          color="#22c55e"
          emissive="#22c55e"
          emissiveIntensity={0.7}
        />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// UTILITIES
// ---------------------------------------------------------------------------

function Compressor({ width: w, depth: d, color, accent }: ModelProps) {
  const tankR = Math.min(d * 0.32, 0.32)
  const tankY = tankR + 0.12
  return (
    <group>
      {/* Saddle supports */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * w * 0.28, 0.06, 0]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[0.1, 0.12, d * 0.55]} />
          <meshStandardMaterial color={DARK_STEEL} />
        </mesh>
      ))}
      {/* Horizontal tank */}
      <mesh
        position={[0, tankY, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[tankR, tankR, w * 0.85, 24]} />
        <meshStandardMaterial color={color} metalness={0.45} roughness={0.4} />
      </mesh>
      {/* Tank end caps */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * w * 0.425, tankY, 0]}
          rotation={[0, 0, (s * Math.PI) / 2]}
          castShadow
        >
          <sphereGeometry
            args={[tankR, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]}
          />
          <meshStandardMaterial color={accent} metalness={0.5} />
        </mesh>
      ))}
      {/* Motor housing on top */}
      <mesh position={[0, tankY + tankR + 0.18, 0]} castShadow>
        <boxGeometry args={[w * 0.32, 0.3, d * 0.4]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Motor cylinder */}
      <mesh
        position={[0, tankY + tankR + 0.18, 0]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.12, 0.12, w * 0.18, 16]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Outlet pipe */}
      <mesh position={[w * 0.42, tankY + 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.04, 0.4, 12]} />
        <meshStandardMaterial color={STEEL} metalness={0.7} />
      </mesh>
      {/* Pressure gauge */}
      <mesh
        position={[w * 0.36, tankY + 0.05, d * 0.18]}
        castShadow
      >
        <cylinderGeometry args={[0.05, 0.05, 0.04, 16]} />
        <meshStandardMaterial color="#fef3c7" />
      </mesh>
    </group>
  )
}

function Generator({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Skid base */}
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.9, 0.12, d * 0.85]} />
        <meshStandardMaterial color={DARK_STEEL} />
      </mesh>
      {/* Enclosure */}
      <mesh position={[0, 0.7, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.85, 1.1, d * 0.8]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.6} />
      </mesh>
      {/* Door panel */}
      <mesh position={[0, 0.7, d * 0.4 + 0.006]} castShadow>
        <boxGeometry args={[w * 0.55, 0.85, 0.012]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Handle */}
      <mesh position={[w * 0.18, 0.7, d * 0.41]} castShadow>
        <boxGeometry args={[0.06, 0.04, 0.02]} />
        <meshStandardMaterial color={STEEL} metalness={0.8} />
      </mesh>
      {/* Side louvres */}
      {[-2, -1, 0, 1, 2].map((i) => (
        <mesh
          key={i}
          position={[w * 0.425 + 0.01, 0.7 + i * 0.13, 0]}
          castShadow
        >
          <boxGeometry args={[0.005, 0.05, d * 0.55]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {/* Exhaust stack */}
      <mesh position={[w * 0.3, 1.6, -d * 0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.7, 16]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Stack rain cap */}
      <mesh
        position={[w * 0.3, 1.98, -d * 0.3]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[0.09, 0.05, 0.18, 12]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.6} />
      </mesh>
      {/* Status panel */}
      <mesh position={[-w * 0.25, 0.95, d * 0.4 + 0.008]} castShadow>
        <boxGeometry args={[0.18, 0.12, 0.015]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <mesh position={[-w * 0.25, 0.96, d * 0.4 + 0.016]}>
        <boxGeometry args={[0.14, 0.06, 0.001]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#fbbf24"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// PACKAGING & DISPATCH
// ---------------------------------------------------------------------------

function PackagingLine({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Belt */}
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.95, 0.05, d * 0.75]} />
        <meshStandardMaterial color={DARK_STEEL} />
      </mesh>
      {/* Side rails */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[0, 0.34, s * d * 0.38]}
          castShadow
        >
          <boxGeometry args={[w * 0.95, 0.05, 0.04]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
      {/* End rollers */}
      {[-1, 1].map((s) => (
        <mesh
          key={`r${s}`}
          position={[s * w * 0.46, 0.26, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          castShadow
        >
          <cylinderGeometry args={[d * 0.28, d * 0.28, d * 0.75, 16]} />
          <meshStandardMaterial color={STEEL} metalness={0.7} />
        </mesh>
      ))}
      {/* Sealing arch posts */}
      {[-1, 1].map((s) => (
        <mesh
          key={`p${s}`}
          position={[0, 0.55, s * d * 0.36]}
          castShadow
        >
          <boxGeometry args={[0.08, 0.55, 0.08]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      ))}
      {/* Arch top */}
      <mesh position={[0, 0.85, 0]} castShadow>
        <boxGeometry args={[0.18, 0.1, d * 0.78]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Sealer head */}
      <mesh position={[0, 0.74, 0]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.18]} />
        <meshStandardMaterial color={HOUSING} />
      </mesh>
      {/* Boxes on belt */}
      {[
        { x: -w * 0.32, color: CARDBOARD },
        { x: -w * 0.05, color: SAFETY_YELLOW },
        { x: w * 0.28, color: CARDBOARD },
      ].map((p, i) => (
        <mesh
          key={i}
          position={[p.x, 0.42, 0]}
          castShadow
        >
          <boxGeometry args={[0.2, 0.2, 0.2]} />
          <meshStandardMaterial color={p.color} roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

function ShrinkWrapper({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Belt deck */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.95, 0.04, d * 0.55]} />
        <meshStandardMaterial color={DARK_STEEL} />
      </mesh>
      {/* Heat tunnel chamber */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.55, 0.5, d * 0.65]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.55} />
      </mesh>
      {/* Tunnel openings (dark interiors) */}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * (w * 0.275 + 0.005), 0.4, 0]}
          castShadow
        >
          <boxGeometry args={[0.01, 0.35, d * 0.42]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
      ))}
      {/* Top viewport (warm glow) */}
      <mesh position={[0, 0.71, 0]} castShadow>
        <boxGeometry args={[w * 0.3, 0.02, d * 0.3]} />
        <meshStandardMaterial
          color="#fb923c"
          emissive="#fb923c"
          emissiveIntensity={0.5}
        />
      </mesh>
      {/* Control panel */}
      <mesh position={[w * 0.42, 0.4, d * 0.3]} castShadow>
        <boxGeometry args={[0.1, 0.22, 0.05]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Box exiting tunnel */}
      <mesh position={[w * 0.4, 0.32, 0]} castShadow>
        <boxGeometry args={[0.18, 0.18, 0.18]} />
        <meshStandardMaterial color={CARDBOARD} />
      </mesh>
    </group>
  )
}

function LoadingDock({ width: w, depth: d, color, accent }: ModelProps) {
  return (
    <group>
      {/* Raised platform */}
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w * 0.95, 0.4, d * 0.85]} />
        <meshStandardMaterial color={color} />
      </mesh>
      {/* Safety bumper edge */}
      <mesh position={[0, 0.42, d * 0.4]} castShadow>
        <boxGeometry args={[w * 0.95, 0.04, 0.05]} />
        <meshStandardMaterial color={SAFETY_YELLOW} />
      </mesh>
      {/* Roll-up door frame (east wall) */}
      <mesh position={[w * 0.45, 0.7, 0]} castShadow>
        <boxGeometry args={[0.06, 1.0, d * 0.65]} />
        <meshStandardMaterial color={accent} />
      </mesh>
      {/* Door slats */}
      {[0.5, 0.62, 0.74, 0.86, 0.98, 1.1].map((y) => (
        <mesh
          key={y}
          position={[w * 0.45 - 0.04, y, 0]}
          castShadow
        >
          <boxGeometry args={[0.02, 0.1, d * 0.55]} />
          <meshStandardMaterial color={STEEL} metalness={0.6} />
        </mesh>
      ))}
      {/* Dock leveler */}
      <mesh position={[w * 0.32, 0.42, 0]} castShadow>
        <boxGeometry args={[w * 0.18, 0.04, d * 0.55]} />
        <meshStandardMaterial color={DARK_STEEL} metalness={0.5} />
      </mesh>
      {/* Pallet on the platform */}
      <mesh position={[-w * 0.2, 0.5, 0]} castShadow>
        <boxGeometry args={[0.3, 0.18, 0.3]} />
        <meshStandardMaterial color={CARDBOARD} roughness={0.85} />
      </mesh>
      {/* Pallet base */}
      <mesh position={[-w * 0.2, 0.42, 0]} castShadow>
        <boxGeometry args={[0.34, 0.06, 0.34]} />
        <meshStandardMaterial color="#78350f" />
      </mesh>
    </group>
  )
}

// ---------------------------------------------------------------------------
// Dispatcher + height table
// ---------------------------------------------------------------------------

const MODELS: Record<string, (props: ModelProps) => React.ReactElement> = {
  "A-01": CncMill,
  "A-02": Lathe,
  "B-03": PressBrake,
  "B-04": SpotWelder,
  "C-05": Conveyor,
  "C-06": RobotArm,
  "C-07": QcStation,
  "D-07": Compressor,
  "D-08": Generator,
  "E-09": PackagingLine,
  "E-10": ShrinkWrapper,
  "E-11": LoadingDock,
}

/** Approximate top-of-machine y position, used to place labels and status dots. */
export const MODEL_HEIGHT: Record<string, number> = {
  "A-01": 1.6,
  "A-02": 0.85,
  "B-03": 1.55,
  "B-04": 1.4,
  "C-05": 0.65,
  "C-06": 1.0,
  "C-07": 1.3,
  "D-07": 1.15,
  "D-08": 2.05,
  "E-09": 0.95,
  "E-10": 0.75,
  "E-11": 1.25,
}

export function MachineModel({
  modelId,
  ...props
}: { modelId: string } & ModelProps) {
  const Model = MODELS[modelId]
  if (!Model) {
    return (
      <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[props.width * 0.85, 1, props.depth * 0.85]} />
        <meshStandardMaterial color={props.color} />
      </mesh>
    )
  }
  return <Model {...props} />
}
