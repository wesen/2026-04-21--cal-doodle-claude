// Five wireframe variants — each tries a different chat↔calendar integration.

// ───────────────────────────────────────────────────────────
// V1: SIDEBAR CHAT + LIVE HIGHLIGHTED CALENDAR
// Classic booking layout; chat replaces the profile panel.
// Chat output paints translucent blocks on the calendar.
// ───────────────────────────────────────────────────────────
function V1() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      {/* left chat rail */}
      <div style={{ width: 260, borderRight: `1.5px solid ${WF.ink}`, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size={30}/>
          <div>
            <Hand size={11} color={WF.ink3}>booking with</Hand>
            <Hand size={13} style={{ fontWeight: 600 }}>shawn</Hand>
          </div>
        </div>
        <Hand size={15} style={{ fontWeight: 600, lineHeight: 1.2 }}>30-min chat</Hand>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Pill label="15m"/>
          <Pill label="30m" active/>
          <Pill label="45m"/>
        </div>
        <div style={{ height: 1, background: WF.grid, margin: '4px 0' }}/>
        <Mono size={10}>ask in plain english</Mono>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1, overflow: 'hidden' }}>
          <Bubble from="user">free fridays after 5, sat before dinner</Bubble>
          <Bubble from="bot">found <b>4 slots</b>. highlighted →</Bubble>
          <Bubble from="bot" style={{ background: '#fff' }}>
            <Chip active>Fri 5–5:30</Chip>{' '}
            <Chip active>Fri 6–6:30</Chip>{' '}
            <Chip active>Sat 11–11:30</Chip>{' '}
            <Chip active>Sat 3–3:30</Chip>
          </Bubble>
        </div>
        <ChatInput placeholder="try: mornings only"/>
      </div>
      {/* calendar */}
      <div style={{ flex: 1, padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Hand size={14} style={{ fontWeight: 600 }}>April 2026</Hand>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <Mono>‹ today ›</Mono>
            <Mono>week view</Mono>
          </div>
        </div>
        <CalGrid width={600} height={380} highlights={[
          { day: 5, startHour: 17, endHour: 18.5, label: 'Fri · 2 slots' },
          { day: 6, startHour: 11, endHour: 12, label: 'Sat AM' },
          { day: 6, startHour: 15, endHour: 16, label: 'Sat PM' },
          { day: 1, startHour: 14, endHour: 15, label: 'booked', color: 'rgba(0,0,0,0.08)', borderColor: WF.ink3 },
        ]}/>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// V2: COMMAND BAR (bottom)
// Minimal, calendar-first. Natural language is a power-user
// command bar that expands upward.
// ───────────────────────────────────────────────────────────
function V2() {
  return (
    <div style={{ height: '100%', background: WF.paper, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
      {/* top */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={28}/>
          <Hand size={13} style={{ fontWeight: 600 }}>book · shawn / 30-min chat</Hand>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Pill label="15m"/><Pill label="30m" active/><Pill label="60m"/>
        </div>
      </div>
      {/* calendar fills */}
      <CalGrid width={820} height={360} highlights={[
        { day: 5, startHour: 17, endHour: 17.5, label: '5:00' },
        { day: 5, startHour: 18, endHour: 18.5, label: '6:00' },
        { day: 6, startHour: 11, endHour: 11.5, label: '11:00' },
        { day: 6, startHour: 15, endHour: 15.5, label: '3:00' },
      ]}/>
      {/* bottom command bar */}
      <div style={{ border: `2px solid ${WF.ink}`, borderRadius: 10, padding: 10, background: '#fff', boxShadow: '4px 4px 0 rgba(0,0,0,0.08)' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
          <Mono size={11} color={WF.accent2}>⌘K</Mono>
          <Hand size={12} color={WF.ink2}>"fridays after 5 + sat before dinner"</Hand>
          <div style={{ flex: 1 }}/>
          <Mono size={10}>press ↵</Mono>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <Chip active>Fri 5:00</Chip>
          <Chip active>Fri 6:00</Chip>
          <Chip active>Sat 11:00</Chip>
          <Chip active>Sat 3:00</Chip>
          <Chip>+ 3 more</Chip>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// V3: SPLIT — CHAT LEFT, LIVE PREVIEW RIGHT
// Equal-weight split. Chat drives proposals as a list; calendar
// on the right reflects them as staged blocks.
// ───────────────────────────────────────────────────────────
function V3() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <div style={{ flex: '0 0 46%', padding: 16, display: 'flex', flexDirection: 'column', gap: 10, borderRight: `1.5px dashed ${WF.ink}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size={28}/>
          <Hand size={13} style={{ fontWeight: 600 }}>chat a time with shawn</Hand>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1, overflowY: 'hidden' }}>
          <Bubble from="bot">hey! when works for you?</Bubble>
          <Bubble from="user">fridays after 5 or sat before dinner, 30 mins</Bubble>
          <Bubble from="bot">got it. here's what I can offer →</Bubble>
          <SBox style={{ padding: 10, background: '#fff' }}>
            <Mono size={10}>proposed blocks · click to pick</Mono>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 6 }}>
              {[
                ['Fri Apr 24', '5:00 – 5:30 PM', true],
                ['Fri Apr 24', '6:00 – 6:30 PM', false],
                ['Sat Apr 25', '11:00 – 11:30 AM', false],
                ['Sat Apr 25', '3:00 – 3:30 PM', true],
              ].map(([d,t,a],i) => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  border: `1.5px ${a ? 'solid' : 'dashed'} ${a ? WF.accent : WF.ink3}`,
                  background: a ? 'rgba(255,90,60,0.08)' : 'transparent',
                  borderRadius: 6, padding: '5px 8px',
                }}>
                  <span style={{
                    width: 12, height: 12, borderRadius: 3,
                    border: `1.5px solid ${a ? WF.accent : WF.ink3}`,
                    background: a ? WF.accent : 'transparent',
                  }}/>
                  <Hand size={12} style={{ flex: 1 }}>{d}</Hand>
                  <Mono size={11} color={a ? WF.accent : WF.ink2}>{t}</Mono>
                </div>
              ))}
            </div>
          </SBox>
          <Bubble from="user">actually just fri please</Bubble>
        </div>
        <ChatInput placeholder="say anything..."/>
      </div>
      <div style={{ flex: 1, padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Hand size={12} color={WF.ink3}>live preview · apr 19–25</Hand>
          <Mono size={10}>2 picked</Mono>
        </div>
        <CalGrid width={440} height={400} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '✓ 5:00' },
          { day: 5, startHour: 18, endHour: 18.5, label: '6:00', dashed: true },
          { day: 6, startHour: 11, endHour: 11.5, label: '11:00', dashed: true },
          { day: 6, startHour: 15, endHour: 15.5, label: '✓ 3:00' },
        ]}/>
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// V4: CHAT-FIRST / CONVERSATION TAKEOVER
// Chat is the primary surface; calendar is a secondary confirm.
// Bot returns rich time-cards; a "see calendar" button reveals grid.
// ───────────────────────────────────────────────────────────
function V4() {
  return (
    <div style={{ height: '100%', background: WF.paper, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '14px 20px', borderBottom: `1.5px solid ${WF.ink}`, display: 'flex', alignItems: 'center', gap: 10 }}>
        <Avatar size={30}/>
        <div>
          <Hand size={13} style={{ fontWeight: 600 }}>book with shawn · 30-min</Hand>
          <Mono size={10}>zoom · pdt</Mono>
        </div>
        <div style={{ flex: 1 }}/>
        <SBox style={{ padding: '4px 10px', background: '#fff' }}>
          <Mono size={10}>📅 see calendar</Mono>
        </SBox>
      </div>
      <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560, margin: '0 auto', width: '100%' }}>
        <Bubble from="bot">Hey 👋 when's good for you? Try natural language — <i>"fridays after 5", "mornings next week"</i>, etc.</Bubble>
        <Bubble from="user">I'm free fridays after 5 and saturdays before dinner</Bubble>
        <Bubble from="bot">Nice. Cross-referenced shawn's calendar — here's what lines up:</Bubble>
        {/* rich card */}
        <SBox style={{ padding: 12, background: '#fff', boxShadow: '3px 3px 0 rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <Hand size={12} style={{ fontWeight: 600 }}>4 proposals</Hand>
            <Mono size={10}>all 30-min</Mono>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            {[['Fri','Apr 24','5:00 PM'],['Fri','Apr 24','6:00 PM'],['Sat','Apr 25','11:00 AM'],['Sat','Apr 25','3:00 PM']].map((s,i)=>(
              <div key={i} style={{ border: `1.5px solid ${i===0?WF.accent:WF.ink}`, borderRadius: 6, padding: 8, background: i===0?'rgba(255,90,60,0.08)':'#fff' }}>
                <Mono size={10} color={WF.ink3}>{s[0]} · {s[1]}</Mono>
                <Hand size={14} style={{ fontWeight: 600, marginTop: 2 }}>{s[2]}</Hand>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
            <SBox style={{ padding: '4px 10px', background: WF.ink }}><Hand size={11} color="#fff">book Fri 5:00</Hand></SBox>
            <SBox style={{ padding: '4px 10px' }}><Hand size={11}>other options</Hand></SBox>
          </div>
        </SBox>
        <Bubble from="bot">Or tell me more — <i>"earlier? later? only one day?"</i></Bubble>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder="refine your availability..." />
      </div>
    </div>
  );
}

// ───────────────────────────────────────────────────────────
// V5: CALENDAR-FIRST, CHAT AS FLOATING HELPER
// Calendar owns the viewport. A small floating chat pill
// bottom-right expands when tapped. For users who just want
// to click a slot; chat is a shortcut.
// ───────────────────────────────────────────────────────────
function V5() {
  return (
    <div style={{ height: '100%', background: WF.paper, position: 'relative', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Avatar size={32}/>
          <div>
            <Hand size={13} style={{ fontWeight: 600 }}>30-min with shawn</Hand>
            <Mono size={10}>pick a time that works →</Mono>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <Pill label="15m"/><Pill label="30m" active/><Pill label="45m"/>
        </div>
      </div>
      <CalGrid width={820} height={380} highlights={[
        { day: 0, startHour: 10, endHour: 10.5, label: '', color: 'rgba(43,108,255,0.08)', borderColor: WF.accent2 },
        { day: 2, startHour: 14, endHour: 14.5, label: '', color: 'rgba(43,108,255,0.08)', borderColor: WF.accent2 },
        { day: 3, startHour: 11, endHour: 11.5, label: '', color: 'rgba(43,108,255,0.08)', borderColor: WF.accent2 },
        { day: 5, startHour: 17, endHour: 17.5, label: '', color: 'rgba(43,108,255,0.08)', borderColor: WF.accent2 },
      ]}/>
      {/* floating chat bubble */}
      <div style={{ position: 'absolute', right: 20, bottom: 20, width: 280 }}>
        <SBox style={{ background: '#fff', padding: 12, boxShadow: '4px 4px 0 rgba(0,0,0,0.1)' }} thick>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
            <Hand size={11} style={{ fontWeight: 600 }}>✨ find times faster</Hand>
            <Mono size={10}>✕</Mono>
          </div>
          <Hand size={11} color={WF.ink2} style={{ marginBottom: 8 }}>describe when you're free, I'll narrow down</Hand>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
            <Chip>evenings</Chip>
            <Chip>weekends</Chip>
            <Chip>next week</Chip>
          </div>
          <ChatInput placeholder='"fri after 5, sat before 6"' />
        </SBox>
      </div>
    </div>
  );
}

Object.assign(window, { V1, V2, V3, V4, V5 });
