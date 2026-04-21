// ─────────────────────────────────────────────────────────────
// Minimal-Modern design system (A · Inset Card direction)
// Extracted from the v2 main-page exploration. All 22 MVP frames
// are built from these primitives.
// ─────────────────────────────────────────────────────────────

const MMS = {
  // Neutrals — warm near-whites, deep near-blacks, no pure #fff or #000
  ink:   '#17171a',
  ink2:  '#3f3f44',
  ink3:  '#76767c',
  ink4:  '#a6a6ac',
  line:  '#e7e5e0',
  line2: '#efede8',
  paper: '#f6f4ee',
  card:  '#fbfaf6',
  // Accents — chroma 0.09 throughout
  coral: 'oklch(0.55 0.09 27)',   // user voice
  slate: 'oklch(0.55 0.09 245)',  // parsed tokens
  moss:  'oklch(0.55 0.09 155)',  // confirmed / positive
  ochre: 'oklch(0.58 0.08 70)',   // timestamps / warning / hold
  // Fonts
  mono:    'ui-monospace, "JetBrains Mono", "SF Mono", Menlo, monospace',
  sans:    'Helvetica, "Helvetica Neue", Arial, system-ui, sans-serif',
  display: '"Fraunces", "GT Sera", Georgia, serif',

  // Rhythm
  cardShadow: '0 1px 0 rgba(23,23,26,0.04), 0 12px 28px -20px rgba(23,23,26,0.18)',
  softShadow: '0 1px 0 rgba(23,23,26,0.03)',
};

// ─── Primitives ──────────────────────────────────────────────

function Eb({ children, color = MMS.ink3, style = {} }) {
  return (
    <div style={{
      fontFamily: MMS.mono, fontSize: 10, color,
      letterSpacing: 1.5, textTransform: 'uppercase',
      ...style,
    }}>{children}</div>
  );
}

function Tok({ tone = 'coral', children, style = {} }) {
  const c = { coral: MMS.coral, slate: MMS.slate, moss: MMS.moss, ochre: MMS.ochre }[tone];
  return (
    <span style={{
      color: c,
      borderBottom: `1px solid ${c}`,
      paddingBottom: 1,
      ...style,
    }}>{children}</span>
  );
}

function MBtn({ children, primary, ghost, destructive, size = 'md', full, style = {} }) {
  const pad = size === 'sm' ? '5px 12px' : size === 'lg' ? '10px 22px' : '7px 16px';
  const fs = size === 'sm' ? 12 : 13;
  const border = ghost ? 'none'
    : destructive ? `1px solid ${MMS.coral}`
    : primary ? `1px solid ${MMS.ink}`
    : `1px solid ${MMS.line}`;
  const bg = primary ? MMS.ink : 'transparent';
  const fg = primary ? MMS.card : destructive ? MMS.coral : MMS.ink;
  return (
    <div style={{
      display: full ? 'flex' : 'inline-flex',
      alignItems: 'center', justifyContent: 'center', gap: 6,
      padding: pad,
      fontFamily: MMS.sans, fontSize: fs, fontWeight: 500,
      letterSpacing: -0.1,
      border, borderRadius: 999,
      background: bg, color: fg,
      cursor: 'default', whiteSpace: 'nowrap',
      width: full ? '100%' : 'auto',
      ...style,
    }}>{children}</div>
  );
}

// Duration segmented selector
function MDuration({ value = '30m', options = ['15m','30m','45m'] }) {
  return (
    <div style={{
      display: 'inline-flex',
      border: `1px solid ${MMS.line}`,
      borderRadius: 999,
      padding: 2,
      background: MMS.card,
    }}>
      {options.map(o => (
        <div key={o} style={{
          padding: '4px 12px',
          fontFamily: MMS.sans, fontSize: 12, fontWeight: 500,
          borderRadius: 999,
          background: o === value ? MMS.ink : 'transparent',
          color: o === value ? MMS.card : MMS.ink2,
          letterSpacing: -0.1,
        }}>{o}</div>
      ))}
    </div>
  );
}

// Message — list style, role label in mono eyebrow, body in sans.
function MMsg({ from = 'bot', time = '2:04', children, last }) {
  const isUser = from === 'user';
  return (
    <div style={{
      padding: '12px 0',
      borderBottom: last ? 'none' : `1px solid rgba(23,23,26,0.07)`,
    }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
        <Eb color={isUser ? MMS.coral : MMS.ink2}>{isUser ? 'You' : 'Assistant'}</Eb>
        <Eb color={MMS.ink4} style={{ letterSpacing: 1 }}>{time}</Eb>
      </div>
      <div style={{
        fontFamily: MMS.sans, fontSize: 14, lineHeight: 1.5,
        color: MMS.ink, letterSpacing: -0.1,
      }}>
        {children}
      </div>
    </div>
  );
}

// Text input (visual). `caret` animates.
function MInput({ placeholder, value, caret, action = 'Send', onAction, size = 'md' }) {
  const pad = size === 'sm' ? '8px 12px' : '10px 14px';
  const fs = size === 'sm' ? 12 : 13;
  return (
    <div style={{
      border: `1px solid ${MMS.line}`,
      borderRadius: 4,
      background: MMS.card,
      padding: pad,
      display: 'flex', alignItems: 'center', gap: 10,
      boxShadow: MMS.softShadow,
    }}>
      <div style={{
        flex: 1, fontFamily: MMS.sans, fontSize: fs,
        color: value ? MMS.ink : MMS.ink3, letterSpacing: -0.1,
      }}>
        {value || placeholder}
      </div>
      {caret && (
        <div style={{
          width: 1, height: 14, background: MMS.ink,
          animation: 'mm-caret 1.1s steps(2) infinite',
        }}/>
      )}
      {action && <MBtn size="sm" primary style={{ padding: '4px 12px' }}>{action}</MBtn>}
    </div>
  );
}

// Form field — eyebrow label + input-looking block
function MField({ label, value, placeholder, help, mono, style = {} }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, ...style }}>
      <Eb color={MMS.ink3}>{label}</Eb>
      <div style={{
        border: `1px solid ${MMS.line}`,
        borderRadius: 4, background: MMS.card,
        padding: '10px 12px',
        fontFamily: mono ? MMS.mono : MMS.sans, fontSize: 13,
        color: value ? MMS.ink : MMS.ink3,
        letterSpacing: -0.1, minHeight: 18,
      }}>
        {value || placeholder || '\u00a0'}
      </div>
      {help && <div style={{ fontSize: 11, color: MMS.ink3, fontFamily: MMS.sans }}>{help}</div>}
    </div>
  );
}

// Wordmark
function MMark({ size = 20, color }) {
  return (
    <div style={{
      fontFamily: MMS.display, fontSize: size, fontWeight: 400,
      letterSpacing: -0.6, color: color || MMS.ink,
    }}>
      simple<span style={{ color: MMS.ink3 }}>cal</span>
    </div>
  );
}

// ─── Top rail used by every desktop screen ───────────────────

function MTopRail({ right, trailing }) {
  return (
    <div style={{
      padding: '18px 32px',
      display: 'flex', alignItems: 'center', gap: 20,
      borderBottom: `1px solid ${MMS.line}`,
      background: MMS.paper,
    }}>
      <MMark/>
      <Eb color={MMS.ink4}>— {right || 'Booking'}</Eb>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 20 }}>
        {trailing}
      </div>
    </div>
  );
}

// ─── Page shell ──────────────────────────────────────────────

function MPage({ rail, children, style = {} }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: MMS.paper,
      fontFamily: MMS.sans, color: MMS.ink,
      display: 'flex', flexDirection: 'column',
      overflow: 'hidden',
      ...style,
    }}>
      {rail !== null && (rail || <MTopRail trailing={
        <>
          <Eb color={MMS.ink3}>Pacific · PDT</Eb>
          <div style={{ fontFamily: MMS.mono, fontSize: 11, color: MMS.ink3 }}>cal.me/shawn</div>
        </>
      }/>)}
      {children}
    </div>
  );
}

// The signature A · Inset Card chat panel. Used as the left column on
// every booking screen that has a chat. Caller provides children for
// the host block and the conversation block.
function MChatCard({ host, messages, input, footer, width = 360 }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column',
      minHeight: 0, width,
      background: MMS.card,
      borderRadius: 8,
      boxShadow: MMS.cardShadow,
      border: `1px solid ${MMS.line}`,
      overflow: 'hidden',
    }}>
      {host && <div style={{ padding: '28px 28px 24px' }}>{host}</div>}
      {host && messages && <div style={{ height: 1, background: 'rgba(23,23,26,0.08)', margin: '0 28px' }}/>}
      {messages && (
        <div style={{
          padding: '20px 28px', flex: 1, minHeight: 0,
          display: 'flex', flexDirection: 'column', gap: 0,
        }}>
          <Eb color={MMS.ink3} style={{ marginBottom: 4 }}>Conversation</Eb>
          <div style={{ flex: 1, overflow: 'hidden' }}>{messages}</div>
          {input && <div style={{ marginTop: 14 }}>{input}</div>}
          {footer && <Eb color={MMS.ink4} style={{ marginTop: 10 }}>{footer}</Eb>}
        </div>
      )}
    </div>
  );
}

// Page body that hosts the chat card + right content with proper insets
function MBooking({ chat, right }) {
  return (
    <div style={{
      flex: 1, display: 'grid',
      gridTemplateColumns: '360px 1fr',
      minHeight: 0,
      padding: '20px 0 20px 20px',
      gap: 20,
    }}>
      {chat}
      <div style={{
        display: 'flex', flexDirection: 'column',
        padding: '8px 32px 8px 12px',
        gap: 18, minHeight: 0,
      }}>
        {right}
      </div>
    </div>
  );
}

// Host block used inside MChatCard
function MHost({ name = 'Shawn Chen', initial = 'S', duration = '30m', blurb }) {
  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18 }}>
        <div style={{
          width: 48, height: 48, borderRadius: '50%',
          background: MMS.ink, color: MMS.card,
          display: 'grid', placeItems: 'center',
          fontFamily: MMS.display, fontSize: 20, letterSpacing: -0.5,
        }}>{initial}</div>
        <div>
          <Eb color={MMS.ink3}>Host</Eb>
          <div style={{
            fontFamily: MMS.display, fontSize: 20, fontWeight: 400,
            letterSpacing: -0.5, lineHeight: 1.1, marginTop: 2,
            whiteSpace: 'nowrap',
          }}>{name}</div>
        </div>
      </div>
      {blurb && (
        <div style={{
          fontFamily: MMS.sans, fontSize: 14, lineHeight: 1.5,
          color: MMS.ink2, letterSpacing: -0.1,
          marginBottom: 16, textWrap: 'pretty',
        }}>{blurb}</div>
      )}
      <MDuration value={duration}/>
    </>
  );
}

// ─── Calendar ────────────────────────────────────────────────
// `slots` — [{ day: 0-6, hour: 0-N (float), mins: 30, label: '5:00 PM',
//              tone?: 'coral'|'slate'|'moss'|'ochre'|'ink',
//              selected?: bool, ghost?: bool, dashed?: bool, label2?: 'selected' }]
// `dim` — dim everything (used in parsing state)

function MMCal({ width, height, slots = [], dim = false, days, hours, todayIdx = 4, weekNumbers = true, monthDate }) {
  const _days = days || [
    { name: 'Mon', date: 20 },
    { name: 'Tue', date: 21 },
    { name: 'Wed', date: 22 },
    { name: 'Thu', date: 23 },
    { name: 'Fri', date: 24 },
    { name: 'Sat', date: 25 },
    { name: 'Sun', date: 26 },
  ];
  const _hours = hours || ['9 AM','10','11','12 PM','1','2','3','4','5','6'];
  const gutterW = 56;
  const headerH = 52;
  const colW = (width - gutterW) / _days.length;
  const rowH = (height - headerH) / _hours.length;

  return (
    <div style={{
      width, height,
      background: MMS.card,
      border: `1px solid ${MMS.line}`,
      borderRadius: 4,
      position: 'relative',
      fontFamily: MMS.sans,
      overflow: 'hidden',
      opacity: dim ? 0.55 : 1,
      transition: 'opacity .4s',
    }}>
      {/* Header */}
      <div style={{
        height: headerH,
        display: 'grid',
        gridTemplateColumns: `${gutterW}px repeat(${_days.length}, 1fr)`,
        borderBottom: `1px solid ${MMS.line}`,
      }}>
        <div/>
        {_days.map((d, i) => (
          <div key={i} style={{
            padding: '10px 14px',
            borderLeft: i === 0 ? 'none' : `1px solid ${MMS.line2}`,
            display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            <Eb color={MMS.ink3}>{d.name}</Eb>
            <div style={{
              fontFamily: MMS.display, fontSize: 22, lineHeight: 1,
              fontWeight: 400, color: i === todayIdx ? MMS.ink : MMS.ink2,
              letterSpacing: -0.5,
              display: 'flex', alignItems: 'center', gap: 6,
            }}>
              {d.date}
              {i === todayIdx && <span style={{
                width: 4, height: 4, borderRadius: '50%',
                background: MMS.coral, display: 'inline-block',
              }}/>}
            </div>
          </div>
        ))}
      </div>

      {/* Body */}
      <div style={{ position: 'relative', height: height - headerH }}>
        {/* Hour gutter */}
        <div style={{
          position: 'absolute', top: 0, left: 0, bottom: 0, width: gutterW,
          borderRight: `1px solid ${MMS.line2}`,
        }}>
          {_hours.map((h, i) => (
            <div key={i} style={{
              height: rowH, padding: '4px 10px 0 0', textAlign: 'right',
              fontFamily: MMS.mono, fontSize: 10,
              color: MMS.ink4, letterSpacing: 0.5,
            }}>{h}</div>
          ))}
        </div>

        {/* Faint hour rules (every other) */}
        {_hours.map((_, i) => (
          <div key={i} style={{
            position: 'absolute', left: gutterW, right: 0,
            top: i * rowH, height: 1,
            background: i % 2 === 0 ? MMS.line2 : 'transparent',
          }}/>
        ))}
        {/* Day column dividers */}
        {Array.from({ length: _days.length - 1 }).map((_, i) => (
          <div key={i} style={{
            position: 'absolute', left: gutterW + (i + 1) * colW,
            top: 0, bottom: 0, width: 1, background: MMS.line2,
          }}/>
        ))}

        {/* Today vertical rule */}
        {todayIdx != null && (
          <div style={{
            position: 'absolute', left: gutterW + todayIdx * colW,
            top: 0, bottom: 0, width: 1,
            background: MMS.ink, opacity: 0.14,
          }}/>
        )}

        {/* Slots */}
        {slots.map((p, idx) => {
          const left = gutterW + p.day * colW + 8;
          const top = p.hour * rowH + 3;
          const w = colW - 16;
          const h = (p.mins / 60) * rowH - 6;
          const sel = p.selected;
          const ghost = p.ghost;
          const tone = p.tone;
          const toneColor = tone && { coral: MMS.coral, slate: MMS.slate, moss: MMS.moss, ochre: MMS.ochre }[tone];
          const bg = sel ? MMS.ink
            : ghost ? 'transparent'
            : toneColor ? `color-mix(in oklch, ${toneColor} 8%, ${MMS.card})`
            : MMS.card;
          const borderColor = sel ? MMS.ink
            : ghost ? MMS.line
            : toneColor ? toneColor
            : MMS.line;
          const fg = sel ? MMS.card : toneColor || MMS.ink;
          return (
            <div key={idx} style={{
              position: 'absolute', left, top, width: w, height: h,
              background: bg,
              border: `${ghost || p.dashed ? '1px dashed' : '1px solid'} ${borderColor}`,
              borderRadius: 4,
              padding: '0 8px',
              color: fg,
              display: 'flex', alignItems: 'center', gap: 8,
              boxShadow: sel ? `0 1px 0 ${MMS.ink}` : 'none',
              overflow: 'hidden',
              opacity: ghost ? 0.7 : 1,
            }}>
              <div style={{
                fontFamily: MMS.sans, fontSize: 12, fontWeight: 500,
                color: fg, letterSpacing: -0.1, whiteSpace: 'nowrap',
              }}>{p.label}</div>
              {p.label2 !== '' && (
                <div style={{
                  fontFamily: MMS.mono, fontSize: 10,
                  color: sel ? MMS.line : MMS.ink3,
                  letterSpacing: 0.4, marginLeft: 'auto', whiteSpace: 'nowrap',
                }}>{p.label2 || (sel ? 'selected' : '30m')}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Week heading block with nav buttons
function MWeekHead({ week = 'April', range = '20–26', right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 18 }}>
      <div>
        <Eb color={MMS.ink3}>Week of</Eb>
        <div style={{
          fontFamily: MMS.display, fontSize: 34, fontWeight: 400,
          lineHeight: 1.05, letterSpacing: -1, color: MMS.ink,
        }}>
          {week} <span style={{ color: MMS.ink3 }}>{range}</span>
        </div>
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', gap: 6, alignItems: 'center' }}>
        {right || (
          <>
            <MBtn size="sm" ghost>←</MBtn>
            <MBtn size="sm">Today</MBtn>
            <MBtn size="sm" ghost>→</MBtn>
          </>
        )}
      </div>
    </div>
  );
}

// Proposal summary row ("4 proposals · 1 selected")
function MSummary({ dot = MMS.ink, lead, trail }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 20, paddingBottom: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: dot }}/>
        <div style={{ fontSize: 13, color: MMS.ink2, letterSpacing: -0.1 }}>{lead}</div>
      </div>
      {trail && (
        <div style={{ fontSize: 13, color: MMS.ink3, letterSpacing: -0.1 }}>{trail}</div>
      )}
    </div>
  );
}

// Footer ticket strip — reusable for booking confirmations
function MFooterStrip({ fields, actions }) {
  return (
    <div style={{
      border: `1px solid ${MMS.line}`,
      borderRadius: 6, background: MMS.card,
      padding: '18px 22px',
      display: 'flex', alignItems: 'center', gap: 24,
    }}>
      {fields.map((f, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div style={{ width: 1, height: 48, background: MMS.line }}/>}
          <div style={{ minWidth: f.minWidth }}>
            <Eb color={MMS.ink3}>{f.label}</Eb>
            <div style={{
              fontFamily: f.display ? MMS.display : MMS.sans,
              fontSize: f.display ? 22 : 14,
              fontWeight: f.display ? 400 : 500,
              letterSpacing: f.display ? -0.5 : -0.1,
              lineHeight: f.display ? 1.1 : 1.3,
              marginTop: 4,
            }}>{f.value}</div>
            {f.sub && (
              <div style={{ fontSize: 13, color: MMS.ink2, marginTop: 2, letterSpacing: -0.1 }}>
                {f.sub}
              </div>
            )}
          </div>
        </React.Fragment>
      ))}
      {actions && (
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>{actions}</div>
      )}
    </div>
  );
}

// Generic centered card container — used for auth, onboarding, confirmed, empty
function MCenterCard({ width = 440, children, padded = true, style = {} }) {
  return (
    <div style={{
      width, background: MMS.card,
      border: `1px solid ${MMS.line}`,
      borderRadius: 8,
      boxShadow: MMS.cardShadow,
      padding: padded ? '36px 36px' : 0,
      ...style,
    }}>{children}</div>
  );
}

// Centered layout wrapper (used for auth, empty-state, confirmed)
function MStage({ children, bg = MMS.paper, style = {} }) {
  return (
    <div style={{
      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: bg, minHeight: 0, padding: 24, ...style,
    }}>{children}</div>
  );
}

// ─── Generic card + section labels (used all over admin) ─────

function MCard({ children, style = {}, padded = true }) {
  return (
    <div style={{
      background: MMS.card,
      border: `1px solid ${MMS.line}`,
      borderRadius: 8,
      boxShadow: MMS.cardShadow,
      padding: padded ? 24 : 0,
      ...style,
    }}>{children}</div>
  );
}

function MSectionHead({ title, eyebrow, right }) {
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 14, marginBottom: 16 }}>
      <div>
        {eyebrow && <Eb color={MMS.ink3}>{eyebrow}</Eb>}
        <div style={{
          fontFamily: MMS.display, fontSize: 26, fontWeight: 400,
          lineHeight: 1.1, letterSpacing: -0.8, color: MMS.ink,
          marginTop: 2,
        }}>{title}</div>
      </div>
      {right && <div style={{ marginLeft: 'auto' }}>{right}</div>}
    </div>
  );
}

// ─── Admin side-nav ──────────────────────────────────────────

function MSideNav({ active = 'Dashboard', items }) {
  const _items = items || [
    'Dashboard', 'Event types', 'Availability', 'Integrations', 'Settings',
  ];
  return (
    <div style={{
      width: 200,
      background: MMS.card,
      border: `1px solid ${MMS.line}`,
      borderRadius: 8, boxShadow: MMS.cardShadow,
      padding: '20px 0',
      display: 'flex', flexDirection: 'column', gap: 2,
      alignSelf: 'flex-start',
    }}>
      <div style={{ padding: '0 20px 14px' }}>
        <Eb color={MMS.ink3}>Workspace</Eb>
        <div style={{
          fontFamily: MMS.display, fontSize: 18, fontWeight: 400,
          letterSpacing: -0.4, marginTop: 2,
        }}>Shawn Chen</div>
      </div>
      <div style={{ height: 1, background: MMS.line, margin: '0 20px 10px' }}/>
      {_items.map(it => (
        <div key={it} style={{
          padding: '8px 20px',
          fontFamily: MMS.sans, fontSize: 13, fontWeight: 500,
          letterSpacing: -0.1,
          color: it === active ? MMS.ink : MMS.ink2,
          background: it === active ? MMS.line2 : 'transparent',
          borderLeft: `3px solid ${it === active ? MMS.ink : 'transparent'}`,
          paddingLeft: 17,
        }}>{it}</div>
      ))}
    </div>
  );
}

// ─── Mobile frame primitives ─────────────────────────────────

function MPhone({ children, style = {} }) {
  return (
    <div style={{
      width: '100%', height: '100%',
      background: MMS.paper,
      display: 'flex', flexDirection: 'column',
      fontFamily: MMS.sans, color: MMS.ink,
      overflow: 'hidden', ...style,
    }}>
      {/* Status bar */}
      <div style={{
        height: 32, padding: '0 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        fontFamily: MMS.mono, fontSize: 11, color: MMS.ink,
      }}>
        <div>9:41</div>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <span style={{ letterSpacing: 1 }}>••••</span>
          <span>5G</span>
          <span style={{
            display: 'inline-block', width: 16, height: 8,
            border: `1px solid ${MMS.ink}`, borderRadius: 2,
            position: 'relative',
          }}>
            <span style={{
              position: 'absolute', inset: 1, background: MMS.ink,
              width: 11,
            }}/>
          </span>
        </div>
      </div>
      {children}
    </div>
  );
}

// Mobile top bar — wordmark or page title, optional right actions
function MMobileBar({ title, leading, trailing }) {
  return (
    <div style={{
      padding: '8px 16px 14px',
      display: 'flex', alignItems: 'center', gap: 12,
      borderBottom: `1px solid ${MMS.line}`,
    }}>
      {leading}
      <div style={{
        fontFamily: title ? MMS.display : MMS.sans,
        fontSize: title ? 20 : 14, fontWeight: 400, letterSpacing: -0.4,
        color: MMS.ink, flex: 1,
      }}>{title || <MMark size={18}/>}</div>
      {trailing}
    </div>
  );
}

// ─── Export ──────────────────────────────────────────────────

Object.assign(window, {
  MMS,
  Eb, Tok, MBtn, MDuration, MMsg, MInput, MField, MMark,
  MTopRail, MPage, MChatCard, MBooking, MHost,
  MMCal, MWeekHead, MSummary, MFooterStrip,
  MCenterCard, MStage, MCard, MSectionHead, MSideNav,
  MPhone, MMobileBar,
});
