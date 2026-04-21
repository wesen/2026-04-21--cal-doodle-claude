// MVP screens for V1 (Sidebar chat + week calendar)
// Each Screen is sized to fit in an 900x560 artboard by default.

// Shared sidebar for booking screens
function Sidebar({ children, meetingType = '30m', showMini = true }) {
  return (
    <div style={{ width: 240, borderRight: `1.5px solid ${WF.ink}`, padding: 14, display: 'flex', flexDirection: 'column', gap: 10, height: '100%', boxSizing: 'border-box' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <Avatar size={30}/>
        <div>
          <Hand size={11} color={WF.ink3}>booking with</Hand>
          <Hand size={13} style={{ fontWeight: 600 }}>shawn chen</Hand>
        </div>
      </div>
      <Hand size={15} style={{ fontWeight: 600, lineHeight: 1.2 }}>quick chat</Hand>
      <Hand size={11} color={WF.ink2}>pick the shortest slot that works — let's be efficient ✌️</Hand>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <Pill label="15m" active={meetingType==='15m'}/>
        <Pill label="30m" active={meetingType==='30m'}/>
        <Pill label="45m" active={meetingType==='45m'}/>
      </div>
      <Mono size={10}>📍 zoom  ·  🌐 PDT</Mono>
      <div style={{ height: 1, background: WF.grid, margin: '4px 0' }}/>
      {children}
    </div>
  );
}

// Shared calendar header
function CalHeader({ label = 'April 2026', overlay = false }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <SBox style={{ padding: '3px 10px' }}><Mono size={10}>today</Mono></SBox>
        <Mono size={12}>‹ › </Mono>
        <Hand size={14} style={{ fontWeight: 600 }}>{label}</Hand>
      </div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Mono size={10}>week ▾</Mono>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ width: 22, height: 12, borderRadius: 999, background: overlay ? WF.accent : WF.ink3, position: 'relative' }}>
            <span style={{ position: 'absolute', top: 1, left: overlay ? 11 : 1, width: 10, height: 10, background: '#fff', borderRadius: '50%' }}/>
          </span>
          <Mono size={10}>overlay my cal</Mono>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Entry / empty state
// ────────────────────────────────────────────
function S_Entry() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <Mono size={10}>ask in plain english</Mono>
        <Bubble from="bot">hey! describe when you're free — or just click a slot →</Bubble>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
          <Chip>evenings</Chip>
          <Chip>weekends</Chip>
          <Chip>mornings next wk</Chip>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder='"fri after 5 + sat morning"'/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14 }}>
        <CalHeader/>
        <CalGrid width={620} height={420}/>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Chat parsing (thinking)
// ────────────────────────────────────────────
function S_Parsing() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">free fridays after 5 and saturdays before dinner</Bubble>
          <Bubble from="bot" style={{ opacity: 0.85 }}>
            <span style={{ display: 'inline-flex', gap: 3, alignItems: 'center' }}>
              thinking
              <span style={{ display: 'inline-flex', gap: 2 }}>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: WF.ink }}/>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: WF.ink }}/>
                <span style={{ width: 4, height: 4, borderRadius: '50%', background: WF.ink }}/>
              </span>
            </span>
          </Bubble>
          <Mono size={9} color={WF.ink3}>parsing: "fridays ≥5pm" "saturdays &lt;18:00"</Mono>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder=""/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14, position: 'relative' }}>
        <CalHeader/>
        <div style={{ filter: 'grayscale(0.4) opacity(0.6)' }}>
          <CalGrid width={620} height={420}/>
        </div>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', pointerEvents: 'none' }}>
          <SBox style={{ padding: '8px 14px', background: '#fff', boxShadow: '3px 3px 0 rgba(0,0,0,0.1)' }} thick>
            <Hand size={12}>✦ finding times...</Hand>
          </SBox>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Proposals applied
// ────────────────────────────────────────────
function S_Proposals() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">free fridays after 5 and saturdays before dinner</Bubble>
          <Bubble from="bot">found <b>4 slots</b>. highlighted →</Bubble>
          <Bubble from="bot" style={{ background: '#fff' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              <Chip active>Fri 5:00</Chip>
              <Chip active>Fri 6:00</Chip>
              <Chip active>Sat 11:00</Chip>
              <Chip active>Sat 3:00</Chip>
            </div>
          </Bubble>
          <Bubble from="bot">want to narrow down?</Bubble>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder='"just fridays"'/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14 }}>
        <CalHeader/>
        <CalGrid width={620} height={420} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '5:00' },
          { day: 5, startHour: 18, endHour: 18.5, label: '6:00' },
          { day: 6, startHour: 11, endHour: 11.5, label: '11:00' },
          { day: 6, startHour: 15, endHour: 15.5, label: '3:00' },
        ]}/>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Slot selected (popover)
// ────────────────────────────────────────────
function S_SlotPicked() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper, position: 'relative' }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">free fridays after 5 and sat before dinner</Bubble>
          <Bubble from="bot">4 slots highlighted →</Bubble>
          <Bubble from="bot" style={{ background: '#fff' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
              <Chip active>Fri 5:00 ✓</Chip>
              <Chip>Fri 6:00</Chip>
              <Chip>Sat 11:00</Chip>
              <Chip>Sat 3:00</Chip>
            </div>
          </Bubble>
          <Mono size={10} color={WF.ink3}>→ confirm on the right</Mono>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder="..."/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14, position: 'relative' }}>
        <CalHeader/>
        <CalGrid width={620} height={420} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '✓ picked', color: 'rgba(255,90,60,0.25)' },
          { day: 5, startHour: 18, endHour: 18.5, label: '6:00', dashed: true },
          { day: 6, startHour: 11, endHour: 11.5, label: '11:00', dashed: true },
          { day: 6, startHour: 15, endHour: 15.5, label: '3:00', dashed: true },
        ]}/>
        {/* popover */}
        <div style={{ position: 'absolute', left: 330, top: 260, width: 240 }}>
          <SBox thick style={{ background: '#fff', padding: 12, boxShadow: '4px 4px 0 rgba(0,0,0,0.12)' }}>
            <Hand size={13} style={{ fontWeight: 600 }}>Fri · Apr 24 · 5:00 – 5:30 PM</Hand>
            <Mono size={10} color={WF.ink2} style={{ marginTop: 2 }}>30-min · zoom · PDT</Mono>
            <div style={{ height: 1, background: WF.grid, margin: '8px 0' }}/>
            <Hand size={11} color={WF.ink2}>continue to confirm with your details →</Hand>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              <SBox style={{ padding: '4px 10px', background: WF.ink, flex: 1, textAlign: 'center' }}>
                <Hand size={11} color="#fff">continue</Hand>
              </SBox>
              <SBox style={{ padding: '4px 10px' }}>
                <Hand size={11}>back</Hand>
              </SBox>
            </div>
          </SBox>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Details form
// ────────────────────────────────────────────
function S_Details() {
  const Field = ({ label, value, placeholder, h = 32 }) => (
    <div>
      <Mono size={10} color={WF.ink2}>{label}</Mono>
      <div style={{ marginTop: 3, border: `1.5px solid ${WF.ink}`, borderRadius: 6, padding: '6px 10px', height: h, background: '#fff' }}>
        <Hand size={12} color={value ? WF.ink : WF.ink3}>{value || placeholder}</Hand>
      </div>
    </div>
  );
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <Mono size={10} color={WF.ink2}>step 2 of 2</Mono>
        <SBox style={{ padding: 10, background: '#fff' }}>
          <Hand size={12} style={{ fontWeight: 600 }}>Fri · Apr 24</Hand>
          <Mono size={10} color={WF.ink2}>5:00 – 5:30 PM · PDT</Mono>
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            <Mono size={10} color={WF.accent}>✎ change</Mono>
          </div>
        </SBox>
        <div style={{ flex: 1 }}/>
        <Mono size={9} color={WF.ink3}>locked in for 10 min</Mono>
      </Sidebar>
      <div style={{ flex: 1, padding: 24, display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 520 }}>
        <Hand size={18} style={{ fontWeight: 600 }}>your details</Hand>
        <Hand size={12} color={WF.ink2}>who's coming? we'll send a calendar invite.</Hand>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
          <Field label="name *" value="Alex Rivera"/>
          <Field label="email *" value="alex@acme.io"/>
        </div>
        <Field label="what's this about?" placeholder="one sentence, so shawn knows the context"/>
        <div>
          <Mono size={10} color={WF.ink2}>notes</Mono>
          <div style={{ marginTop: 3, border: `1.5px solid ${WF.ink}`, borderRadius: 6, padding: 10, height: 80, background: '#fff' }}>
            <Hand size={12} color={WF.ink3}>optional...</Hand>
          </div>
        </div>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <span style={{ width: 14, height: 14, border: `1.5px solid ${WF.ink}`, borderRadius: 3, background: WF.accent, display: 'inline-block' }}/>
          <Hand size={11}>add to my google calendar</Hand>
        </label>
        <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
          <SBox thick style={{ padding: '8px 20px', background: WF.ink }}>
            <Hand size={13} color="#fff">confirm booking</Hand>
          </SBox>
          <SBox style={{ padding: '8px 14px' }}>
            <Hand size={13}>back</Hand>
          </SBox>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Conflict / overlay on
// ────────────────────────────────────────────
function S_Conflict() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">fri 5pm works best</Bubble>
          <Bubble from="bot" style={{ background: 'rgba(255,90,60,0.15)', border: `1.5px solid ${WF.accent}` }}>
            ⚠ your calendar shows a conflict at fri 5 — suggest <b>fri 6pm</b> or <b>sat 11am</b>?
          </Bubble>
          <div style={{ display: 'flex', gap: 4 }}>
            <SBox style={{ padding: '3px 8px', background: WF.accent }}>
              <Hand size={11} color="#fff">move to 6pm</Hand>
            </SBox>
            <SBox style={{ padding: '3px 8px' }}>
              <Hand size={11}>keep 5pm anyway</Hand>
            </SBox>
          </div>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder="..."/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14 }}>
        <CalHeader overlay/>
        <CalGrid width={620} height={420} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '⚠ you busy', color: 'rgba(255,90,60,0.2)', borderColor: WF.accent },
          { day: 5, startHour: 18, endHour: 18.5, label: '6:00 ok', color: 'rgba(43,108,255,0.1)', borderColor: WF.accent2 },
          { day: 6, startHour: 11, endHour: 11.5, label: '11:00', color: 'rgba(43,108,255,0.1)', borderColor: WF.accent2 },
          { day: 2, startHour: 14, endHour: 15.5, label: 'your mtg', color: 'rgba(0,0,0,0.08)', borderColor: WF.ink3 },
          { day: 3, startHour: 10, endHour: 11, label: 'your mtg', color: 'rgba(0,0,0,0.08)', borderColor: WF.ink3 },
        ]}/>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Refinement / follow-up
// ────────────────────────────────────────────
function S_Refine() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">fri after 5 + sat before dinner</Bubble>
          <Bubble from="bot">4 slots →</Bubble>
          <Bubble from="user">actually just fridays please</Bubble>
          <Bubble from="bot">narrowed to <b>2</b> →</Bubble>
          <Bubble from="bot" style={{ background: '#fff' }}>
            <Chip active>Fri 5:00</Chip>{' '}
            <Chip active>Fri 6:00</Chip>
          </Bubble>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder='"earlier?"'/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14 }}>
        <CalHeader/>
        <CalGrid width={620} height={420} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '5:00' },
          { day: 5, startHour: 18, endHour: 18.5, label: '6:00' },
          { day: 6, startHour: 11, endHour: 11.5, label: 'dropped', color: 'transparent', borderColor: WF.ink3, dashed: true },
          { day: 6, startHour: 15, endHour: 15.5, label: 'dropped', color: 'transparent', borderColor: WF.ink3, dashed: true },
        ]}/>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: Confirmed
// ────────────────────────────────────────────
function S_Confirmed() {
  return (
    <div style={{ height: '100%', background: WF.paper, display: 'grid', placeItems: 'center', padding: 30 }}>
      <div style={{ maxWidth: 440, textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
        <SBox thick style={{ width: 60, height: 60, display: 'grid', placeItems: 'center', background: WF.accent }}>
          <Hand size={28} color="#fff" style={{ fontWeight: 700 }}>✓</Hand>
        </SBox>
        <Hand size={22} style={{ fontWeight: 600 }}>you're booked!</Hand>
        <Hand size={13} color={WF.ink2}>calendar invite sent to <b>alex@acme.io</b></Hand>
        <SBox style={{ padding: 14, background: '#fff', width: '100%' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <div style={{ width: 48, textAlign: 'center' }}>
              <Mono size={9} color={WF.accent}>FRI</Mono>
              <Hand size={22} style={{ fontWeight: 700, lineHeight: 1 }}>24</Hand>
              <Mono size={9} color={WF.ink3}>APR</Mono>
            </div>
            <div style={{ textAlign: 'left', flex: 1 }}>
              <Hand size={13} style={{ fontWeight: 600 }}>30-min chat with shawn</Hand>
              <Mono size={10} color={WF.ink2}>5:00 – 5:30 PM PDT · zoom</Mono>
            </div>
          </div>
        </SBox>
        <div style={{ display: 'flex', gap: 8 }}>
          <SBox style={{ padding: '6px 12px', background: '#fff' }}>
            <Hand size={11}>📅 add to calendar</Hand>
          </SBox>
          <SBox style={{ padding: '6px 12px', background: '#fff' }}>
            <Hand size={11}>↻ reschedule</Hand>
          </SBox>
          <SBox style={{ padding: '6px 12px', background: '#fff' }}>
            <Hand size={11}>✕ cancel</Hand>
          </SBox>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// Screen: No availability
// ────────────────────────────────────────────
function S_Empty() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      <Sidebar>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Bubble from="user">weekday mornings before 8am</Bubble>
          <Bubble from="bot" style={{ background: 'rgba(0,0,0,0.04)' }}>
            no openings that match 😕 shawn's earliest is <b>9am</b>.
          </Bubble>
          <Bubble from="bot">try one of these?</Bubble>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            <Chip>wed 9am</Chip>
            <Chip>thu 9am</Chip>
            <Chip>fri 9:30</Chip>
          </div>
        </div>
        <div style={{ flex: 1 }}/>
        <ChatInput placeholder="try again..."/>
      </Sidebar>
      <div style={{ flex: 1, padding: 14, position: 'relative' }}>
        <CalHeader/>
        <CalGrid width={620} height={420} dim/>
        <div style={{ position: 'absolute', top: 180, left: '40%', textAlign: 'center' }}>
          <Hand size={16} color={WF.ink3}>no slots match</Hand>
          <Mono size={10} color={WF.ink3}>— try broader times —</Mono>
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// OWNER screens
// ────────────────────────────────────────────
function S_Signup() {
  const F = ({ label, value, placeholder }) => (
    <div style={{ marginBottom: 10 }}>
      <Mono size={10} color={WF.ink2}>{label}</Mono>
      <div style={{ marginTop: 3, border: `1.5px solid ${WF.ink}`, borderRadius: 6, padding: '7px 10px', background: '#fff' }}>
        <Hand size={12} color={value ? WF.ink : WF.ink3}>{value || placeholder}</Hand>
      </div>
    </div>
  );
  return (
    <div style={{ height: '100%', background: WF.paper, display: 'grid', placeItems: 'center', padding: 30 }}>
      <SBox thick style={{ width: 360, background: '#fff', padding: 24, boxShadow: '4px 4px 0 rgba(0,0,0,0.1)' }}>
        <Hand size={20} style={{ fontWeight: 600, marginBottom: 4 }}>create your booking page</Hand>
        <Hand size={11} color={WF.ink2} style={{ marginBottom: 14 }}>60 seconds. no credit card.</Hand>
        <F label="your name" value="Shawn Chen"/>
        <F label="email" value="shawn@acme.io"/>
        <F label="pick a handle" placeholder="cal.me/ your-handle"/>
        <F label="password" placeholder="••••••••"/>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '4px 0 14px' }}>
          <span style={{ width: 12, height: 12, border: `1.5px solid ${WF.ink}`, background: WF.accent, borderRadius: 2 }}/>
          <Hand size={10} color={WF.ink2}>connect google calendar (recommended)</Hand>
        </div>
        <SBox thick style={{ background: WF.ink, padding: 10, textAlign: 'center' }}>
          <Hand size={13} color="#fff" style={{ fontWeight: 600 }}>create account →</Hand>
        </SBox>
        <div style={{ textAlign: 'center', margin: '10px 0' }}>
          <Mono size={9} color={WF.ink3}>— or —</Mono>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <SBox style={{ flex: 1, padding: '6px', textAlign: 'center', background: '#fff' }}>
            <Hand size={11}>G · google</Hand>
          </SBox>
          <SBox style={{ flex: 1, padding: '6px', textAlign: 'center', background: '#fff' }}>
            <Hand size={11}>⌘ apple</Hand>
          </SBox>
        </div>
        <Hand size={10} color={WF.ink2} style={{ textAlign: 'center', marginTop: 14 }}>
          already have an account? <span style={{ color: WF.accent }}>log in</span>
        </Hand>
      </SBox>
    </div>
  );
}

function S_Login() {
  return (
    <div style={{ height: '100%', background: WF.paper, display: 'grid', placeItems: 'center', padding: 30 }}>
      <SBox thick style={{ width: 340, background: '#fff', padding: 24, boxShadow: '4px 4px 0 rgba(0,0,0,0.1)' }}>
        <Hand size={20} style={{ fontWeight: 600, marginBottom: 14 }}>welcome back</Hand>
        <Mono size={10} color={WF.ink2}>email</Mono>
        <div style={{ marginTop: 3, border: `1.5px solid ${WF.ink}`, borderRadius: 6, padding: '7px 10px', background: '#fff', marginBottom: 10 }}>
          <Hand size={12}>shawn@acme.io</Hand>
        </div>
        <Mono size={10} color={WF.ink2}>password</Mono>
        <div style={{ marginTop: 3, border: `1.5px solid ${WF.ink}`, borderRadius: 6, padding: '7px 10px', background: '#fff', marginBottom: 14 }}>
          <Hand size={12} color={WF.ink3}>••••••••</Hand>
        </div>
        <SBox thick style={{ background: WF.ink, padding: 10, textAlign: 'center', marginBottom: 10 }}>
          <Hand size={13} color="#fff" style={{ fontWeight: 600 }}>log in</Hand>
        </SBox>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Hand size={10} color={WF.accent}>forgot password?</Hand>
          <Hand size={10} color={WF.ink2}>sign up →</Hand>
        </div>
      </SBox>
    </div>
  );
}

function S_Onboarding() {
  return (
    <div style={{ height: '100%', background: WF.paper, padding: 30, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Hand size={22} style={{ fontWeight: 600 }}>set your hours</Hand>
        <Mono size={11} color={WF.ink2}>step 2 of 3 · ◼◼◻</Mono>
      </div>
      <Hand size={12} color={WF.ink2}>when are you generally available? you can override anytime in chat or by dragging.</Hand>
      <SBox style={{ background: '#fff', padding: 16 }}>
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i) => {
          const on = i >= 1 && i <= 5;
          return (
            <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '6px 0', borderBottom: i<6?`1px solid ${WF.grid}`:'none' }}>
              <span style={{ width: 24, height: 12, borderRadius: 999, background: on ? WF.accent : WF.ink3, position: 'relative' }}>
                <span style={{ position: 'absolute', top: 1, left: on ? 13 : 1, width: 10, height: 10, background: '#fff', borderRadius: '50%' }}/>
              </span>
              <Hand size={13} style={{ width: 50, fontWeight: 600 }}>{d}</Hand>
              {on ? (
                <>
                  <SBox style={{ padding: '3px 8px', background: '#fff' }}><Mono size={10}>9:00 AM</Mono></SBox>
                  <Hand size={11} color={WF.ink3}>→</Hand>
                  <SBox style={{ padding: '3px 8px', background: '#fff' }}><Mono size={10}>5:00 PM</Mono></SBox>
                  <Mono size={10} color={WF.accent}>+ add</Mono>
                </>
              ) : (
                <Hand size={11} color={WF.ink3}>unavailable</Hand>
              )}
            </div>
          );
        })}
      </SBox>
      <SBox style={{ background: 'rgba(255,224,102,0.3)', padding: 10 }}>
        <Hand size={11}>✨ tip: describe exceptions in chat later — "no meetings fridays in may"</Hand>
      </SBox>
      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <SBox style={{ padding: '8px 14px' }}><Hand size={12}>← back</Hand></SBox>
        <div style={{ flex: 1 }}/>
        <SBox thick style={{ padding: '8px 20px', background: WF.ink }}>
          <Hand size={12} color="#fff" style={{ fontWeight: 600 }}>continue →</Hand>
        </SBox>
      </div>
    </div>
  );
}

function S_Dashboard() {
  return (
    <div style={{ height: '100%', background: WF.paper, display: 'flex' }}>
      {/* nav */}
      <div style={{ width: 180, borderRight: `1.5px solid ${WF.ink}`, padding: 14 }}>
        <Hand size={14} style={{ fontWeight: 700, marginBottom: 12 }}>✦ simple-cal</Hand>
        {['dashboard','event types','bookings','availability','integrations','settings'].map((n,i) => (
          <div key={n} style={{
            padding: '5px 8px', borderRadius: 4, marginBottom: 2,
            background: i===0 ? WF.ink : 'transparent',
            fontFamily: WF.sans, fontSize: 12,
            color: i===0 ? '#fff' : WF.ink,
          }}>{n}</div>
        ))}
        <div style={{ height: 1, background: WF.grid, margin: '12px 0' }}/>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Avatar size={24}/>
          <Hand size={11}>shawn</Hand>
        </div>
      </div>
      <div style={{ flex: 1, padding: 20, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <Hand size={20} style={{ fontWeight: 600 }}>hey shawn 👋</Hand>
            <Hand size={12} color={WF.ink2}>you've got <b>3 bookings</b> this week</Hand>
          </div>
          <SBox style={{ padding: '6px 10px', background: '#fff' }}>
            <Mono size={10}>cal.me/shawn  📋 copy</Mono>
          </SBox>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 14 }}>
          {[['bookings', '12', 'this mo'], ['hours saved', '4.5h', 'from chat'], ['conversion', '68%', 'visits → book']].map(([a,b,c]) => (
            <SBox key={a} style={{ padding: 12, background: '#fff' }}>
              <Mono size={10} color={WF.ink3}>{a}</Mono>
              <Hand size={22} style={{ fontWeight: 700, lineHeight: 1.1, marginTop: 2 }}>{b}</Hand>
              <Mono size={9} color={WF.ink3}>{c}</Mono>
            </SBox>
          ))}
        </div>
        <Hand size={13} style={{ fontWeight: 600, marginBottom: 6 }}>upcoming</Hand>
        <SBox style={{ background: '#fff' }}>
          {[['Today', '2:00 PM', 'Alex Rivera', '30-min chat'],
            ['Tomorrow', '10:30 AM', 'Jamie K', '15-min intro'],
            ['Fri Apr 24', '5:00 PM', 'Sam Olu', '30-min chat']].map((r,i)=>(
            <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 12px', borderBottom: i<2?`1px solid ${WF.grid}`:'none', alignItems: 'center' }}>
              <div style={{ width: 70 }}><Mono size={10} color={WF.accent}>{r[0]}</Mono><Hand size={12} style={{ fontWeight: 600 }}>{r[1]}</Hand></div>
              <div style={{ flex: 1 }}><Hand size={12} style={{ fontWeight: 600 }}>{r[2]}</Hand><Mono size={10} color={WF.ink2}>{r[3]}</Mono></div>
              <Mono size={10} color={WF.ink3}>join ›</Mono>
            </div>
          ))}
        </SBox>
      </div>
    </div>
  );
}

function S_EventTypes() {
  return (
    <div style={{ height: '100%', background: WF.paper, padding: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Hand size={20} style={{ fontWeight: 600 }}>event types</Hand>
        <SBox thick style={{ padding: '6px 14px', background: WF.ink }}>
          <Hand size={12} color="#fff">+ new event type</Hand>
        </SBox>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {[
          ['15-min intro', 'cal.me/shawn/15', '8 this mo', WF.accent],
          ['30-min chat', 'cal.me/shawn/30', '12 this mo', WF.accent2],
          ['45-min deep dive', 'cal.me/shawn/45', '2 this mo', '#00a676'],
        ].map((e, i) => (
          <SBox key={i} style={{ background: '#fff', padding: 14 }}>
            <div style={{ width: 6, height: 20, background: e[3], marginBottom: 8 }}/>
            <Hand size={14} style={{ fontWeight: 600 }}>{e[0]}</Hand>
            <Mono size={10} color={WF.ink2} style={{ marginTop: 2 }}>{e[1]}</Mono>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
              <Mono size={10} color={WF.ink3}>{e[2]}</Mono>
              <Mono size={10} color={WF.accent}>edit ›</Mono>
            </div>
          </SBox>
        ))}
        <SBox dashed style={{ background: 'transparent', padding: 14, display: 'grid', placeItems: 'center', minHeight: 120 }}>
          <div style={{ textAlign: 'center' }}>
            <Hand size={20} color={WF.ink3}>+</Hand>
            <Hand size={11} color={WF.ink3}>add another</Hand>
          </div>
        </SBox>
      </div>
    </div>
  );
}

function S_Availability() {
  return (
    <div style={{ display: 'flex', height: '100%', background: WF.paper }}>
      {/* left form */}
      <div style={{ width: 340, borderRight: `1.5px solid ${WF.ink}`, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Hand size={18} style={{ fontWeight: 600 }}>availability</Hand>
        <Hand size={11} color={WF.ink2}>also describe anything in plain english — it'll override.</Hand>
        {['Mon','Tue','Wed','Thu','Fri'].map(d => (
          <div key={d} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Hand size={12} style={{ width: 36, fontWeight: 600 }}>{d}</Hand>
            <SBox style={{ padding: '3px 8px', background: '#fff' }}><Mono size={10}>9:00 AM</Mono></SBox>
            <Hand size={10} color={WF.ink3}>→</Hand>
            <SBox style={{ padding: '3px 8px', background: '#fff' }}><Mono size={10}>5:00 PM</Mono></SBox>
          </div>
        ))}
        <SBox style={{ padding: 10, marginTop: 6, background: 'rgba(255,224,102,0.25)' }}>
          <Mono size={10} color={WF.ink2}>active overrides</Mono>
          <div style={{ marginTop: 4 }}>
            <Hand size={11}>• no meetings fridays in may</Hand>
            <Hand size={11}>• sat mornings ok if asked</Hand>
            <Hand size={11}>• OOO apr 28 – may 2</Hand>
          </div>
        </SBox>
      </div>
      {/* right: ai-assist chat */}
      <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <Hand size={14} style={{ fontWeight: 600 }}>✦ describe it</Hand>
        <Hand size={11} color={WF.ink2}>natural-language edits — it turns them into rules.</Hand>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6, overflow: 'hidden' }}>
          <Bubble from="user">no meetings friday afternoons in may</Bubble>
          <Bubble from="bot">got it → added rule <Chip active>block fri ≥12pm · may</Chip></Bubble>
          <Bubble from="user">i'm off apr 28–may 2</Bubble>
          <Bubble from="bot">→ added OOO block. anything else?</Bubble>
        </div>
        <ChatInput placeholder='"add 30-min buffers between meetings"'/>
      </div>
    </div>
  );
}

function S_Integrations() {
  return (
    <div style={{ height: '100%', background: WF.paper, padding: 24, display: 'flex', flexDirection: 'column', gap: 14 }}>
      <Hand size={20} style={{ fontWeight: 600 }}>integrations</Hand>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
        {[
          ['google calendar', 'connected · shawn@acme.io', true],
          ['zoom', 'connected', true],
          ['apple calendar', 'connect', false],
          ['outlook', 'connect', false],
          ['slack notifications', 'connect', false],
          ['stripe (paid bookings)', 'connect', false],
        ].map(([n, s, on], i) => (
          <SBox key={i} style={{ background: '#fff', padding: 14, display: 'flex', alignItems: 'center', gap: 10 }}>
            <SBox style={{ width: 36, height: 36, display: 'grid', placeItems: 'center', background: on ? WF.accent : '#f6f3ec' }}>
              <Mono size={9} color={on ? '#fff' : WF.ink3}>{n.slice(0,2).toUpperCase()}</Mono>
            </SBox>
            <div style={{ flex: 1 }}>
              <Hand size={13} style={{ fontWeight: 600 }}>{n}</Hand>
              <Mono size={10} color={on ? '#00a676' : WF.ink3}>{on ? '● ' + s : s}</Mono>
            </div>
            <SBox style={{ padding: '4px 10px' }}>
              <Hand size={11}>{on ? 'manage' : 'connect'}</Hand>
            </SBox>
          </SBox>
        ))}
      </div>
    </div>
  );
}

function S_Settings() {
  const Row = ({ l, v, toggle, on }) => (
    <div style={{ padding: '10px 0', borderBottom: `1px solid ${WF.grid}`, display: 'flex', alignItems: 'center' }}>
      <div style={{ flex: 1 }}>
        <Hand size={12} style={{ fontWeight: 600 }}>{l}</Hand>
        <Mono size={10} color={WF.ink2}>{v}</Mono>
      </div>
      {toggle && (
        <span style={{ width: 24, height: 12, borderRadius: 999, background: on ? WF.accent : WF.ink3, position: 'relative' }}>
          <span style={{ position: 'absolute', top: 1, left: on ? 13 : 1, width: 10, height: 10, background: '#fff', borderRadius: '50%' }}/>
        </span>
      )}
      {!toggle && <Mono size={10} color={WF.accent}>edit ›</Mono>}
    </div>
  );
  return (
    <div style={{ height: '100%', background: WF.paper, padding: 24 }}>
      <Hand size={20} style={{ fontWeight: 600, marginBottom: 14 }}>settings</Hand>
      <SBox style={{ background: '#fff', padding: '2px 14px', marginBottom: 12 }}>
        <Row l="name" v="Shawn Chen"/>
        <Row l="email" v="shawn@acme.io"/>
        <Row l="handle" v="cal.me/shawn"/>
        <Row l="timezone" v="America/Los_Angeles (auto)"/>
        <Row l="avatar" v="upload or default"/>
      </SBox>
      <Mono size={10} color={WF.ink2} style={{ margin: '10px 0 6px' }}>notifications</Mono>
      <SBox style={{ background: '#fff', padding: '2px 14px', marginBottom: 12 }}>
        <Row l="email when booked" v="fires immediately" toggle on/>
        <Row l="daily agenda email" v="8:00 AM local" toggle on/>
        <Row l="slack notifications" v="not connected" toggle/>
      </SBox>
      <div style={{ display: 'flex', gap: 8 }}>
        <SBox style={{ padding: '6px 12px' }}><Hand size={12}>log out</Hand></SBox>
        <SBox style={{ padding: '6px 12px', borderColor: WF.accent }}><Hand size={12} color={WF.accent}>delete account</Hand></SBox>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────
// MOBILE
// ────────────────────────────────────────────
function MobileFrame({ children, label }) {
  return (
    <div style={{ width: 320, height: 620, background: '#1a1a1a', borderRadius: 32, padding: 10, position: 'relative', boxShadow: '3px 3px 0 rgba(0,0,0,0.15)' }}>
      <div style={{ position: 'absolute', top: 14, left: '50%', transform: 'translateX(-50%)', width: 80, height: 16, background: '#1a1a1a', borderRadius: 999, border: '1px solid #333', zIndex: 2 }}/>
      <div style={{ width: '100%', height: '100%', background: WF.paper, borderRadius: 24, overflow: 'hidden', position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

function M_Booking() {
  return (
    <MobileFrame>
      <div style={{ padding: '32px 16px 12px', borderBottom: `1.5px solid ${WF.ink}` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Avatar size={28}/>
          <div>
            <Hand size={11} color={WF.ink3}>booking with shawn</Hand>
            <Hand size={13} style={{ fontWeight: 600 }}>30-min chat</Hand>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, marginTop: 8 }}>
          <Pill label="15m"/><Pill label="30m" active/><Pill label="45m"/>
        </div>
      </div>
      {/* mini cal */}
      <div style={{ padding: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
          <Hand size={12} style={{ fontWeight: 600 }}>apr 19 – 25</Hand>
          <Mono size={10}>‹ ›</Mono>
        </div>
        <CalGrid width={288} height={200} highlights={[
          { day: 5, startHour: 17, endHour: 17.5, label: '5p' },
          { day: 5, startHour: 18, endHour: 18.5, label: '6p' },
          { day: 6, startHour: 11, endHour: 11.5, label: '11a' },
          { day: 6, startHour: 15, endHour: 15.5, label: '3p' },
        ]}/>
      </div>
      {/* chat docked */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: `1.5px solid ${WF.ink}`, padding: 10 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 8, maxHeight: 100, overflow: 'hidden' }}>
          <Bubble from="user" style={{ fontSize: 11 }}>fri after 5 + sat before dinner</Bubble>
          <Bubble from="bot" style={{ fontSize: 11 }}>4 slots →</Bubble>
        </div>
        <ChatInput placeholder='"earlier pls"'/>
      </div>
    </MobileFrame>
  );
}

function M_ChatFull() {
  return (
    <MobileFrame>
      <div style={{ padding: '32px 16px 10px', display: 'flex', alignItems: 'center', gap: 8, borderBottom: `1.5px solid ${WF.ink}` }}>
        <Mono size={12}>‹</Mono>
        <Avatar size={24}/>
        <Hand size={13} style={{ fontWeight: 600, flex: 1 }}>chat with shawn's bot</Hand>
        <Mono size={10}>📅</Mono>
      </div>
      <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 6, height: 440, overflow: 'hidden' }}>
        <Bubble from="bot">hey! when works for you?</Bubble>
        <Bubble from="user">free fridays after 5 and sat before dinner</Bubble>
        <Bubble from="bot">got it — 4 matches:</Bubble>
        <SBox style={{ padding: 8, background: '#fff' }}>
          {[['Fri Apr 24','5:00 PM',true],['Fri Apr 24','6:00 PM',false],['Sat Apr 25','11:00 AM',false],['Sat Apr 25','3:00 PM',false]].map((r,i)=>(
            <div key={i} style={{ display: 'flex', gap: 8, padding: '5px 0', borderBottom: i<3?`1px solid ${WF.grid}`:'none' }}>
              <span style={{ width: 12, height: 12, borderRadius: 3, border: `1.5px solid ${r[2]?WF.accent:WF.ink3}`, background: r[2]?WF.accent:'transparent' }}/>
              <Hand size={11} style={{ flex: 1 }}>{r[0]}</Hand>
              <Mono size={10} color={WF.ink2}>{r[1]}</Mono>
            </div>
          ))}
        </SBox>
        <Bubble from="user">fri 5 pls</Bubble>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 10, background: '#fff', borderTop: `1.5px solid ${WF.ink}` }}>
        <ChatInput placeholder="..."/>
      </div>
    </MobileFrame>
  );
}

function M_Confirmed() {
  return (
    <MobileFrame>
      <div style={{ padding: '60px 20px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, textAlign: 'center' }}>
        <SBox thick style={{ width: 56, height: 56, display: 'grid', placeItems: 'center', background: WF.accent }}>
          <Hand size={26} color="#fff" style={{ fontWeight: 700 }}>✓</Hand>
        </SBox>
        <Hand size={18} style={{ fontWeight: 600 }}>booked!</Hand>
        <Hand size={11} color={WF.ink2}>calendar invite on the way to<br/><b>alex@acme.io</b></Hand>
        <SBox style={{ padding: 12, background: '#fff', width: '100%', textAlign: 'left' }}>
          <Mono size={9} color={WF.accent}>FRI · APR 24</Mono>
          <Hand size={14} style={{ fontWeight: 600 }}>30-min chat with shawn</Hand>
          <Mono size={10} color={WF.ink2}>5:00 – 5:30 PM PDT</Mono>
          <Mono size={10} color={WF.ink2}>📍 zoom</Mono>
        </SBox>
        <SBox style={{ padding: '6px 12px', background: '#fff', width: '100%', textAlign: 'center' }}>
          <Hand size={11}>📅 add to calendar</Hand>
        </SBox>
        <SBox style={{ padding: '6px 12px', background: '#fff', width: '100%', textAlign: 'center' }}>
          <Hand size={11}>↻ reschedule</Hand>
        </SBox>
      </div>
    </MobileFrame>
  );
}

function M_Dashboard() {
  return (
    <MobileFrame>
      <div style={{ padding: '34px 14px 10px', borderBottom: `1.5px solid ${WF.ink}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Hand size={14} style={{ fontWeight: 700 }}>✦ simple-cal</Hand>
        <Avatar size={26}/>
      </div>
      <div style={{ padding: 14 }}>
        <Hand size={16} style={{ fontWeight: 600 }}>hey shawn 👋</Hand>
        <Hand size={11} color={WF.ink2} style={{ marginBottom: 10 }}>3 bookings this week</Hand>
        <SBox style={{ padding: 10, marginBottom: 10, background: '#fff' }}>
          <Mono size={9} color={WF.ink3}>your link</Mono>
          <Hand size={12} style={{ fontWeight: 600 }}>cal.me/shawn  📋</Hand>
        </SBox>
        <Mono size={10} color={WF.ink2} style={{ marginBottom: 4 }}>upcoming</Mono>
        {[['Today 2:00p','Alex R · 30m'],['Tmr 10:30a','Jamie K · 15m'],['Fri 5:00p','Sam O · 30m']].map((r,i)=>(
          <SBox key={i} style={{ padding: '8px 10px', marginBottom: 6, background: '#fff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <Mono size={10} color={WF.accent}>{r[0]}</Mono>
              <Mono size={10} color={WF.ink3}>join ›</Mono>
            </div>
            <Hand size={12} style={{ fontWeight: 600 }}>{r[1]}</Hand>
          </SBox>
        ))}
      </div>
      {/* bottom nav */}
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 56, background: '#fff', borderTop: `1.5px solid ${WF.ink}`, display: 'flex' }}>
        {['home','events','avail','me'].map((n,i)=>(
          <div key={n} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <Hand size={14} color={i===0 ? WF.accent : WF.ink3}>●</Hand>
            <Mono size={9} color={i===0 ? WF.accent : WF.ink3}>{n}</Mono>
          </div>
        ))}
      </div>
    </MobileFrame>
  );
}

function M_Login() {
  return (
    <MobileFrame>
      <div style={{ padding: '60px 24px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Hand size={18} style={{ fontWeight: 700 }}>✦ simple-cal</Hand>
        <Hand size={22} style={{ fontWeight: 600, marginTop: 20 }}>welcome back</Hand>
        <Mono size={10} color={WF.ink2}>email</Mono>
        <SBox style={{ padding: 10, background: '#fff' }}><Hand size={12}>shawn@acme.io</Hand></SBox>
        <Mono size={10} color={WF.ink2}>password</Mono>
        <SBox style={{ padding: 10, background: '#fff' }}><Hand size={12} color={WF.ink3}>••••••••</Hand></SBox>
        <SBox thick style={{ padding: 12, background: WF.ink, textAlign: 'center', marginTop: 8 }}>
          <Hand size={13} color="#fff" style={{ fontWeight: 600 }}>log in</Hand>
        </SBox>
        <Mono size={10} color={WF.accent} style={{ textAlign: 'center' }}>forgot password?</Mono>
        <div style={{ textAlign: 'center', margin: '4px 0' }}><Mono size={9} color={WF.ink3}>— or —</Mono></div>
        <SBox style={{ padding: 10, background: '#fff', textAlign: 'center' }}><Hand size={12}>G · continue with google</Hand></SBox>
      </div>
    </MobileFrame>
  );
}

Object.assign(window, {
  S_Entry, S_Parsing, S_Proposals, S_SlotPicked, S_Details, S_Conflict,
  S_Refine, S_Confirmed, S_Empty,
  S_Signup, S_Login, S_Onboarding, S_Dashboard, S_EventTypes,
  S_Availability, S_Integrations, S_Settings,
  M_Booking, M_ChatFull, M_Confirmed, M_Dashboard, M_Login,
});
