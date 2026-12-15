import type { PoseId } from "@/lib/types";
import { cn } from "@/lib/utils";

type Pt = [number, number];
interface Pose {
  head: Pt;
  neck: Pt;
  hip: Pt;
  /** [elbow, hand] */
  la: [Pt, Pt];
  ra: [Pt, Pt];
  /** [knee, foot] */
  ll: [Pt, Pt];
  rl: [Pt, Pt];
}

const STAND: Pose = {
  head: [50, 17],
  neck: [50, 27],
  hip: [50, 54],
  la: [[44, 40], [42, 53]],
  ra: [[56, 40], [58, 53]],
  ll: [[47, 72], [46, 90]],
  rl: [[53, 72], [54, 90]],
};

function shift(p: Pose, dx: number, dy: number): Pose {
  const m = ([x, y]: Pt): Pt => [x + dx, y + dy];
  return {
    head: m(p.head),
    neck: m(p.neck),
    hip: m(p.hip),
    la: [m(p.la[0]), m(p.la[1])],
    ra: [m(p.ra[0]), m(p.ra[1])],
    ll: [m(p.ll[0]), m(p.ll[1])],
    rl: [m(p.rl[0]), m(p.rl[1])],
  };
}

const POSES: Record<PoseId, { a: Pose; b: Pose; prop?: "bike" | "water" | "mat" }> = {
  stand: {
    a: STAND,
    b: { ...shift(STAND, 0, -4), ll: [[47, 68], [46, 87]], rl: [[53, 68], [54, 87]] },
  },
  jack: {
    a: STAND,
    b: {
      ...STAND,
      la: [[40, 18], [35, 7]],
      ra: [[60, 18], [65, 7]],
      ll: [[42, 72], [35, 90]],
      rl: [[58, 72], [65, 90]],
    },
  },
  squat: {
    a: { ...STAND, la: [[56, 38], [68, 38]], ra: [[57, 39], [69, 39]] },
    b: {
      head: [52, 35],
      neck: [50, 44],
      hip: [36, 64],
      la: [[60, 48], [72, 46]],
      ra: [[61, 49], [73, 47]],
      ll: [[56, 68], [52, 90]],
      rl: [[57, 69], [53, 90]],
    },
  },
  pushup: {
    a: {
      head: [81, 59],
      neck: [72, 63],
      hip: [43, 75],
      la: [[72, 76], [72, 90]],
      ra: [[73, 76], [73, 90]],
      ll: [[28, 81], [13, 88]],
      rl: [[28, 81], [13, 88]],
    },
    b: {
      head: [81, 76],
      neck: [72, 79],
      hip: [43, 84],
      la: [[62, 82], [72, 90]],
      ra: [[63, 82], [73, 90]],
      ll: [[28, 86], [13, 89]],
      rl: [[28, 86], [13, 89]],
    },
    prop: "mat",
  },
  plank: {
    a: {
      head: [79, 71],
      neck: [70, 75],
      hip: [42, 78],
      la: [[70, 89], [81, 89]],
      ra: [[71, 89], [82, 89]],
      ll: [[28, 83], [13, 89]],
      rl: [[28, 83], [13, 89]],
    },
    b: {
      head: [79, 70],
      neck: [70, 74],
      hip: [44, 74],
      la: [[70, 89], [81, 89]],
      ra: [[71, 89], [82, 89]],
      ll: [[52, 80], [40, 86]],
      rl: [[28, 83], [13, 89]],
    },
    prop: "mat",
  },
  lunge: {
    a: { ...STAND, la: [[44, 42], [46, 54]], ra: [[56, 42], [54, 54]] },
    b: {
      head: [50, 30],
      neck: [50, 39],
      hip: [50, 64],
      la: [[44, 52], [46, 64]],
      ra: [[56, 52], [54, 64]],
      ll: [[66, 70], [66, 90]],
      rl: [[38, 86], [24, 89]],
    },
  },
  highknee: {
    a: { ...STAND, la: [[42, 34], [44, 24]], ra: [[57, 42], [59, 54]], ll: [[42, 56], [46, 72]] },
    b: { ...STAND, ra: [[58, 34], [56, 24]], la: [[43, 42], [41, 54]], rl: [[58, 56], [54, 72]] },
  },
  punch: {
    a: {
      ...STAND,
      la: [[42, 40], [45, 29]],
      ra: [[58, 40], [55, 29]],
      ll: [[44, 72], [40, 90]],
      rl: [[57, 72], [60, 90]],
    },
    b: {
      ...STAND,
      neck: [51, 27],
      la: [[42, 40], [45, 29]],
      ra: [[68, 28], [84, 27]],
      ll: [[44, 72], [40, 90]],
      rl: [[57, 72], [60, 90]],
    },
  },
  stretch: {
    a: {
      head: [44, 17],
      neck: [44, 26],
      hip: [44, 52],
      la: [[44, 14], [45, 3]],
      ra: [[45, 14], [46, 3]],
      ll: [[44, 71], [44, 90]],
      rl: [[45, 71], [45, 90]],
    },
    b: {
      head: [60, 78],
      neck: [57, 70],
      hip: [44, 50],
      la: [[59, 80], [56, 89]],
      ra: [[60, 80], [57, 89]],
      ll: [[44, 70], [44, 90]],
      rl: [[45, 70], [45, 90]],
    },
  },
  bridge: {
    a: {
      head: [83, 84],
      neck: [74, 87],
      hip: [46, 87],
      la: [[64, 89], [54, 89]],
      ra: [[65, 89], [55, 89]],
      ll: [[36, 72], [28, 89]],
      rl: [[36, 72], [28, 89]],
    },
    b: {
      head: [83, 84],
      neck: [74, 86],
      hip: [48, 70],
      la: [[64, 89], [54, 89]],
      ra: [[65, 89], [55, 89]],
      ll: [[34, 66], [28, 89]],
      rl: [[34, 66], [28, 89]],
    },
    prop: "mat",
  },
  crunch: {
    a: {
      head: [81, 83],
      neck: [72, 87],
      hip: [44, 88],
      la: [[78, 79], [82, 83]],
      ra: [[79, 79], [83, 83]],
      ll: [[33, 73], [22, 89]],
      rl: [[33, 73], [22, 89]],
    },
    b: {
      head: [70, 69],
      neck: [64, 76],
      hip: [44, 88],
      la: [[71, 66], [73, 71]],
      ra: [[72, 66], [74, 71]],
      ll: [[33, 73], [22, 89]],
      rl: [[33, 73], [22, 89]],
    },
    prop: "mat",
  },
  run: {
    a: {
      head: [53, 16],
      neck: [51, 25],
      hip: [47, 50],
      la: [[57, 36], [64, 30]],
      ra: [[42, 37], [38, 46]],
      ll: [[60, 62], [56, 77]],
      rl: [[42, 69], [29, 72]],
    },
    b: {
      head: [53, 14],
      neck: [51, 23],
      hip: [47, 48],
      la: [[42, 35], [38, 44]],
      ra: [[57, 34], [64, 28]],
      ll: [[42, 67], [29, 70]],
      rl: [[60, 60], [56, 75]],
    },
  },
  cycle: {
    a: {
      head: [64, 24],
      neck: [58, 32],
      hip: [42, 52],
      la: [[66, 42], [72, 48]],
      ra: [[67, 42], [73, 48]],
      ll: [[58, 54], [55, 72]],
      rl: [[52, 66], [46, 80]],
    },
    b: {
      head: [64, 24],
      neck: [58, 32],
      hip: [42, 52],
      la: [[66, 42], [72, 48]],
      ra: [[67, 42], [73, 48]],
      ll: [[52, 66], [46, 80]],
      rl: [[58, 54], [55, 72]],
    },
    prop: "bike",
  },
  swim: {
    a: {
      head: [80, 57],
      neck: [72, 60],
      hip: [44, 62],
      la: [[83, 55], [94, 54]],
      ra: [[62, 65], [50, 67]],
      ll: [[30, 61], [15, 58]],
      rl: [[30, 63], [15, 66]],
    },
    b: {
      head: [80, 57],
      neck: [72, 60],
      hip: [44, 62],
      la: [[62, 65], [50, 67]],
      ra: [[83, 55], [94, 54]],
      ll: [[30, 63], [15, 66]],
      rl: [[30, 61], [15, 58]],
    },
    prop: "water",
  },
  yoga: {
    a: {
      head: [74, 70],
      neck: [68, 62],
      hip: [48, 38],
      la: [[74, 76], [80, 89]],
      ra: [[75, 76], [81, 89]],
      ll: [[40, 63], [32, 89]],
      rl: [[41, 63], [33, 89]],
    },
    b: {
      head: [76, 66],
      neck: [70, 60],
      hip: [48, 42],
      la: [[75, 74], [80, 89]],
      ra: [[76, 74], [81, 89]],
      ll: [[40, 65], [32, 89]],
      rl: [[41, 65], [33, 89]],
    },
    prop: "mat",
  },
  jump: {
    a: {
      head: [50, 35],
      neck: [50, 44],
      hip: [50, 62],
      la: [[43, 52], [38, 60]],
      ra: [[57, 52], [62, 60]],
      ll: [[42, 74], [46, 90]],
      rl: [[58, 74], [54, 90]],
    },
    b: {
      head: [50, 7],
      neck: [50, 16],
      hip: [50, 42],
      la: [[43, 6], [40, -3]],
      ra: [[57, 6], [60, -3]],
      ll: [[47, 60], [46, 77]],
      rl: [[53, 60], [54, 77]],
    },
  },
  row: {
    a: {
      head: [70, 56],
      neck: [62, 56],
      hip: [40, 50],
      la: [[62, 69], [62, 80]],
      ra: [[63, 69], [63, 80]],
      ll: [[44, 70], [40, 90]],
      rl: [[45, 70], [41, 90]],
    },
    b: {
      head: [70, 56],
      neck: [62, 56],
      hip: [40, 50],
      la: [[50, 56], [56, 66]],
      ra: [[51, 56], [57, 66]],
      ll: [[44, 70], [40, 90]],
      rl: [[45, 70], [41, 90]],
    },
  },
  press: {
    a: { ...STAND, la: [[38, 38], [41, 27]], ra: [[62, 38], [59, 27]] },
    b: { ...STAND, la: [[41, 15], [43, 4]], ra: [[59, 15], [57, 4]] },
  },
  shuffle: {
    a: {
      head: [44, 27],
      neck: [44, 36],
      hip: [44, 60],
      la: [[36, 46], [30, 54]],
      ra: [[52, 46], [58, 54]],
      ll: [[34, 74], [32, 90]],
      rl: [[54, 74], [56, 90]],
    },
    b: {
      head: [56, 27],
      neck: [56, 36],
      hip: [56, 60],
      la: [[48, 46], [42, 54]],
      ra: [[64, 46], [70, 54]],
      ll: [[46, 74], [44, 90]],
      rl: [[66, 74], [68, 90]],
    },
  },
  dance: {
    a: {
      ...STAND,
      hip: [47, 54],
      la: [[40, 20], [36, 9]],
      ra: [[58, 42], [64, 50]],
      ll: [[44, 72], [42, 90]],
      rl: [[54, 72], [58, 90]],
    },
    b: {
      ...STAND,
      hip: [53, 54],
      ra: [[60, 20], [64, 9]],
      la: [[42, 42], [36, 50]],
      ll: [[46, 72], [42, 90]],
      rl: [[56, 72], [58, 90]],
    },
  },
};

function Figure({ p }: { p: Pose }) {
  const line = (a: Pt, b: Pt, key: string) => <line key={key} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  return (
    <g strokeWidth={5} strokeLinecap="round" stroke="currentColor" fill="none">
      {line(p.neck, p.hip, "torso")}
      {line(p.neck, p.la[0], "lua")}
      {line(p.la[0], p.la[1], "lfa")}
      {line(p.neck, p.ra[0], "rua")}
      {line(p.ra[0], p.ra[1], "rfa")}
      {line(p.hip, p.ll[0], "lth")}
      {line(p.ll[0], p.ll[1], "lsh")}
      {line(p.hip, p.rl[0], "rth")}
      {line(p.rl[0], p.rl[1], "rsh")}
      <circle cx={p.head[0]} cy={p.head[1]} r={6} fill="currentColor" stroke="none" />
    </g>
  );
}

export function ExerciseFigure({
  pose,
  paused = false,
  speed = 1.6,
  className,
  label,
}: {
  pose: PoseId;
  paused?: boolean;
  /** seconds per half-cycle */
  speed?: number;
  className?: string;
  label: string;
}) {
  const def = POSES[pose];
  return (
    <svg
      viewBox="0 -6 100 104"
      role="img"
      aria-label={`Illustration: ${label}`}
      className={cn("text-foreground", paused && "pose-paused", className)}
      style={{ ["--pose-speed" as string]: `${speed}s` }}
    >
      {def.prop === "bike" && (
        <g stroke="currentColor" strokeOpacity={0.3} strokeWidth={2.5} fill="none">
          <circle cx={28} cy={78} r={12} />
          <circle cx={78} cy={78} r={12} />
          <path d="M28 78 L46 78 L42 54 M46 78 L72 50 L78 78 M38 54 H48 M72 50 L72 46" />
        </g>
      )}
      {def.prop === "water" && (
        <path
          d="M2 72 Q12 66 22 72 T42 72 T62 72 T82 72 T102 72"
          stroke="var(--lime)"
          strokeOpacity={0.6}
          strokeWidth={2.5}
          fill="none"
        />
      )}
      {def.prop === "mat" && <rect x={6} y={90} width={88} height={3} rx={1.5} fill="var(--lime)" opacity={0.7} />}
      {def.prop !== "mat" && def.prop !== "water" && (
        <line x1={10} y1={92} x2={90} y2={92} stroke="currentColor" strokeOpacity={0.2} strokeWidth={2} />
      )}
      <g className="pose-frame-a">
        <Figure p={def.a} />
      </g>
      <g className="pose-frame-b">
        <Figure p={def.b} />
      </g>
    </svg>
  );
}
