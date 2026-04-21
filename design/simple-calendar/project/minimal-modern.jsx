// Minimal-modern direction — monochrome & muted, no retro chrome.
// Shares the color discipline from the retro set (ink on off-white, quiet
// accents only in TEXT), but throws out the bitmap window/menu metaphor.
// Type-driven. One mono + one modern sans. Hairline borders. Generous space.

const MM = {
  // Neutrals — warm near-whites, deep near-blacks, no pure #fff or #000
  ink:   '#17171a',
  ink2:  '#3f3f44',
  ink3:  '#76767c',
  ink4:  '#a6a6ac',
  line:  '#e7e5e0',
  line2: '#efede8',
  paper: '#f6f4ee',
  card:  '#fbfaf6',
  // Accents — all share chroma 0.09 for cohesion, used only in text & 1px marks
  tint1: 'oklch(0.55 0.09 27)',   // coral — user voice
  tint2: 'oklch(0.55 0.09 245)',  // slate — parsed tokens
  tint3: 'oklch(0.55 0.09 155)',  // moss — confirmed
  tint4: 'oklch(0.58 0.08 70)',   // ochre — timestamps / muted accent
  // Fonts
  mono:  'ui-monospace, "JetBrains Mono", "SF Mono", Menlo, monospace',
  // Deliberately NOT Inter — Neue Haas Grotesk-ish fallback via Helvetica
  // feels more editorial and calmer than Inter on paper backgrounds.
  sans:  'Helvetica, "Helvetica Neue", Arial, system-ui, sans-serif',
  // For display, a slightly condensed serif moment adds warmth; falls back cleanly
  display: '"Fraunces", "GT Sera", Georgia, serif',
};

// Small cap eyebrow — mono, uppercase, wide tracking
function Eyebrow({ children, color = MM.ink3, style = {} }) {
  return (
    <div style={{
      fontFamily: MM.mono, fontSize: 10, color,
      letterSpacing: 1.5, textTransform: 'uppercase',
      ...style,
    }}>{children}</div>
  );
}

// Quiet inline token — colored text + very thin underline
function MMToken({ tone = 'coral', children, style = {} }) {
  const c = { coral: MM.tint1, slate: MM.tint2, moss: MM.tint3, ochre: MM.tint4 }[tone];
  return (
    <span style={{
      color: c,
      borderBottom: `1px solid ${c}`,
      paddingBottom: 1,
      ...style,
    }}>{children}</span>
  );
}

// Minimal button — 1px border, no shadow, optional inverse
function MBtn({ children, primary, ghost, size = 'md', style = {} }) {
  const pad = size === 'sm' ? '5px 12px' : size === 'lg' ? '10px 22px' : '7px 16px';
  const fs = size === 'sm' ? 12 : 13;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: pad,
      fontFamily: MM.sans, fontSize: fs, fontWeight: 500,
      letterSpacing: -0.1,
      border: ghost ? 'none' : `1px solid ${primary ? MM.ink : MM.line}`,
      borderRadius: 999,
      background: primary ? MM.ink : 'transparent',
      color: primary ? MM.card : MM.ink,
      cursor: 'default',
      whiteSpace: 'nowrap',
      ...style,
    }}>{children}</div>
  );
}

// Duration segmented selector
function MMDuration({ value = '30m' }) {
  const opts = ['15m', '30m', '45m'];
  return (
    <div style={{
      display: 'inline-flex',
      border: `1px solid ${MM.line}`,
      borderRadius: 999,
      padding: 2,
      background: MM.card,
    }}>
      {opts.map(o => (
        <div key={o} style={{
          padding: '4px 12px',
          fontFamily: MM.sans, fontSize: 12, fontWeight: 500,
          borderRadius: 999,
          background: o === value ? MM.ink : 'transparent',
          color: o === value ? MM.card : MM.ink2,
          letterSpacing: -0.1,
        }}>{o}</div>
      ))}
    </div>
  );
}

// Message — list style, no bubbles. Role label in mono eyebrow, body in sans.
function MMMessage({ from = 'bot', time = '2:04', children }) {
  const isUser = from === 'user';
  return (
    <div style={{ padding: '12px 0', borderBottom: `1px solid rgba(23,23,26,0.07)` }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        <Eyebrow color={isUser ? MM.tint1 : MM.ink2}>{isUser ? 'You' : 'Assistant'}</Eyebrow>
        <Eyebrow color={MM.ink4} style={{ letterSpacing: 1 }}>{time}</Eyebrow>
      </div>
      <div style={{
        fontFamily: MM.sans, fontSize: 14, lineHeight: 1.5,
        color: MM.ink, letterSpacing: -0.1,
      }}>
        {children}
      </div>
    </div>
  );
}

// Calendar — minimal. No visible cell borders; slots appear as floating
// hairline cards with thin internal rules. Time labels are subdued.
function MMCalendar({ width, height }) {
  const days = [
    { name: 'Mon', date: 20 },
    { name: 'Tue', date: 21 },
    { name: 'Wed', date: 22 },
    { name: 'Thu', date: 23 },
    { name: 'Fri', date: 24, today: true },
    { name: 'Sat', date: 25 },
    { name: 'Sun', date: 26 },
  ];
  const hours = ['9 AM','10','11','12 PM','1','2','3','4','5','6'];
  const gutterW = 56;
  const headerH = 52;
  const colW = (width - gutterW) / 7;
  const rowH = (height - headerH) / hours.length;

  // Proposal slots (pixel positions derived from the grid)
  const proposals = [
    { day: 4, hour: 8, mins: 60, label: '5:00 PM', selected: true },
    { day: 5, hour: 2, mins: 60, label: '11:00 AM' },
    { day: 5, hour: 6, mins: 60, label: '3:00 PM' },
    { day: 4, hour: 9.1, mins: 50, label: '6:00 PM' },
  ];

  return (
    <div style={{
      width, height,
      background: MM.card,
      border: `1px solid ${MM.line}`,
      borderRadius: 4,
      position: 'relative',
      fontFamily: MM.sans,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        height: headerH,
        display: 'grid',
        gridTemplateColumns: `${gutterW}px repeat(7, 1fr)`,
        borderBottom: `1px solid ${MM.line}`,
      }}>
        <div/>
        {days.map((d, i) => (
          <div key={d.name} style={{
            padding: '10px 14px',
            borderLeft: i === 0 ? 'none' : `1px solid ${MM.line2}`,
            display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            <Eyebrow color={MM.ink3}>{d.name}</Eyebrow>
            <div style={{
              fontFamily: MM.display, fontSize: 22, lineHeight: 1,
              fontWeight: 400, color: d.today ? MM.ink : MM.ink2,
              letterSpacing: -0.5,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {d.date}
              {d.today && <span style={{
                width: 4, height: 4, borderRadius: '50%',
                background: MM.tint1, display: 'inline-block',
              }}/>}
            </div>
          </div>
        ))}
      </div>

      {/* Grid body */}
      <div style={{ position: 'relative', height: height - headerH }}>
        {/* Hour gutter */}
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0, width: gutterW,
          borderRight: `1px solid ${MM.line2}`,
        }}>
          {hours.map((h, i) => (
            <div key={h} style={{
              height: rowH,
              padding: '4px 10px 0 0',
              textAlign: 'right',
              fontFamily: MM.mono, fontSize: 10,
              color: MM.ink4, letterSpacing: 0.5,
            }}>{h}</div>
          ))}
        </div>

        {/* Faint hour rules extending across days */}
        {hours.map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: gutterW, right: 0,
            top: i * rowH,
            height: 1,
            background: i % 2 === 0 ? MM.line2 : 'transparent',
          }}/>
        ))}

        {/* Day column dividers */}
        {[1,2,3,4,5,6].map(i => (
          <div key={i} style={{
            position: 'absolute',
            left: gutterW + i * colW,
            top: 0, bottom: 0, width: 1,
            background: MM.line2,
          }}/>
        ))}

        {/* Proposal cards */}
        {proposals.map((p, idx) => {
          const left = gutterW + p.day * colW + 8;
          const top = p.hour * rowH + 3;
          const w = colW - 16;
          const h = (p.mins / 60) * rowH - 6;
          const sel = p.selected;
          const startLabel = p.label;
          return (
            <div key={idx} style={{
              position: 'absolute', left, top, width: w, height: h,
              background: sel ? MM.ink : MM.card,
              border: `1px solid ${sel ? MM.ink : MM.line}`,
              borderRadius: 4,
              padding: '0 8px',
              color: sel ? MM.card : MM.ink,
              display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: sel ? `0 1px 0 ${MM.ink}` : 'none',
              overflow: 'hidden',
            }}>
              <div style={{
                fontFamily: MM.sans, fontSize: 12, fontWeight: 500,
                color: sel ? MM.card : MM.ink,
                letterSpacing: -0.1,
                whiteSpace: 'nowrap',
              }}>{startLabel}</div>
              <div style={{
                fontFamily: MM.mono, fontSize: 10,
                color: sel ? MM.line : MM.ink3,
                letterSpacing: 0.4,
                marginLeft: 'auto',
                whiteSpace: 'nowrap',
              }}>{sel ? 'selected' : '30m'}</div>
            </div>
          );
        })}

        {/* Today vertical rule */}
        <div style={{
          position: 'absolute',
          left: gutterW + 4 * colW,
          top: 0, bottom: 0, width: 1,
          background: MM.ink,
          opacity: 0.14,
        }}/>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// D4 — Minimal Modern main page
// Left: quiet host panel + conversation list
// Right: spacious calendar + confirm strip at bottom
// ─────────────────────────────────────────────────────────────
function D4_MinimalModern({ variant = 'card' }) {
  // Three minimal-modern ways to offset the chat panel from the page surface.
  // A · 'card'   — chat floats as a soft rounded card inset in the paper
  // B · 'block'  — chat sits on a deeper neutral block, full-bleed
  // C · 'rule'   — chat stays paper-colored, separated only by a rule + wider gutter
  const isCard  = variant === 'card';
  const isBlock = variant === 'block';
  const isRule  = variant === 'rule';

  // Panel background tones
  const panelBg =
    isBlock ? '#ece9df' :  // warm taupe, one shade deeper than paper
    isCard  ? MM.card   :  // near-white card
              MM.paper;    // same as page — separated only by rule

  // Outer main area gets extra padding only in card mode, so the card can inset
  const mainPad = isCard ? '20px 0 20px 20px' : '0';
  const gridCols = isCard ? '360px 1fr' : '380px 1fr';

  return (
    <div style={{
      width: '100%', height: '100%',
      background: MM.paper,
      fontFamily: MM.sans,
      color: MM.ink,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
    }}>
      {/* Top rail — wordmark + meta. No chrome. */}
      <div style={{
        padding: '18px 32px',
        display: 'flex', alignItems: 'center', gap: 20,
        borderBottom: `1px solid ${MM.line}`,
      }}>
        <div style={{
          fontFamily: MM.display, fontSize: 20, fontWeight: 400,
          letterSpacing: -0.6, color: MM.ink,
        }}>
          simple<span style={{ color: MM.ink3 }}>cal</span>
        </div>
        <Eyebrow color={MM.ink4}>— Booking</Eyebrow>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 20 }}>
          <Eyebrow color={MM.ink3}>Pacific · PDT</Eyebrow>
          <div style={{
            fontFamily: MM.mono, fontSize: 11, color: MM.ink3,
          }}>cal.me/shawn</div>
        </div>
      </div>

      <div style={{
        flex: 1, display: 'grid',
        gridTemplateColumns: gridCols,
        minHeight: 0,
        padding: mainPad,
        gap: isCard ? 20 : 0,
      }}>
        {/* Left: host + chat */}
        <div style={{
          display: 'flex', flexDirection: 'column',
          minHeight: 0,
          background: panelBg,
          borderRadius: isCard ? 8 : 0,
          boxShadow: isCard ? '0 1px 0 rgba(23,23,26,0.04), 0 12px 28px -20px rgba(23,23,26,0.18)' : 'none',
          ...(isCard
            ? { border: `1px solid ${MM.line}` }
            : { borderRight: `1px solid ${MM.line}` }),
          overflow: 'hidden',
        }}>
          {/* Host */}
          <div style={{ padding: '28px 28px 24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
              <div style={{
                width: 48, height: 48, borderRadius: '50%',
                background: MM.ink, color: MM.card,
                display: 'grid', placeItems: 'center',
                fontFamily: MM.display, fontSize: 20,
                letterSpacing: -0.5,
              }}>S</div>
              <div>
                <Eyebrow color={MM.ink3}>Host</Eyebrow>
                <div style={{
                  fontFamily: MM.display, fontSize: 22, fontWeight: 400,
                  letterSpacing: -0.5, lineHeight: 1.1, marginTop: 2,
                }}>Shawn Chen</div>
              </div>
            </div>
            <div style={{
              fontFamily: MM.sans, fontSize: 14, lineHeight: 1.5,
              color: MM.ink2, letterSpacing: -0.1,
              marginBottom: 16,
              textWrap: 'pretty',
            }}>
              Thirty minutes is usually plenty. Tell me when works in plain english,
              or pick a slot on the right.
            </div>
            <MMDuration value="30m"/>
          </div>

          <div style={{ height: 1, background: 'rgba(23,23,26,0.08)', margin: '0 28px' }}/>

          {/* Conversation */}
          <div style={{
            padding: '20px 28px',
            flex: 1, overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
          }}>
            <Eyebrow color={MM.ink3} style={{ marginBottom: 4 }}>Conversation</Eyebrow>

            <div style={{ flex: 1, overflow: 'hidden' }}>
              <MMMessage from="bot" time="2:04">
                Hi — when works for you? Plain english is fine.
              </MMMessage>
              <MMMessage from="user" time="2:04">
                Free <MMToken tone="coral">fridays after 5</MMToken> and{' '}
                <MMToken tone="coral">saturdays before dinner</MMToken>.
              </MMMessage>
              <MMMessage from="bot" time="2:04">
                Reading as <MMToken tone="slate">Fri ≥ 17:00</MMToken> and{' '}
                <MMToken tone="slate">Sat &lt; 18:00</MMToken>. Found{' '}
                <b style={{ fontWeight: 600 }}>4 openings</b> — highlighted on the grid.
              </MMMessage>
              <MMMessage from="user" time="2:05">
                fri 5 pls
              </MMMessage>
            </div>

            {/* Input */}
            <div style={{
              marginTop: 14,
              border: `1px solid ${MM.line}`,
              borderRadius: 4,
              background: MM.card,
              padding: '10px 14px',
              display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: '0 1px 0 rgba(23,23,26,0.03)',
            }}>
              <div style={{
                flex: 1, fontFamily: MM.sans, fontSize: 13, color: MM.ink3,
                letterSpacing: -0.1,
              }}>
                "any earlier next week?"
              </div>
              <div style={{
                width: 1, height: 14, background: MM.ink,
                animation: 'mm-caret 1.1s steps(2) infinite',
              }}/>
              <MBtn size="sm" primary style={{ padding: '4px 12px' }}>Send</MBtn>
            </div>
            <Eyebrow color={MM.ink4} style={{ marginTop: 10 }}>
              ⏎ send · ⌘⏎ book highlighted
            </Eyebrow>
          </div>
        </div>

        {/* Right: calendar + confirm strip */}
        <div style={{
          display: 'flex', flexDirection: 'column',
          padding: '28px 32px',
          gap: 18, minHeight: 0,
        }}>
          {/* Month + nav */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18 }}>
            <div>
              <Eyebrow color={MM.ink3}>Week of</Eyebrow>
              <div style={{
                fontFamily: MM.display, fontSize: 34, fontWeight: 400,
                lineHeight: 1.05, letterSpacing: -1,
                color: MM.ink,
              }}>
                April <span style={{ color: MM.ink3 }}>20–26</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>
              <MBtn size="sm" ghost>←</MBtn>
              <MBtn size="sm">Today</MBtn>
              <MBtn size="sm" ghost>→</MBtn>
            </div>
          </div>

          {/* Proposal summary row — quiet status above the grid */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 20,
            paddingBottom: 4,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: MM.ink }}/>
              <div style={{ fontSize: 13, color: MM.ink2, letterSpacing: -0.1 }}>
                4 proposals ·{' '}
                <MMToken tone="coral" style={{ borderBottom: 'none' }}>1 selected</MMToken>
              </div>
            </div>
            <div style={{ fontSize: 13, color: MM.ink3, letterSpacing: -0.1 }}>
              Picks: Fri 5·00 · <span style={{ textDecoration: 'line-through', color: MM.ink4 }}>Fri 6·00</span> ·{' '}
              <span style={{ textDecoration: 'line-through', color: MM.ink4 }}>Sat 11·00</span> ·{' '}
              <span style={{ textDecoration: 'line-through', color: MM.ink4 }}>Sat 3·00</span>
            </div>
          </div>

          {/* Calendar — fills available space */}
          <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
            <MMCalendar width={900} height={560}/>
          </div>

          {/* Confirm strip — calm footer */}
          <div style={{
            border: `1px solid ${MM.line}`,
            borderRadius: 6,
            background: MM.card,
            padding: '18px 22px',
            display: 'flex', alignItems: 'center', gap: 24,
          }}>
            <div>
              <Eyebrow color={MM.ink3}>Selected</Eyebrow>
              <div style={{
                fontFamily: MM.display, fontSize: 22, fontWeight: 400,
                letterSpacing: -0.5, lineHeight: 1.1, marginTop: 4,
              }}>
                Friday, April 24
              </div>
              <div style={{ fontSize: 13, color: MM.ink2, marginTop: 2, letterSpacing: -0.1 }}>
                <MMToken tone="moss">5:00 – 5:30 PM</MMToken> · Pacific · Zoom
              </div>
            </div>
            <div style={{ width: 1, height: 48, background: MM.line }}/>
            <div>
              <Eyebrow color={MM.ink3}>Duration</Eyebrow>
              <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4, letterSpacing: -0.1 }}>30 minutes</div>
            </div>
            <div style={{ width: 1, height: 48, background: MM.line }}/>
            <div>
              <Eyebrow color={MM.ink3}>Hold</Eyebrow>
              <div style={{ fontSize: 14, fontWeight: 500, marginTop: 4, letterSpacing: -0.1 }}>
                Locked <span style={{ color: MM.tint4 }}>10:00</span>
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <MBtn>Back</MBtn>
              <MBtn primary size="lg">Continue →</MBtn>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes mm-caret { 0%, 50% { opacity: 1; } 50.01%, 100% { opacity: 0; } }
      `}</style>
    </div>
  );
}

Object.assign(window, {
  MM, MMToken, MBtn, MMDuration, MMMessage, MMCalendar, Eyebrow,
  D4_MinimalModern,
});
