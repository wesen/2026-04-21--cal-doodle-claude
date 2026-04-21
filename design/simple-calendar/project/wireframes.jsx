// Wireframe building blocks — sketchy + low-fi mix
// All variants share these primitives so they feel like one family.

const WF = {
  ink: '#1a1a1a',
  ink2: '#4a4a4a',
  ink3: '#8a8a8a',
  paper: '#fdfcf8',
  grid: '#e8e4dc',
  accent: '#ff5a3c', // marker red/orange
  accent2: '#2b6cff', // highlighter blue
  yellow: '#ffe066',
  sans: '"Kalam", "Segoe Print", "Comic Sans MS", cursive',
  mono: '"JetBrains Mono", ui-monospace, monospace',
  clean: '-apple-system, BlinkMacSystemFont, "Inter", sans-serif',
};

// Sketchy box — hand-drawn-ish border
function SBox({ children, style = {}, thick, fill, dashed, rotate = 0 }) {
  return (
    <div style={{
      border: `${thick ? 2.5 : 1.5}px ${dashed ? 'dashed' : 'solid'} ${WF.ink}`,
      borderRadius: 6,
      background: fill || 'transparent',
      padding: 8,
      transform: rotate ? `rotate(${rotate}deg)` : undefined,
      position: 'relative',
      ...style,
    }}>{children}</div>
  );
}

// Squiggly line (for text placeholders)
function Squiggle({ w = 100, h = 6, color = WF.ink2 }) {
  return (
    <svg width={w} height={h} style={{ display: 'block' }}>
      <path d={`M2 ${h/2} Q ${w*0.25} ${h/2 - 2}, ${w*0.5} ${h/2} T ${w-2} ${h/2}`}
        stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// Stack of squiggly text lines
function TextLines({ lines = 3, widths, color, gap = 6 }) {
  const ws = widths || Array.from({ length: lines }, (_, i) =>
    60 + Math.sin(i * 1.7) * 20 + (i === lines - 1 ? -20 : 0));
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {ws.map((w, i) => <Squiggle key={i} w={`${w}%` === '%' ? w : w + '%' } color={color} />)}
    </div>
  );
}
// fix TextLines to accept numeric widths as pixels
function TL({ lines = 3, widths, color, gap = 6, w = 140 }) {
  const arr = widths || Array.from({ length: lines }, (_, i) => {
    const base = 0.5 + ((i * 37) % 40) / 100;
    return Math.round(w * (i === lines - 1 ? base * 0.6 : base));
  });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap }}>
      {arr.map((px, i) => <Squiggle key={i} w={px} color={color} />)}
    </div>
  );
}

// Hand-drawn checkbox / radio
function Pill({ label, active, dashed }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      border: `${active ? 2 : 1.5}px ${dashed ? 'dashed' : 'solid'} ${active ? WF.accent : WF.ink}`,
      borderRadius: 999,
      padding: '4px 12px',
      fontFamily: WF.sans,
      fontSize: 13,
      color: active ? WF.accent : WF.ink,
      background: active ? 'rgba(255,90,60,0.08)' : 'transparent',
    }}>
      <span style={{
        width: 10, height: 10, borderRadius: '50%',
        border: `1.5px solid ${active ? WF.accent : WF.ink}`,
        background: active ? WF.accent : 'transparent',
        display: 'inline-block',
      }}/>
      {label}
    </div>
  );
}

// Label with handwritten vibe
function Hand({ children, size = 14, color = WF.ink, style = {} }) {
  return <div style={{ fontFamily: WF.sans, fontSize: size, color, lineHeight: 1.3, ...style }}>{children}</div>;
}
function Mono({ children, size = 11, color = WF.ink3, style = {} }) {
  return <div style={{ fontFamily: WF.mono, fontSize: size, color, letterSpacing: 0.3, ...style }}>{children}</div>;
}

// Arrow (for annotations)
function Arrow({ from, to, curve = 20, color = WF.accent, label, labelOffset = [0,-8] }) {
  const [x1,y1] = from, [x2,y2] = to;
  const mx = (x1+x2)/2 + curve, my = (y1+y2)/2 - curve;
  const w = Math.max(x1,x2) + 20, h = Math.max(y1,y2) + 20;
  return (
    <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', overflow: 'visible' }}>
      <defs>
        <marker id={`arr-${color.replace('#','')}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={color} />
        </marker>
      </defs>
      <path d={`M${x1} ${y1} Q ${mx} ${my}, ${x2} ${y2}`} stroke={color} strokeWidth="1.5" fill="none"
        strokeDasharray="4 3" markerEnd={`url(#arr-${color.replace('#','')})`} />
      {label && (
        <text x={mx} y={my + labelOffset[1]} fontFamily={WF.sans} fontSize="12" fill={color}>{label}</text>
      )}
    </svg>
  );
}

// Week-view calendar skeleton
function CalGrid({ width = 640, height = 420, highlights = [], dim = false, density = 'comfortable' }) {
  const days = ['Sun 19','Mon 20','Tue 21','Wed 22','Thu 23','Fri 24','Sat 25'];
  const hours = ['9 AM','10','11','12 PM','1','2','3','4','5','6','7','8'];
  const headerH = 28;
  const timeW = 38;
  const colW = (width - timeW) / 7;
  const rowH = (height - headerH) / hours.length;
  return (
    <div style={{ position: 'relative', width, height, background: WF.paper, border: `1.5px solid ${WF.ink}`, borderRadius: 6, overflow: 'hidden' }}>
      {/* header */}
      <div style={{ display: 'flex', height: headerH, borderBottom: `1.5px solid ${WF.ink}` }}>
        <div style={{ width: timeW, borderRight: `1px solid ${WF.grid}` }} />
        {days.map((d, i) => (
          <div key={i} style={{
            flex: 1, borderRight: i < 6 ? `1px solid ${WF.grid}` : 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: WF.sans, fontSize: 11, color: i === 1 ? WF.accent : WF.ink2,
            fontWeight: i === 1 ? 600 : 400,
          }}>{d}</div>
        ))}
      </div>
      {/* rows */}
      {hours.map((h, r) => (
        <div key={r} style={{ display: 'flex', height: rowH, borderBottom: `1px solid ${WF.grid}` }}>
          <div style={{ width: timeW, borderRight: `1px solid ${WF.grid}`, fontFamily: WF.mono, fontSize: 9, color: WF.ink3, padding: '2px 4px', textAlign: 'right' }}>{h}</div>
          {days.map((_, c) => (
            <div key={c} style={{ flex: 1, borderRight: c < 6 ? `1px solid ${WF.grid}` : 'none', background: dim ? '#f6f3ec' : 'transparent' }} />
          ))}
        </div>
      ))}
      {/* highlights: { day: 0-6, startHour, endHour, label, color } */}
      {highlights.map((hl, i) => {
        const left = timeW + hl.day * colW + 2;
        const top = headerH + (hl.startHour - 9) * rowH + 1;
        const h = (hl.endHour - hl.startHour) * rowH - 2;
        return (
          <div key={i} style={{
            position: 'absolute', left, top, width: colW - 4, height: h,
            background: hl.color || 'rgba(255,90,60,0.18)',
            border: `1.5px ${hl.dashed ? 'dashed' : 'solid'} ${hl.borderColor || WF.accent}`,
            borderRadius: 4,
            fontFamily: WF.sans, fontSize: 10,
            color: hl.borderColor || WF.accent,
            padding: 4,
            boxSizing: 'border-box',
          }}>{hl.label}</div>
        );
      })}
    </div>
  );
}

// Chat bubble
function Bubble({ children, from = 'user', style = {} }) {
  const isUser = from === 'user';
  return (
    <div style={{
      alignSelf: isUser ? 'flex-end' : 'flex-start',
      maxWidth: '85%',
      background: isUser ? '#fff' : WF.yellow,
      border: `1.5px solid ${WF.ink}`,
      borderRadius: isUser ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
      padding: '8px 12px',
      fontFamily: WF.sans,
      fontSize: 12,
      color: WF.ink,
      lineHeight: 1.4,
      ...style,
    }}>{children}</div>
  );
}

// Proposal chip
function Chip({ children, active }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 8px',
      border: `1.5px solid ${active ? WF.accent : WF.ink}`,
      background: active ? 'rgba(255,90,60,0.12)' : '#fff',
      color: active ? WF.accent : WF.ink,
      fontFamily: WF.sans, fontSize: 11,
      borderRadius: 999,
    }}>{children}</span>
  );
}

// Input bar (chat)
function ChatInput({ placeholder = 'Ask for times...', w }) {
  return (
    <div style={{
      display: 'flex', gap: 6, alignItems: 'center',
      border: `1.5px solid ${WF.ink}`, borderRadius: 999,
      padding: '6px 10px', background: '#fff', width: w,
    }}>
      <span style={{ fontFamily: WF.mono, fontSize: 11, color: WF.ink3 }}>›</span>
      <span style={{ fontFamily: WF.sans, fontSize: 12, color: WF.ink3, flex: 1 }}>{placeholder}</span>
      <span style={{
        width: 20, height: 20, borderRadius: '50%', background: WF.ink,
        color: '#fff', display: 'grid', placeItems: 'center', fontSize: 10,
      }}>↑</span>
    </div>
  );
}

// Avatar placeholder
function Avatar({ size = 36 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      border: `1.5px solid ${WF.ink}`, background: '#fff',
      display: 'grid', placeItems: 'center',
      fontFamily: WF.mono, fontSize: 10, color: WF.ink3,
    }}>me</div>
  );
}

Object.assign(window, {
  WF, SBox, Squiggle, TL, Pill, Hand, Mono, Arrow, CalGrid, Bubble, Chip, ChatInput, Avatar,
});
