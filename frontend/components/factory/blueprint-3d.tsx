"use client"

import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber"
import { Environment, Html, OrbitControls } from "@react-three/drei"
import * as THREE from "three"

import {
  FLOOR,
  MACHINES,
  ZONE_COLORS,
  type Machine,
  type ZoneId,
} from "@/lib/factory"
import { MachineModel, MODEL_HEIGHT } from "./machine-models"

type Blueprint3DProps = {
  selectedId: string | null
  onSelect: (id: string) => void
}

const SCALE = 0.02 // SVG units → world units (680 * 0.02 = 13.6 world wide)

const MAP_COLORS = {
  background: "#f7f2e8",
  backgroundSoft: "#e9f0e7",
  floor: "#eee8dc",
  grid: "#d4c9b8",
  wall: "#9a8f80",
  divider: "#b3a797",
  route: "#6f665b",
  labelText: "#534b42",
  labelShadow: "#f7f2e8",
  selected: "#d88a24",
}

const DEFAULT_CAMERA_POSITION: [number, number, number] = [0, 16, 0.01]
const DEFAULT_CAMERA_TARGET: [number, number, number] = [0, 0, 0]

const ZONE_AREAS: Array<{
  zone: ZoneId
  label: string
  rect: Machine["rect"]
}> = [
  {
    zone: "machiningA",
    label: "Machining bay A",
    rect: { x: 20, y: 20, w: 320, h: 145 },
  },
  {
    zone: "machiningB",
    label: "Machining bay B",
    rect: { x: 20, y: 165, w: 320, h: 175 },
  },
  {
    zone: "assembly",
    label: "Assembly line",
    rect: { x: 340, y: 20, w: 320, h: 320 },
  },
  {
    zone: "utilities",
    label: "Utilities",
    rect: { x: 20, y: 340, w: 320, h: 160 },
  },
  {
    zone: "packaging",
    label: "Packaging & dispatch",
    rect: { x: 340, y: 340, w: 320, h: 160 },
  },
]

const FLOW_POINTS = [
  { x: 320, y: 155 },
  { x: 370, y: 98 },
  { x: 505, y: 130 },
  { x: 575, y: 245 },
  { x: 505, y: 425 },
  { x: 435, y: 430 },
]

const FLOW_BRANCH = { x: 580, y: 430 }

function zoneLabel(zone: ZoneId) {
  return ZONE_AREAS.find((area) => area.zone === zone)?.label ?? zone
}

/** Convert an SVG-space rectangle to world-space center + size. */
function svgRectToWorld(rect: Machine["rect"]) {
  const cx = (rect.x + rect.w / 2 - FLOOR.width / 2) * SCALE
  const cz = (rect.y + rect.h / 2 - FLOOR.depth / 2) * SCALE
  return {
    cx,
    cz,
    sx: rect.w * SCALE,
    sz: rect.h * SCALE,
  }
}

export function Blueprint3D({ selectedId, onSelect }: Blueprint3DProps) {
  const floorW = FLOOR.width * SCALE
  const floorD = FLOOR.depth * SCALE

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#f7f2e8] bg-[radial-gradient(circle_at_18%_12%,rgba(255,255,255,0.92)_0,transparent_34%),radial-gradient(circle_at_82%_80%,rgba(217,229,210,0.78)_0,transparent_38%),linear-gradient(135deg,#f7f2e8,#ece5d8)]">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: DEFAULT_CAMERA_POSITION, fov: 32 }}
        gl={{ alpha: true, antialias: true }}
        className="!h-full !w-full"
      >
        <fog attach="fog" args={[MAP_COLORS.background, 26, 50]} />

        <ambientLight intensity={0.82} />
        <hemisphereLight args={["#ffffff", "#d8ceb9", 0.56]} />
        <directionalLight
          position={[6, 14, 5]}
          intensity={1}
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-bias={-0.0005}
        />
        <directionalLight position={[-6, 8, -4]} intensity={0.42} />

        <Suspense fallback={null}>
          <Environment preset="warehouse" />
        </Suspense>

        <Floor width={floorW} depth={floorD} />
        <ZoneSurfaces />
        <ProcessFlow />
        <Walls width={floorW} depth={floorD} />
        <ZoneDividers width={floorW} depth={floorD} />
        <ZoneFloorLabels />

        {MACHINES.map((m) => (
          <MachineMesh
            key={m.id}
            machine={m}
            selected={selectedId === m.id}
            onSelect={onSelect}
          />
        ))}

        <OrbitControls
          enableDamping
          dampingFactor={0.08}
          minDistance={6}
          maxDistance={28}
          maxPolarAngle={Math.PI / 2.04}
          target={DEFAULT_CAMERA_TARGET}
        />
      </Canvas>
    </div>
  )
}

function Floor({
  width,
  depth,
}: {
  width: number
  depth: number
}) {
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color={MAP_COLORS.floor} roughness={0.95} />
      </mesh>
      <gridHelper
        args={[
          Math.max(width, depth),
          26,
          MAP_COLORS.grid,
          MAP_COLORS.grid,
        ]}
        position={[0, 0.001, 0]}
      />
    </group>
  )
}

function ZoneSurfaces() {
  return (
    <group>
      {ZONE_AREAS.map((area) => {
        const { cx, cz, sx, sz } = svgRectToWorld(area.rect)
        const zone = ZONE_COLORS[area.zone]
        return (
          <group key={area.zone}>
            <mesh
              rotation={[-Math.PI / 2, 0, 0]}
              position={[cx, 0.006, cz]}
              receiveShadow
            >
              <planeGeometry args={[sx - 0.08, sz - 0.08]} />
              <meshStandardMaterial
                color={zone.fill}
                roughness={0.92}
                transparent
                opacity={0.2}
              />
            </mesh>
            <ZoneRail
              color={zone.stroke}
              position={[cx, 0.035, cz - sz / 2]}
              size={[sx, 0.025, 0.025]}
            />
            <ZoneRail
              color={zone.stroke}
              position={[cx, 0.035, cz + sz / 2]}
              size={[sx, 0.025, 0.025]}
            />
            <ZoneRail
              color={zone.stroke}
              position={[cx - sx / 2, 0.035, cz]}
              size={[0.025, 0.025, sz]}
            />
            <ZoneRail
              color={zone.stroke}
              position={[cx + sx / 2, 0.035, cz]}
              size={[0.025, 0.025, sz]}
            />
          </group>
        )
      })}
    </group>
  )
}

function ZoneRail({
  color,
  position,
  size,
}: {
  color: string
  position: [number, number, number]
  size: [number, number, number]
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} transparent opacity={0.36} />
    </mesh>
  )
}

function ProcessFlow() {
  const segments = [
    ...FLOW_POINTS.slice(0, -1).map((point, index) => ({
      from: point,
      to: FLOW_POINTS[index + 1],
    })),
    {
      from: FLOW_POINTS[FLOW_POINTS.length - 2],
      to: FLOW_BRANCH,
    },
  ]

  return (
    <group>
      {segments.map(({ from, to }) => {
        const startX = (from.x - FLOOR.width / 2) * SCALE
        const startZ = (from.y - FLOOR.depth / 2) * SCALE
        const endX = (to.x - FLOOR.width / 2) * SCALE
        const endZ = (to.y - FLOOR.depth / 2) * SCALE
        const dx = endX - startX
        const dz = endZ - startZ
        const length = Math.hypot(dx, dz)
        const angle = -Math.atan2(dz, dx)
        return (
          <mesh
            key={`${from.x}-${from.y}-${to.x}-${to.y}`}
            position={[startX + dx / 2, 0.05, startZ + dz / 2]}
            rotation={[0, angle, 0]}
          >
            <boxGeometry args={[length, 0.035, 0.035]} />
            <meshStandardMaterial
              color={MAP_COLORS.route}
              transparent
              opacity={0.28}
            />
          </mesh>
        )
      })}
      {[...FLOW_POINTS, FLOW_BRANCH].map((point, index) => (
        <mesh
          key={`${point.x}-${point.y}`}
          position={[
            (point.x - FLOOR.width / 2) * SCALE,
            0.06,
            (point.y - FLOOR.depth / 2) * SCALE,
          ]}
        >
          <cylinderGeometry args={[0.07, 0.07, 0.025, 20]} />
          <meshStandardMaterial
            color={index === FLOW_POINTS.length - 1 ? "#E24B4A" : "#EF9F27"}
            emissive={index === FLOW_POINTS.length - 1 ? "#E24B4A" : "#EF9F27"}
            emissiveIntensity={0.18}
          />
        </mesh>
      ))}
      <Html
        position={[
          (FLOW_POINTS[2].x - FLOOR.width / 2) * SCALE,
          0.16,
          (FLOW_POINTS[2].y - FLOOR.depth / 2) * SCALE,
        ]}
        center
        occlude={false}
        style={{ pointerEvents: "none" }}
      >
        <div className="rounded-full border border-[#d8cbb7] bg-[#fffaf0]/90 px-2 py-0.5 text-[9px] font-medium text-[#6f665b] shadow-sm backdrop-blur-sm">
          production route
        </div>
      </Html>
    </group>
  )
}

function Walls({
  width,
  depth,
}: {
  width: number
  depth: number
}) {
  const t = 0.08
  const h = 0.6
  const wallMat = (
    <meshStandardMaterial
      color={MAP_COLORS.wall}
      roughness={0.85}
      metalness={0.05}
      transparent
      opacity={0.72}
    />
  )
  return (
    <group>
      {/* North */}
      <mesh position={[0, h / 2, -depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[width, h, t]} />
        {wallMat}
      </mesh>
      {/* South (with door gap on right side via two segments) */}
      <mesh
        position={[-width / 4 - 0.4, h / 2, depth / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width / 2 - 0.8, h, t]} />
        {wallMat}
      </mesh>
      <mesh
        position={[width / 4 + 0.4, h / 2, depth / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[width / 2 - 0.8, h, t]} />
        {wallMat}
      </mesh>
      {/* West (door gap mid-left) */}
      <mesh
        position={[-width / 2, h / 2, -depth / 4 - 0.4]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, depth / 2 - 0.8]} />
        {wallMat}
      </mesh>
      <mesh
        position={[-width / 2, h / 2, depth / 4 + 0.4]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, depth / 2 - 0.8]} />
        {wallMat}
      </mesh>
      {/* East */}
      <mesh position={[width / 2, h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[t, h, depth]} />
        {wallMat}
      </mesh>
    </group>
  )
}

function ZoneDividers({
  width,
  depth,
}: {
  width: number
  depth: number
}) {
  const t = 0.04
  const h = 0.18
  const mat = (
    <meshStandardMaterial
      color={MAP_COLORS.divider}
      transparent
      opacity={0.48}
    />
  )
  // Divider geometry mirrors the SVG dividers at x=340 (0 in world) and y=340.
  const xDividerZ = (340 - FLOOR.depth / 2) * SCALE
  return (
    <group>
      {/* Vertical divider (top half only) */}
      <mesh
        position={[0, h / 2, (xDividerZ - depth / 2) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, depth / 2 + xDividerZ]} />
        {mat}
      </mesh>
      {/* Horizontal divider (full width at y=340) */}
      <mesh position={[0, h / 2, xDividerZ]} castShadow receiveShadow>
        <boxGeometry args={[width, h, t]} />
        {mat}
      </mesh>
      {/* Vertical divider (bottom half) */}
      <mesh
        position={[0, h / 2, (xDividerZ + depth / 2) / 2]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[t, h, depth / 2 - xDividerZ]} />
        {mat}
      </mesh>
    </group>
  )
}

function ZoneFloorLabels() {
  return (
    <group>
      {ZONE_AREAS.map(({ zone, label, rect }) => {
        const { cx, cz } = svgRectToWorld(rect)
        return (
          <Html
            key={zone}
            position={[cx, 0.04, cz]}
            center
            occlude={false}
            style={{
              pointerEvents: "none",
              fontSize: 11,
              letterSpacing: 0.2,
              color: MAP_COLORS.labelText,
              fontWeight: 600,
              whiteSpace: "nowrap",
              textShadow: `0 0 8px ${MAP_COLORS.labelShadow}`,
            }}
          >
            {label}
          </Html>
        )
      })}
    </group>
  )
}

type MachineMeshProps = {
  machine: Machine
  selected: boolean
  onSelect: (id: string) => void
}

function MachineMesh({ machine, selected, onSelect }: MachineMeshProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const { cx, cz, sx, sz } = useMemo(
    () => svgRectToWorld(machine.rect),
    [machine.rect],
  )
  const zone = ZONE_COLORS[machine.zone]
  const height = MODEL_HEIGHT[machine.id] ?? 1.2

  // Gentle floating animation when selected.
  useFrame((state) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const target = selected ? 0.05 + Math.sin(t * 2) * 0.03 : 0
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      target,
      0.12,
    )
  })

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    onSelect(machine.id)
  }

  const showUnderglow = selected || hovered

  useEffect(() => {
    return () => {
      document.body.style.cursor = "default"
    }
  }, [])

  return (
    <group position={[cx, 0, cz]}>
      {/* Selection / hover underglow on the floor */}
      {showUnderglow && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, 0.012, 0]}
          renderOrder={1}
        >
          <planeGeometry args={[sx + 0.3, sz + 0.3]} />
          <meshBasicMaterial
            color={selected ? "#EF9F27" : zone.stroke}
            transparent
            opacity={selected ? 0.32 : 0.18}
            depthWrite={false}
          />
        </mesh>
      )}

      <group
        ref={groupRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          document.body.style.cursor = "pointer"
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = "default"
        }}
      >
        <MachineModel
          modelId={machine.id}
          width={sx}
          depth={sz}
          color={zone.fill}
          accent={zone.stroke}
        />

        {/* Floating label */}
        <Html
          position={[0, height + 0.45, 0]}
          center
          distanceFactor={10}
          occlude={false}
          style={{ pointerEvents: "none" }}
        >
          <div
            className="min-w-[5.5rem] whitespace-nowrap rounded-lg border border-[#d8cbb7] bg-[#fffaf0]/95 px-2.5 py-1.5 text-left text-[10px] font-medium text-[#3d372f] shadow-[0_10px_24px_rgba(93,75,52,0.14)] backdrop-blur-sm"
            style={
              selected ? { borderColor: MAP_COLORS.selected } : undefined
            }
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[8px] tracking-[0.12em] opacity-80"
                style={{ color: zone.idFill }}
              >
                {machine.id}
              </span>
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: zone.stroke }}
              />
            </div>
            <div className="mt-0.5">{machine.name}</div>
            {(selected || hovered) && (
              <div className="mt-0.5 text-[8px] text-[#766b5f]">
                {zoneLabel(machine.zone)}
              </div>
            )}
          </div>
        </Html>
      </group>
    </group>
  )
}
