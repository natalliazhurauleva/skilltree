type Status = 'completed' | 'progress' | 'available' | 'locked';

const NODE_WIDTH = 136;
const NODE_HEIGHT = 44;

const nodes = {
  html: { label: 'HTML', x: 250, y: 500, status: 'completed' },
  css: { label: 'CSS', x: 120, y: 400, status: 'completed' },
  javascript: { label: 'JavaScript', x: 380, y: 400, status: 'completed' },
  layout: { label: 'Layout', x: 120, y: 290, status: 'completed' },
  typescript: { label: 'TypeScript', x: 300, y: 290, status: 'progress' },
  async: { label: 'Async', x: 480, y: 290, status: 'available' },
  react: { label: 'React', x: 210, y: 180, status: 'locked' },
  state: { label: 'State', x: 390, y: 180, status: 'locked' },
  testing: { label: 'Testing', x: 300, y: 70, status: 'locked' },
} satisfies Record<string, { label: string; x: number; y: number; status: Status }>;

const links: [keyof typeof nodes, keyof typeof nodes][] = [
  ['html', 'css'],
  ['html', 'javascript'],
  ['css', 'layout'],
  ['javascript', 'typescript'],
  ['javascript', 'async'],
  ['layout', 'react'],
  ['typescript', 'react'],
  ['async', 'state'],
  ['react', 'state'],
  ['state', 'testing'],
];

const statusStyles: Record<Status, { frame: string; dot: string }> = {
  completed: { frame: 'stroke-completed', dot: 'fill-completed' },
  progress: { frame: 'stroke-progress', dot: 'fill-progress' },
  available: { frame: 'stroke-available', dot: 'fill-available' },
  locked: { frame: 'stroke-line', dot: 'fill-line' },
};

/** A picture of the product for the sign-in pages. It carries no information of its own. */
export function TreePreview() {
  return (
    <div
      aria-hidden
      className="flex h-full items-center justify-center rounded-2xl border border-line bg-surface bg-[radial-gradient(var(--color-line)_1px,transparent_1px)] bg-size-[20px_20px]"
    >
      <svg viewBox="30 30 540 510" className="w-full max-w-2xl p-8">
        {links.map(([from, to]) => {
          const start = nodes[from];
          const end = nodes[to];
          const isSideways = start.y === end.y;
          const path = isSideways
            ? `M${String(start.x)} ${String(start.y)}H${String(end.x)}`
            : `M${String(start.x)} ${String(start.y)}C${String(start.x)} ${String(start.y - 60)} ${String(end.x)} ${String(end.y + 60)} ${String(end.x)} ${String(end.y)}`;
          return (
            <path
              key={`${from}-${to}`}
              d={path}
              fill="none"
              strokeWidth="2"
              className={start.status === 'completed' ? 'stroke-completed' : 'stroke-line'}
            />
          );
        })}
        {Object.entries(nodes).map(([key, { label, x, y, status }]) => (
          <g key={key}>
            <rect
              x={x - NODE_WIDTH / 2}
              y={y - NODE_HEIGHT / 2}
              width={NODE_WIDTH}
              height={NODE_HEIGHT}
              rx="12"
              strokeWidth="2"
              className={`fill-canvas ${statusStyles[status].frame}`}
            />
            <circle cx={x - 48} cy={y} r="5" className={statusStyles[status].dot} />
            <text
              x={x - 34}
              y={y + 5}
              className={`text-[14px] font-medium ${status === 'locked' ? 'fill-locked' : 'fill-ink'}`}
            >
              {label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
