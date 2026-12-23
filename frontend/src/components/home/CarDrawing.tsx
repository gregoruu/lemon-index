import type { CarBody } from "@/lib/home/inspectionLine";

type Drawing = {
  shell: string;
  windows: string;
  doors: string;
  wheels: number[];
  wheelRadius: number;
  axle: number;
  roofRails?: string;
  cladding?: string;
};

const drawings: Record<CarBody, Drawing> = {
  sedan: {
    shell:
      "M7 46C7 38 9 33 15 31.5L46 28C58 17 71 11 90 11C110 11 124 17 140 28L168 32C184 34 192 39 193 47V52C193 55 191 57 188 57H11C8 57 7 55 7 52Z",
    windows: "M53 28C62 20 73 15.5 88 15.5V28ZM93 15.5C108 15.5 120 20 131 28H93Z",
    doors: "M53 30V55M91 30V55M133 30L128 55",
    wheels: [43, 157],
    wheelRadius: 14,
    axle: 56,
  },
  hatchback: {
    shell:
      "M22 46C21 34 24 23 33 13C37 9.5 45 8 56 8H92C110 8 122 15 136 27L166 32C181 34.5 187 39 188 47V52C188 55 186 57 183 57H27C23 57 22 55 22 51Z",
    windows: "M32 27C34 20 39 13 48 12.5H54V27ZM59 12.5H88V27H59ZM93 12.5C107 13 117 18 127 27H93Z",
    doors: "M57 29V55M91 29V55M129 29L124 55",
    wheels: [53, 153],
    wheelRadius: 14,
    axle: 56,
  },
  estate: {
    shell:
      "M7 46C7 36 9 27 16 16C19 12 25 10 34 10H98C114 10 126 16 140 27L169 32C184 34 192 39 193 47V52C193 55 191 57 188 57H12C8 57 7 55 7 51Z",
    windows: "M16 27C19 20 23 14.5 31 14.5H51V27ZM56 14.5H90V27H56ZM95 14.5C111 14.5 121 19 131 27H95Z",
    doors: "M54 29V55M93 29V55M133 29L128 55",
    wheels: [42, 157],
    wheelRadius: 14,
    axle: 56,
    roofRails: "M30 7.5H100",
  },
  suv: {
    shell:
      "M14 42C13 22 15 6 22 -7C25 -12 32 -14 42 -14H96C114 -14 124 -4 137 13L167 18C182 20.5 189 26 190 36V47C190 50 188 52 185 52H19C16 52 14 50 14 47Z",
    windows: "M24 12C25 3 28 -8 36 -9H51V12ZM56 -9H91V12H56ZM96 -9C110 -8.5 118 0 128 12H96Z",
    doors: "M54 14V48M94 14V48M130 14L127 48",
    wheels: [47, 155],
    wheelRadius: 17,
    axle: 53,
    roofRails: "M34 -17H100",
    cladding: "M14 41H190V47C190 50 188 52 185 52H19C16 52 14 50 14 47Z",
  },
};

export function CarDrawing({ body }: { body: CarBody }) {
  const { shell, windows, doors, wheels, wheelRadius, axle, roofRails, cladding } = drawings[body];
  return (
    <svg viewBox="0 -20 200 92" className="w-full overflow-visible">
      <ellipse cx="103" cy="70" rx="90" ry="2.5" fillOpacity="0.13" />
      {roofRails && <path d={roofRails} stroke="#3a3a3a" strokeWidth="2.5" strokeLinecap="round" />}
      <path d={shell} fill="var(--car-color)" className="transition-[fill] duration-300" />
      {cladding && <path d={cladding} fill="#2b2b2b" fillOpacity="0.85" />}
      <path d={windows} fill="#dfe9ee" />
      <path d={doors} stroke="black" strokeOpacity="0.18" strokeWidth="1.3" fill="none" />
      {wheels.map((x) => (
        <Wheel key={x} x={x} y={axle} radius={wheelRadius} />
      ))}
    </svg>
  );
}

function Wheel({ x, y, radius }: { x: number; y: number; radius: number }) {
  const arch = radius + 3;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-arch} 0A${arch} ${arch} 0 0 1 ${arch} 0Z`} fill="#1b1b1b" fillOpacity="0.8" />
      <circle r={radius} fill="#202020" />
      <circle r={radius * 0.62} fill="#cfcfcf" />
      <circle r={radius * 0.2} fill="#7c7c7c" />
    </g>
  );
}
