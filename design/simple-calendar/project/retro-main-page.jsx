// Retro Mac OS 1-inspired hi-fi designs for the main booking page.
// Three directions — all share monochrome bitmap chrome + dither patterns,
// differentiated by layout metaphor and how subtle color appears in the text.
//
// COLOR RULES
//   Base: #1a1a1a ink on #ededed paper (classic 1-bit feel)
//   Accents only in TEXT TOKENS + a few hair-thin underlines / carets:
//     tint1 = oklch(0.55 0.13 27)   — coral (user voice, selection)
//     tint2 = oklch(0.55 0.13 240)  — slate blue (bot parsed tokens)
//     tint3 = oklch(0.55 0.13 150)  — moss (success, confirm)
//   Chrome (window frames, menus, scrollbars, buttons) stays 1-bit.

const RM = {
  ink: '#141414',
  ink2: '#3a3a3a',
  ink3: '#6a6a6a',
  ink4: '#9a9a9a',
  paper: '#ededed',
  paperAlt: '#e3e0d7',
  white: '#f7f6f0',
  tint1: 'oklch(0.55 0.13 27)',   // coral
  tint2: 'oklch(0.55 0.13 240)',  // slate blue
  tint3: 'oklch(0.55 0.13 150)',  // moss
  tint4: 'oklch(0.58 0.11 70)',   // ochre
  // Fonts: pixel display + modern mono body. Fallback stacks degrade gracefully.
  pixel: '"Chicago", "ChicagoFLF", "VT323", "Press Start 2P", ui-monospace, monospace',
  // Pixel-font line-height adjuster — VT323 runs tall; keep rows airy
  pixelLh: 1.1,
  mono:  '"JetBrains Mono", ui-monospace, "SF Mono", Menlo, monospace',
  // Body SANS for readable long-form text in hi-fi screens
  sans:  '"Helvetica Neue", "Helvetica", "Arial", system-ui, sans-serif',
};

// ─────────────────────────────────────────────────────────────
// 1-bit dither pattern — used for desktop backgrounds, title-bar stripes,
// and "dimmed" cells. Rendered via CSS background-image (tiled SVG).
// ─────────────────────────────────────────────────────────────
function ditherBg(density = 'med', color = RM.ink) {
  // pixel coords in 4x4 tile
  const d = {
    light: [[0,0]],
    med:   [[0,0],[2,2]],
    heavy: [[0,0],[2,2],[1,1],[3,3]],
    solid: [[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[3,2],[0,3],[1,3],[2,3],[3,3]],
    stripes: [[0,0],[1,0],[2,0],[3,0]], // menu-bar stripe
  }[density] || [];
  const rects = d.map(([x,y]) => `%3Crect x='${x}' y='${y}' width='1' height='1' fill='${encodeURIComponent(color)}'/%3E`).join('');
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='4' viewBox='0 0 4 4' shape-rendering='crispEdges'%3E${rects}%3C/svg%3E")`;
}

// Title-bar stripes (horizontal 1-px lines) — the canonical System 1 look
const titleStripes = `repeating-linear-gradient(0deg, ${RM.ink} 0 1px, transparent 1px 2px)`;

// ─────────────────────────────────────────────────────────────
// ClassicWindow — the System 1 window chrome: close box, striped title,
// optional zoom box, 1-px black frame.
// ─────────────────────────────────────────────────────────────
function ClassicWindow({ title, children, width = '100%', height = '100%', active = true, zoom = true, style = {}, chromeStyle = {}, bodyStyle = {}, onClose }) {
  return (
    <div style={{
      width, height, background: RM.white,
      border: `1px solid ${RM.ink}`,
      boxShadow: `2px 2px 0 ${RM.ink}`,
      display: 'flex', flexDirection: 'column',
      fontFamily: RM.pixel,
      ...style,
    }}>
      {/* Title bar */}
      <div style={{
        height: 22, display: 'flex', alignItems: 'center',
        borderBottom: `1px solid ${RM.ink}`,
        position: 'relative',
        background: active ? RM.white : RM.paper,
        flexShrink: 0,
        ...chromeStyle,
      }}>
        {/* Stripes behind title */}
        {active && (
          <div style={{
            position: 'absolute', inset: 0,
            background: titleStripes,
            opacity: 0.9,
          }}/>
        )}
        {/* Close box */}
        <div onClick={onClose} style={{
          width: 13, height: 13, margin: '0 6px',
          background: RM.white,
          border: `1px solid ${RM.ink}`,
          zIndex: 2, cursor: 'pointer', flexShrink: 0,
        }}/>
        {/* Title */}
        <div style={{
          position: 'absolute', left: 0, right: 0, textAlign: 'center',
          fontFamily: RM.pixel, fontSize: 12, letterSpacing: 0.5, lineHeight: 1.2,
          color: RM.ink, whiteSpace: 'nowrap',
        }}>
          <span style={{ background: RM.white, padding: '0 10px', position: 'relative', zIndex: 1 }}>{title}</span>
        </div>
        {/* Zoom box */}
        {zoom && (
          <div style={{
            width: 13, height: 13, marginLeft: 'auto', marginRight: 6,
            background: RM.white,
            border: `1px solid ${RM.ink}`,
            zIndex: 2, flexShrink: 0,
            position: 'relative',
          }}>
            <div style={{ position: 'absolute', top: 2, left: 2, right: 5, bottom: 5, border: `1px solid ${RM.ink}` }}/>
          </div>
        )}
      </div>
      {/* Body */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', background: RM.white, ...bodyStyle }}>
        {children}
      </div>
    </div>
  );
}

// Menu bar (System 1 style — Apple logo + File/Edit/...)
function MenuBar({ items = ['File', 'Edit', 'View', 'Special'], right }) {
  return (
    <div style={{
      height: 24,
      background: RM.white,
      borderBottom: `1px solid ${RM.ink}`,
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '0 10px',
      fontFamily: RM.pixel, fontSize: 12,
      lineHeight: 1.1,
      color: RM.ink,
      flexShrink: 0,
      whiteSpace: 'nowrap',
    }}>
      {/* Apple-ish mark (original: rainbow bitten apple). We use a neutral diamond-stack bitmap so we don't recreate the trademark. */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 3px)', gridAutoRows: 3, gap: 0 }}>
        {[1,1,0,1,1,1,0,1,1].map((v,i)=>(
          <div key={i} style={{ width: 3, height: 3, background: v ? RM.ink : 'transparent' }}/>
        ))}
      </div>
      {items.map(i => <div key={i} style={{ cursor: 'default' }}>{i}</div>)}
      <div style={{ marginLeft: 'auto' }}>{right}</div>
    </div>
  );
}

// Pixel button — the chunky System 1 button with 1px border and shadow
function PixBtn({ children, primary, style = {}, size = 'md' }) {
  const pad = size === 'sm' ? '3px 10px' : '5px 14px';
  return (
    <div style={{
      display: 'inline-block',
      padding: pad,
      border: `1px solid ${RM.ink}`,
      background: primary ? RM.ink : RM.white,
      color: primary ? RM.white : RM.ink,
      fontFamily: RM.pixel, fontSize: 12,
      lineHeight: 1.1,
      boxShadow: primary ? `2px 2px 0 ${RM.ink3}` : `1px 1px 0 ${RM.ink}`,
      cursor: 'default', whiteSpace: 'nowrap',
      ...style,
    }}>{children}</div>
  );
}

// Subtle colored token — tiny 1px underline + tinted text.
// This is the "modern color" moment that keeps the design from feeling dead.
function Token({ tone = 'coral', children, style = {} }) {
  const c = { coral: RM.tint1, slate: RM.tint2, moss: RM.tint3, ochre: RM.tint4 }[tone];
  return (
    <span style={{
      color: c,
      textDecoration: 'underline',
      textDecorationColor: c,
      textDecorationThickness: 1,
      textUnderlineOffset: 2,
      ...style,
    }}>{children}</span>
  );
}

// Pixel scrollbar (cosmetic, right edge)
function Scrollbar({ vertical = true, thickness = 15, fill = 0.35, pos = 0.1 }) {
  const s = {
    position: 'absolute',
    [vertical ? 'top' : 'left']: 0,
    [vertical ? 'bottom' : 'right']: 0,
    [vertical ? 'right' : 'bottom']: 0,
    [vertical ? 'width' : 'height']: thickness,
    [vertical ? 'height' : 'width']: '100%',
    background: ditherBg('med'),
    backgroundColor: RM.paper,
    borderLeft: vertical ? `1px solid ${RM.ink}` : 'none',
    borderTop: vertical ? 'none' : `1px solid ${RM.ink}`,
  };
  return (
    <div style={s}>
      {/* arrows */}
      <div style={{ height: thickness, borderBottom: `1px solid ${RM.ink}`, background: RM.white, display: 'grid', placeItems: 'center', fontFamily: RM.pixel, fontSize: 10 }}>▲</div>
      {/* thumb */}
      <div style={{
        position: 'absolute', top: `${pos*100}%`, left: 0, right: 0,
        height: `${fill*100}%`, background: RM.white,
        border: `1px solid ${RM.ink}`, borderLeft: 'none', borderRight: 'none',
      }}/>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: thickness, borderTop: `1px solid ${RM.ink}`, background: RM.white, display: 'grid', placeItems: 'center', fontFamily: RM.pixel, fontSize: 10 }}>▼</div>
    </div>
  );
}

// Bitmap avatar — 8x8 pixel portrait
function PixAvatar({ size = 32, seed = 0 }) {
  // Hardcoded 8x8 bitmap (head + shoulders) — seed rotates hat dot
  const map = [
    '00111100',
    '01111110',
    '11011011',
    '11111111',
    '11100111',
    '01111110',
    '00111100',
    '11111111',
  ];
  const px = size / 8;
  return (
    <div style={{
      width: size, height: size,
      border: `1px solid ${RM.ink}`,
      background: RM.white,
      display: 'grid',
      gridTemplateColumns: `repeat(8, ${px}px)`,
      gridAutoRows: px,
      overflow: 'hidden', flexShrink: 0,
    }}>
      {map.flatMap((row, y) => row.split('').map((c, x) => (
        <div key={`${x}-${y}`} style={{ background: c === '1' ? RM.ink : 'transparent' }}/>
      )))}
    </div>
  );
}

// Pixel check (✓) glyph at 8px grid
function PixCheck({ size = 12, color = RM.ink }) {
  return (
    <svg width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges">
      {[ [1,4],[2,5],[3,6],[4,5],[5,4],[6,3],[7,2] ].map(([x,y],i)=>(
        <rect key={i} x={x} y={y} width="1" height="1" fill={color}/>
      ))}
    </svg>
  );
}

// Calendar grid — pixel-bordered, dithered off-hours
function RetroCalendar({ width, height, selected, proposals = [], dim, showOverlay }) {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const dates = [20, 21, 22, 23, 24, 25, 26];
  const hours = ['9', '10', '11', '12', '1', '2', '3', '4', '5', '6'];
  const headerH = 28;
  const colW = (width - 36) / 7;
  const rowH = (height - headerH) / hours.length;

  const isProposal = (day, hourIdx) => proposals.find(p => p.day === day && p.hour === hourIdx);
  const isSelected = (day, hourIdx) => selected && selected.day === day && selected.hour === hourIdx;

  return (
    <div style={{
      width, height,
      border: `1px solid ${RM.ink}`,
      background: RM.white,
      position: 'relative',
      fontFamily: RM.pixel,
      overflow: 'hidden',
    }}>
      {/* Header row: date strip */}
      <div style={{
        height: headerH,
        display: 'grid',
        gridTemplateColumns: `36px repeat(7, 1fr)`,
        borderBottom: `1px solid ${RM.ink}`,
        background: RM.paper,
        backgroundImage: titleStripes,
        backgroundSize: '4px 4px',
      }}>
        <div style={{ borderRight: `1px solid ${RM.ink}`, background: RM.white }}/>
        {days.map((d, i) => (
          <div key={d} style={{
            borderRight: i < 6 ? `1px solid ${RM.ink}` : 'none',
            background: RM.white,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, lineHeight: 1.1,
          }}>
            <div style={{ color: RM.ink3, letterSpacing: 1 }}>{d}</div>
            <div style={{ fontSize: 13, color: RM.ink }}>{dates[i]}</div>
          </div>
        ))}
      </div>
      {/* Body grid */}
      <div style={{ position: 'relative', height: height - headerH }}>
        {/* Hour gutter */}
        <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 36, borderRight: `1px solid ${RM.ink}`, display: 'flex', flexDirection: 'column' }}>
          {hours.map((h, i) => (
            <div key={h} style={{ height: rowH, borderBottom: i < hours.length - 1 ? `1px solid ${RM.paperAlt}` : 'none', display: 'flex', justifyContent: 'flex-end', alignItems: 'flex-start', padding: '3px 5px 0 0', fontSize: 9, color: RM.ink3 }}>
              {h}
            </div>
          ))}
        </div>
        {/* Cells */}
        {days.map((_, d) => (
          <div key={d} style={{
            position: 'absolute',
            left: 36 + d * colW, top: 0, width: colW, bottom: 0,
            borderRight: d < 6 ? `1px solid ${RM.paperAlt}` : 'none',
          }}>
            {hours.map((_, h) => {
              const prop = isProposal(d, h);
              const sel = isSelected(d, h);
              const isOwnerBusy = showOverlay && ((d === 1 && h === 4) || (d === 2 && h === 1) || (d === 3 && h === 6));
              return (
                <div key={h} style={{
                  height: rowH,
                  borderBottom: h < hours.length - 1 ? `1px solid ${RM.paperAlt}` : 'none',
                  padding: 2,
                  position: 'relative',
                  background: dim ? ditherBg('light') : 'transparent',
                }}>
                  {isOwnerBusy && (
                    <div style={{
                      position: 'absolute', inset: 2,
                      border: `1px dashed ${RM.ink3}`,
                      backgroundImage: ditherBg('med', RM.ink3),
                      fontSize: 8, color: RM.ink3,
                      padding: 2,
                    }}>busy</div>
                  )}
                  {prop && !sel && (
                    <div style={{
                      position: 'absolute', inset: 2,
                      border: `1px solid ${RM.ink}`,
                      background: RM.white,
                      boxShadow: `1px 1px 0 ${RM.ink}`,
                      fontSize: 10, color: RM.ink,
                      padding: '2px 4px',
                    }}>
                      <div style={{ fontFamily: RM.pixel }}>{prop.label}</div>
                    </div>
                  )}
                  {sel && (
                    <div style={{
                      position: 'absolute', inset: 2,
                      border: `2px solid ${RM.ink}`,
                      background: RM.ink,
                      color: RM.white,
                      boxShadow: `2px 2px 0 ${RM.ink}`,
                      fontSize: 10,
                      padding: '2px 4px',
                      display: 'flex', alignItems: 'center', gap: 3,
                    }}>
                      <PixCheck size={8} color={RM.white}/>
                      <span>{sel.label}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// Chat message — a flat pixel rectangle with a small tail
function PixMessage({ from = 'bot', children, align }) {
  const isUser = from === 'user';
  return (
    <div style={{
      display: 'flex',
      justifyContent: isUser ? 'flex-end' : 'flex-start',
      margin: '6px 0',
    }}>
      <div style={{
        maxWidth: '85%',
        border: `1px solid ${RM.ink}`,
        background: isUser ? RM.paper : RM.white,
        padding: '6px 9px',
        fontFamily: RM.sans,
        fontSize: 12,
        lineHeight: 1.45,
        color: RM.ink,
        boxShadow: `1px 1px 0 ${RM.ink}`,
        position: 'relative',
      }}>
        {children}
      </div>
    </div>
  );
}

// Chat input bar, System-1 style
function PixInput({ placeholder = 'type a message...', tall }) {
  return (
    <div style={{
      border: `1px solid ${RM.ink}`,
      background: RM.white,
      padding: tall ? '8px 10px' : '5px 8px',
      fontFamily: RM.sans, fontSize: 12, color: RM.ink3,
      display: 'flex', alignItems: 'center', gap: 8,
      height: tall ? 36 : 26,
    }}>
      <span style={{ flex: 1 }}>{placeholder}</span>
      <span style={{
        width: 1, height: 14, background: RM.ink,
        animation: 'retro-caret 1s steps(2) infinite',
      }}/>
      <PixBtn size="sm" primary style={{ padding: '1px 8px', fontSize: 11, boxShadow: 'none' }}>send</PixBtn>
    </div>
  );
}

// Suggestion chip row
function PixChip({ children, active, style = {} }) {
  return (
    <div style={{
      display: 'inline-block',
      padding: '3px 8px',
      border: `1px solid ${RM.ink}`,
      background: active ? RM.ink : RM.white,
      color: active ? RM.white : RM.ink,
      fontFamily: RM.pixel, fontSize: 11,
      lineHeight: 1.1,
      marginRight: 4, marginBottom: 4,
      whiteSpace: 'nowrap',
      ...style,
    }}>{children}</div>
  );
}

// ─────────────────────────────────────────────────────────────
// DIRECTION 1 — System 1 Classic
// A single window. Menu bar up top, chat sidebar on the left, calendar
// on the right. Clean, orthodox, close to the original.
// ─────────────────────────────────────────────────────────────
function D1_SystemClassic() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: RM.paper,
      backgroundImage: ditherBg('med'),
      backgroundColor: RM.paper,
      padding: 18,
      fontFamily: RM.pixel,
      color: RM.ink,
      display: 'flex', flexDirection: 'column',
      position: 'relative',
    }}>
      <MenuBar
        items={['File', 'Edit', 'View', 'Schedule', 'Special']}
        right={<span style={{ fontFamily: RM.pixel, fontSize: 11 }}>◐ 2:04 PM</span>}
      />
      <div style={{ flex: 1, marginTop: 14, display: 'flex', gap: 0 }}>
        <ClassicWindow
          title="cal.me/shawn — book a time"
          style={{ flex: 1 }}
        >
          <div style={{ display: 'flex', height: '100%' }}>
            {/* Left: chat sidebar */}
            <div style={{
              width: 320,
              borderRight: `1px solid ${RM.ink}`,
              display: 'flex', flexDirection: 'column',
              background: RM.white,
              flexShrink: 0,
            }}>
              {/* Header */}
              <div style={{ padding: '14px 14px 12px', borderBottom: `1px solid ${RM.ink}`, background: RM.paper, backgroundImage: ditherBg('light') }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <PixAvatar size={34}/>
                  <div style={{ minWidth: 0, lineHeight: 1.15 }}>
                    <div style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3, letterSpacing: 0.5, lineHeight: 1.2 }}>BOOKING WITH</div>
                    <div style={{ fontFamily: RM.pixel, fontSize: 16, lineHeight: 1.1, marginTop: 2 }}>Shawn Chen</div>
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 12 }}>
                  <PixChip>15m</PixChip>
                  <PixChip active>30m</PixChip>
                  <PixChip>45m</PixChip>
                </div>
              </div>
              {/* Messages */}
              <div style={{ flex: 1, padding: 12, overflow: 'hidden' }}>
                <div style={{ fontFamily: RM.mono, fontSize: 9, color: RM.ink3, letterSpacing: 0.8, marginBottom: 6 }}>— TODAY —</div>
                <PixMessage from="bot">
                  Hi! Tell me when works — or click a slot on the right.
                </PixMessage>
                <PixMessage from="user">
                  free <Token tone="coral">fridays after 5</Token> and <Token tone="coral">saturdays before dinner</Token>
                </PixMessage>
                <PixMessage from="bot">
                  Parsed: <Token tone="slate">Fri ≥ 17:00</Token> · <Token tone="slate">Sat &lt; 18:00</Token>
                  <br/>Found <b>4 openings</b> — see grid →
                </PixMessage>
                <PixMessage from="bot">
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 2 }}>
                    <PixChip active>Fri 5:00</PixChip>
                    <PixChip>Fri 6:00</PixChip>
                    <PixChip>Sat 11:00</PixChip>
                    <PixChip>Sat 3:00</PixChip>
                  </div>
                </PixMessage>
              </div>
              {/* Input */}
              <div style={{ padding: 10, borderTop: `1px solid ${RM.ink}`, background: RM.paper, backgroundImage: ditherBg('light') }}>
                <PixInput placeholder='"just fridays pls"'/>
                <div style={{ marginTop: 6, fontFamily: RM.mono, fontSize: 9, color: RM.ink3 }}>
                  ⏎ to send · ⌘↵ to book
                </div>
              </div>
            </div>

            {/* Right: calendar pane */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: RM.white, position: 'relative' }}>
              {/* Toolbar */}
              <div style={{
                minHeight: 40, borderBottom: `1px solid ${RM.ink}`,
                display: 'flex', alignItems: 'center', padding: '6px 12px', gap: 6,
                background: RM.paper, backgroundImage: ditherBg('light'),
                flexWrap: 'nowrap', whiteSpace: 'nowrap',
              }}>
                <PixBtn size="sm">◀</PixBtn>
                <PixBtn size="sm">Today</PixBtn>
                <PixBtn size="sm">▶</PixBtn>
                <div style={{ fontFamily: RM.pixel, fontSize: 14, marginLeft: 8, lineHeight: 1.1, whiteSpace: 'nowrap' }}>April 2026</div>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center', whiteSpace: 'nowrap' }}>
                  <PixBtn size="sm">Week</PixBtn>
                  <PixBtn size="sm">Month</PixBtn>
                </div>
              </div>
              {/* Calendar */}
              <div style={{ flex: 1, padding: 14, position: 'relative', overflow: 'hidden' }}>
                <RetroCalendar
                  width={720} height={420}
                  proposals={[
                    { day: 4, hour: 8, label: '5:00' },
                    { day: 4, hour: 9, label: '6:00' },
                    { day: 5, hour: 2, label: '11:00' },
                    { day: 5, hour: 6, label: '3:00' },
                  ]}
                  selected={{ day: 4, hour: 8, label: 'Fri 5:00 PM' }}
                />
              </div>
              {/* Status bar */}
              <div style={{
                height: 26, borderTop: `1px solid ${RM.ink}`,
                display: 'flex', alignItems: 'center', padding: '0 10px', gap: 14,
                fontFamily: RM.mono, fontSize: 10, color: RM.ink2,
                background: RM.paper, flexShrink: 0, whiteSpace: 'nowrap',
              }}>
                <span>4 slots shown</span>
                <span>·</span>
                <span><Token tone="coral">1 selected</Token></span>
                <span style={{ marginLeft: 'auto' }}>tz: PDT · zoom</span>
              </div>
            </div>
          </div>
        </ClassicWindow>

        {/* Floating confirm palette — offset to feel like a Mac tool palette */}
        <div style={{
          position: 'absolute', right: 46, bottom: 46,
          width: 240,
          background: RM.white,
          border: `1px solid ${RM.ink}`,
          boxShadow: `3px 3px 0 ${RM.ink}`,
        }}>
          <div style={{
            height: 16, borderBottom: `1px solid ${RM.ink}`,
            background: titleStripes, backgroundSize: '4px 4px',
            display: 'flex', alignItems: 'center',
          }}>
            <div style={{ width: 10, height: 10, margin: '0 5px', border: `1px solid ${RM.ink}`, background: RM.white }}/>
            <div style={{ flex: 1, textAlign: 'center', fontFamily: RM.pixel, fontSize: 10 }}>
              <span style={{ background: RM.white, padding: '0 6px' }}>Confirm</span>
            </div>
          </div>
          <div style={{ padding: 12, fontFamily: RM.sans, fontSize: 12 }}>
            <div style={{ fontFamily: RM.pixel, fontSize: 13, marginBottom: 2 }}>
              Fri · Apr 24 · <Token tone="moss">5:00–5:30 PM</Token>
            </div>
            <div style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3, marginBottom: 10 }}>
              30-min · zoom · PDT
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <PixBtn primary style={{ flex: 1, textAlign: 'center' }}>Continue →</PixBtn>
              <PixBtn>Back</PixBtn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DIRECTION 2 — Multi-window desktop
// The whole page IS the desktop. Three independent draggable windows
// (Chat, Calendar, Summary) float on a patterned desktop. More playful,
// leans harder into the metaphor. Trash icon + drive on the right.
// ─────────────────────────────────────────────────────────────
function D2_Desktop() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: RM.paper,
      backgroundImage: ditherBg('heavy'),
      fontFamily: RM.pixel,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Menu bar */}
      <MenuBar
        items={['File', 'Edit', 'View', 'Schedule', 'Window', 'Special']}
        right={<span style={{ fontFamily: RM.pixel, fontSize: 11 }}>simple-cal ◐ 2:04 PM</span>}
      />

      {/* Desktop icons (right side) */}
      <div style={{ position: 'absolute', top: 32, right: 14, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center' }}>
        {[
          { label: 'Booking HD', icon: 'drive' },
          { label: 'Saved slots', icon: 'folder' },
          { label: 'Read me', icon: 'doc' },
          { label: 'Trash', icon: 'trash' },
        ].map((d) => (
          <div key={d.label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, width: 64 }}>
            <div style={{
              width: 34, height: 34, border: `1px solid ${RM.ink}`, background: RM.white,
              display: 'grid', placeItems: 'center',
            }}>
              {d.icon === 'drive' && <div style={{ width: 22, height: 16, border: `1px solid ${RM.ink}`, position: 'relative' }}>
                <div style={{ position: 'absolute', top: 3, left: 3, right: 3, height: 2, background: RM.ink }}/>
                <div style={{ position: 'absolute', top: 8, left: 3, right: 3, height: 2, background: RM.ink }}/>
              </div>}
              {d.icon === 'folder' && <div style={{ width: 22, height: 16, border: `1px solid ${RM.ink}`, borderTop: `5px solid ${RM.ink}`, position: 'relative' }}/>}
              {d.icon === 'doc' && <div style={{ width: 16, height: 20, border: `1px solid ${RM.ink}`, background: RM.white, position: 'relative' }}>
                <div style={{ position: 'absolute', top: 3, left: 2, right: 2, height: 1, background: RM.ink }}/>
                <div style={{ position: 'absolute', top: 6, left: 2, right: 2, height: 1, background: RM.ink }}/>
                <div style={{ position: 'absolute', top: 9, left: 2, right: 6, height: 1, background: RM.ink }}/>
              </div>}
              {d.icon === 'trash' && <div style={{ width: 18, height: 20, border: `1px solid ${RM.ink}`, borderTop: `2px solid ${RM.ink}`, background: ditherBg('light'), backgroundColor: RM.white }}/>}
            </div>
            <div style={{
              fontFamily: RM.pixel, fontSize: 10, color: RM.ink,
              background: RM.white, border: `1px solid ${RM.ink}`,
              padding: '0 3px', textAlign: 'center', whiteSpace: 'nowrap',
            }}>{d.label}</div>
          </div>
        ))}
      </div>

      {/* Window: Chat (back) */}
      <div style={{ position: 'absolute', top: 50, left: 36, width: 360, height: 500 }}>
        <ClassicWindow title="Chat.txt" active={false} zoom={false}>
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            <div style={{ padding: 10, borderBottom: `1px solid ${RM.ink}`, background: RM.paper, display: 'flex', alignItems: 'center', gap: 8 }}>
              <PixAvatar size={28}/>
              <div style={{ fontFamily: RM.pixel, fontSize: 12 }}>Shawn Chen · bot</div>
              <div style={{ marginLeft: 'auto', fontFamily: RM.mono, fontSize: 9, color: RM.ink3 }}>● online</div>
            </div>
            <div style={{ flex: 1, padding: 12, overflow: 'hidden', background: RM.white }}>
              <PixMessage from="bot">Tell me when works — plain english is fine.</PixMessage>
              <PixMessage from="user">free <Token tone="coral">fridays after 5</Token> + <Token tone="coral">sat before dinner</Token></PixMessage>
              <PixMessage from="bot">
                parsed <Token tone="slate">Fri ≥ 17:00</Token> · <Token tone="slate">Sat &lt; 18:00</Token>
              </PixMessage>
              <PixMessage from="bot">
                4 openings — check the Calendar window →
              </PixMessage>
              <PixMessage from="user">fri 5 please</PixMessage>
              <PixMessage from="bot">
                locked <Token tone="moss">Fri · Apr 24 · 5:00 PM</Token> for 10 min.
              </PixMessage>
            </div>
            <div style={{ padding: 8, borderTop: `1px solid ${RM.ink}`, background: RM.paper }}>
              <PixInput placeholder='"actually earlier?"'/>
            </div>
          </div>
        </ClassicWindow>
      </div>

      {/* Window: Calendar (active, centered) */}
      <div style={{ position: 'absolute', top: 34, left: 290, width: 560, height: 480 }}>
        <ClassicWindow title="April 2026 — week of Apr 20">
          <div style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 8, height: '100%', background: RM.white }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', flexWrap: 'nowrap' }}>
              <PixBtn size="sm">◀</PixBtn>
              <PixBtn size="sm">▶</PixBtn>
              <span style={{ fontFamily: RM.pixel, fontSize: 12, marginLeft: 4, lineHeight: 1.1 }}>Week</span>
              <span style={{ marginLeft: 'auto', fontFamily: RM.mono, fontSize: 10, color: RM.ink3, whiteSpace: 'nowrap' }}>4 slots · <Token tone="coral">1 selected</Token></span>
            </div>
            <RetroCalendar
              width={520} height={380}
              proposals={[
                { day: 4, hour: 8, label: '5:00' },
                { day: 4, hour: 9, label: '6:00' },
                { day: 5, hour: 2, label: '11:00' },
                { day: 5, hour: 6, label: '3:00' },
              ]}
              selected={{ day: 4, hour: 8, label: 'Fri 5PM' }}
            />
          </div>
        </ClassicWindow>
      </div>

      {/* Window: Summary (front, small) */}
      <div style={{ position: 'absolute', bottom: 30, right: 120, width: 260, height: 220 }}>
        <ClassicWindow title="Meeting info">
          <div style={{ padding: 12, fontFamily: RM.sans, fontSize: 12, height: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontFamily: RM.pixel, fontSize: 13 }}>30-min chat</div>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <div style={{
                width: 52, textAlign: 'center',
                border: `1px solid ${RM.ink}`, background: RM.white,
              }}>
                <div style={{ fontFamily: RM.mono, fontSize: 9, background: RM.ink, color: RM.white, padding: 1 }}>FRI</div>
                <div style={{ fontFamily: RM.pixel, fontSize: 24, lineHeight: 1 }}>24</div>
                <div style={{ fontFamily: RM.mono, fontSize: 9, color: RM.ink3 }}>APR</div>
              </div>
              <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.4 }}>
                <Token tone="moss">5:00 – 5:30 PM</Token><br/>
                <span style={{ color: RM.ink3 }}>Pacific (PDT)</span><br/>
                <span style={{ color: RM.ink3 }}>via Zoom</span>
              </div>
            </div>
            <div style={{ borderTop: `1px dashed ${RM.ink3}`, paddingTop: 8, marginTop: 'auto', display: 'flex', gap: 6 }}>
              <PixBtn primary style={{ flex: 1, textAlign: 'center' }}>Confirm</PixBtn>
              <PixBtn>Cancel</PixBtn>
            </div>
          </div>
        </ClassicWindow>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// DIRECTION 3 — HyperCard / zine
// Still 1-bit, but looser: halftone fills, marker-style dingbats, a
// typewriter body face, and color used as highlighter swipes BEHIND
// specific words. Feels more like an early-90s zine / HyperCard stack.
// ─────────────────────────────────────────────────────────────
function Highlight({ tone = 'coral', children }) {
  const c = { coral: RM.tint1, slate: RM.tint2, moss: RM.tint3, ochre: RM.tint4 }[tone];
  return (
    <span style={{
      background: `linear-gradient(to top, ${c} 0 30%, transparent 30% 100%)`,
      padding: '0 2px',
      color: RM.ink,
    }}>{children}</span>
  );
}

function D3_Hypercard() {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: RM.paper,
      fontFamily: RM.pixel,
      position: 'relative',
      overflow: 'hidden',
      padding: 18,
      display: 'flex', flexDirection: 'column',
    }}>
      {/* HyperCard-ish top bar */}
      <div style={{
        height: 36, border: `1px solid ${RM.ink}`, background: RM.white,
        display: 'flex', alignItems: 'center', padding: '0 12px', gap: 14,
        boxShadow: `2px 2px 0 ${RM.ink}`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {/* stack icon */}
          <div style={{ width: 16, height: 14, border: `1px solid ${RM.ink}`, position: 'relative', background: RM.white }}>
            <div style={{ position: 'absolute', top: -3, left: 2, right: -2, height: 3, borderTop: `1px solid ${RM.ink}`, borderRight: `1px solid ${RM.ink}`, background: RM.white }}/>
          </div>
          <span style={{ fontFamily: RM.pixel, fontSize: 14 }}>simple‑cal ·stack·</span>
        </div>
        <div style={{ width: 1, height: 20, background: RM.ink }}/>
        <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>card 03 of 22 — BOOKING</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <PixBtn size="sm">◀ prev</PixBtn>
          <PixBtn size="sm">home</PixBtn>
          <PixBtn size="sm">next ▶</PixBtn>
        </div>
      </div>

      {/* The card */}
      <div style={{
        flex: 1, marginTop: 14,
        border: `1px solid ${RM.ink}`, boxShadow: `3px 3px 0 ${RM.ink}`,
        background: RM.white,
        display: 'grid',
        gridTemplateColumns: '330px 1fr',
        overflow: 'hidden',
      }}>
        {/* Left column: host + conversation — typewriter vibe */}
        <div style={{
          borderRight: `1px solid ${RM.ink}`,
          padding: 18,
          display: 'flex', flexDirection: 'column', gap: 12,
          background: RM.white,
          position: 'relative',
        }}>
          {/* Corner staple */}
          <div style={{
            position: 'absolute', top: -6, left: -6,
            width: 36, height: 36, border: `1px solid ${RM.ink}`,
            background: RM.white, transform: 'rotate(-6deg)',
            boxShadow: `2px 2px 0 ${RM.ink}`,
          }}>
            <div style={{ padding: 4, fontFamily: RM.pixel, fontSize: 9, textAlign: 'center', lineHeight: 1.1 }}>
              BOOK<br/>ME
            </div>
          </div>

          <div style={{ marginLeft: 34, marginTop: 4 }}>
            <div style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3, letterSpacing: 1 }}>HOST —</div>
            <div style={{ fontFamily: RM.pixel, fontSize: 22, lineHeight: 1.1, marginTop: 2 }}>
              <Highlight tone="ochre">Shawn Chen</Highlight>
            </div>
            <div style={{ fontFamily: RM.sans, fontSize: 12, color: RM.ink2, marginTop: 4 }}>
              writes software, drinks coffee, books short meetings.
            </div>
          </div>

          {/* Meeting chips */}
          <div style={{ borderTop: `1px dashed ${RM.ink}`, paddingTop: 10 }}>
            <div style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3, marginBottom: 4 }}>CHOOSE A LENGTH</div>
            <div>
              <PixChip>15m</PixChip>
              <PixChip active>30m · default</PixChip>
              <PixChip>45m</PixChip>
            </div>
          </div>

          {/* Conversation as typed log */}
          <div style={{ borderTop: `1px dashed ${RM.ink}`, paddingTop: 10, flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>CONVERSATION LOG</div>

            <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.5 }}>
              <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>02:04 </span>
              <b>bot:</b> tell me when works — or click a slot.
            </div>
            <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.5 }}>
              <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>02:04 </span>
              <b>you:</b> free <Highlight tone="coral">fridays after 5</Highlight> and <Highlight tone="coral">saturdays before dinner</Highlight>
            </div>
            <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.5 }}>
              <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>02:04 </span>
              <b>bot:</b> reading as <Highlight tone="slate">Fri ≥ 17:00</Highlight> and <Highlight tone="slate">Sat &lt; 18:00</Highlight>. four matches — see the grid.
            </div>
            <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.5 }}>
              <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>02:05 </span>
              <b>you:</b> fri 5 pls
            </div>
            <div style={{ fontFamily: RM.sans, fontSize: 12, lineHeight: 1.5 }}>
              <span style={{ fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>02:05 </span>
              <b>bot:</b> locked <Highlight tone="moss">Fri Apr 24, 5:00 PM</Highlight>. confirm when ready.
            </div>

            <div style={{ marginTop: 'auto' }}>
              <PixInput placeholder='"any earlier?"'/>
            </div>
          </div>
        </div>

        {/* Right column: calendar + marginalia */}
        <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 12, background: RM.white, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
            <div style={{ fontFamily: RM.pixel, fontSize: 22 }}>APR <span style={{ color: RM.ink3 }}>2026</span></div>
            <div style={{ fontFamily: RM.mono, fontSize: 11, color: RM.ink2 }}>
              week of the <Highlight tone="ochre">20th</Highlight>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
              <PixBtn size="sm">◀</PixBtn>
              <PixBtn size="sm">today</PixBtn>
              <PixBtn size="sm">▶</PixBtn>
            </div>
          </div>

          <RetroCalendar
            width={720} height={360}
            proposals={[
              { day: 4, hour: 8, label: '5:00 PM' },
              { day: 4, hour: 9, label: '6:00 PM' },
              { day: 5, hour: 2, label: '11:00 AM' },
              { day: 5, hour: 6, label: '3:00 PM' },
            ]}
            selected={{ day: 4, hour: 8, label: 'Fri 5:00 PM' }}
          />

          {/* Footer row: picks + confirm ribbon */}
          <div style={{
            border: `1px solid ${RM.ink}`,
            background: RM.white,
            padding: 12,
            display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <div style={{
              width: 58, textAlign: 'center',
              border: `1px solid ${RM.ink}`, background: RM.white,
            }}>
              <div style={{ fontFamily: RM.mono, fontSize: 9, background: RM.ink, color: RM.white, padding: 1, letterSpacing: 1 }}>FRI</div>
              <div style={{ fontFamily: RM.pixel, fontSize: 28, lineHeight: 1 }}>24</div>
              <div style={{ fontFamily: RM.mono, fontSize: 9, color: RM.ink3 }}>APR</div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontFamily: RM.pixel, fontSize: 15 }}>
                30‑min chat · <Highlight tone="moss">5:00–5:30 PM</Highlight>
              </div>
              <div style={{ fontFamily: RM.mono, fontSize: 11, color: RM.ink2 }}>
                Pacific Daylight Time · via Zoom · will send invite to your email
              </div>
              <div style={{ marginTop: 4, fontFamily: RM.mono, fontSize: 10, color: RM.ink3 }}>
                other picks: <span style={{ textDecoration: 'line-through' }}>Fri 6p</span> · <span style={{ textDecoration: 'line-through' }}>Sat 11a</span> · <span style={{ textDecoration: 'line-through' }}>Sat 3p</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <PixBtn primary style={{ textAlign: 'center' }}>continue →</PixBtn>
              <PixBtn style={{ textAlign: 'center' }}>back</PixBtn>
            </div>
          </div>

          {/* Corner annotation, hand-letter-ish */}
          <div style={{
            position: 'absolute', right: 24, top: 68,
            transform: 'rotate(4deg)',
            fontFamily: RM.pixel, fontSize: 11, color: RM.ink2,
            display: 'flex', alignItems: 'center', gap: 6,
            pointerEvents: 'none',
          }}>
            <svg width="34" height="22" viewBox="0 0 34 22">
              <path d="M30 4 Q 18 2, 6 16 M 6 16 L 2 12 M 6 16 L 10 18" stroke={RM.ink2} strokeWidth="1" fill="none"/>
            </svg>
            <span>← click a highlighted slot</span>
          </div>
        </div>
      </div>

      {/* Keyframes for caret blink */}
      <style>{`
        @keyframes retro-caret { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
      `}</style>
    </div>
  );
}

Object.assign(window, {
  RM, ditherBg, titleStripes,
  ClassicWindow, MenuBar, PixBtn, Token, Highlight, Scrollbar,
  PixAvatar, PixCheck, RetroCalendar, PixMessage, PixInput, PixChip,
  D1_SystemClassic, D2_Desktop, D3_Hypercard,
});
