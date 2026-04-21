// ─────────────────────────────────────────────────────────────
// Minimal-Modern — Mobile screens (5 of 22)
// 4.1 booking · 4.2 chat full · 4.3 confirmed · 4.4 dashboard · 4.5 login
// All sized for 380×720 artboards via <MPhone>
// ─────────────────────────────────────────────────────────────

function MBottomNav({ active = 'Book' }) {
  const items = [
    ['Book', '◐'],
    ['Chat', '◈'],
    ['Meetings', '◇'],
    ['Me', '◉'],
  ];
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
      borderTop: `1px solid ${MMS.line}`,
      padding: '8px 0 14px', background: MMS.paper,
    }}>
      {items.map(([l, g]) => (
        <div key={l} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3,
          color: l === active ? MMS.ink : MMS.ink3,
        }}>
          <div style={{ fontSize: 18 }}>{g}</div>
          <div style={{ fontSize: 10, fontFamily: MMS.mono, letterSpacing: 0.5, textTransform: 'uppercase' }}>{l}</div>
        </div>
      ))}
    </div>
  );
}

// ── 4.1  Mobile · booking ────────────────────────────────────
function MM_M_Booking() {
  const days = [
    { name: 'M', date: 20 }, { name: 'T', date: 21 }, { name: 'W', date: 22 },
    { name: 'T', date: 23 }, { name: 'F', date: 24 }, { name: 'S', date: 25 }, { name: 'S', date: 26 },
  ];
  const hours = ['9A','11','1P','3','5'];
  const slots = [
    { day: 4, hour: 3.2, mins: 50, label: '5 PM', tone: 'coral' },
    { day: 5, hour: 1.1, mins: 50, label: '11 AM', tone: 'coral' },
  ];
  return (
    <MPhone>
      <MMobileBar trailing={<MBtn size="sm" ghost>✕</MBtn>}/>
      <div style={{ padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Eb color={MMS.ink3}>Booking with</Eb>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: MMS.ink, color: MMS.card,
            display: 'grid', placeItems: 'center',
            fontFamily: MMS.display, fontSize: 15,
          }}>S</div>
          <div>
            <div style={{ fontFamily: MMS.display, fontSize: 20, letterSpacing: -0.5 }}>Shawn Chen</div>
            <div style={{ fontSize: 11, color: MMS.ink3, fontFamily: MMS.mono }}>30 min · Zoom</div>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <MDuration value="30m"/>
          </div>
        </div>
      </div>

      {/* Inset chat card — matches desktop MChatCard styling */}
      <div style={{ padding: '8px 14px 10px' }}>
        <div style={{
          background: MMS.card, border: `1px solid ${MMS.line}`,
          borderRadius: 8, boxShadow: MMS.cardShadow,
          overflow: 'hidden',
        }}>
          <div style={{ padding: '12px 14px 10px' }}>
            <Eb color={MMS.ink3}>Conversation</Eb>
            <div style={{ fontSize: 13, color: MMS.ink, letterSpacing: -0.1, marginTop: 6, lineHeight: 1.4 }}>
              Found <b>2 openings</b> matching <Tok tone="slate">fri/sat afternoon</Tok>.
            </div>
          </div>
          <div style={{ height: 1, background: 'rgba(23,23,26,0.08)', margin: '0 14px' }}/>
          <div style={{ padding: '10px 14px 12px' }}>
            <MInput placeholder='"sat morning?"' caret action="Send"/>
          </div>
        </div>
      </div>

      {/* Week grid, compact */}
      <div style={{ padding: '0 14px 10px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <MMCal width={348} height={260} days={days} hours={hours} slots={slots} todayIdx={4}/>
      </div>

      <MBottomNav active="Book"/>
    </MPhone>
  );
}

// ── 4.2  Mobile · chat full ──────────────────────────────────
function MM_M_ChatFull() {
  return (
    <MPhone>
      <MMobileBar
        title="Chat"
        leading={<MBtn size="sm" ghost>←</MBtn>}
        trailing={<MBtn size="sm">📅 Grid</MBtn>}
      />
      {/* One inset chat card fills the viewport — matches desktop MChatCard */}
      <div style={{ flex: 1, padding: '8px 14px 10px', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0,
          background: MMS.card, border: `1px solid ${MMS.line}`,
          borderRadius: 8, boxShadow: MMS.cardShadow, overflow: 'hidden',
        }}>
          {/* Host block */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 16px 12px' }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%',
              background: MMS.ink, color: MMS.card,
              display: 'grid', placeItems: 'center',
              fontFamily: MMS.display, fontSize: 13,
            }}>S</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Eb color={MMS.ink3}>Host</Eb>
              <div style={{ fontFamily: MMS.display, fontSize: 16, letterSpacing: -0.4, lineHeight: 1.1, whiteSpace: 'nowrap' }}>Shawn Chen</div>
            </div>
            <MDuration value="30m"/>
          </div>
          <div style={{ height: 1, background: 'rgba(23,23,26,0.08)', margin: '0 16px' }}/>

          {/* Conversation */}
          <div style={{ flex: 1, padding: '12px 16px 6px', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
            <Eb color={MMS.ink3} style={{ marginBottom: 4 }}>Conversation</Eb>
            <div style={{ flex: 1, overflow: 'hidden' }}>
              <MMsg from="bot" time="2:04">Hi — when works? Plain english is fine.</MMsg>
              <MMsg from="user" time="2:04">
                Free <Tok tone="coral">fridays after 5</Tok> and <Tok tone="coral">saturdays before dinner</Tok>.
              </MMsg>
              <MMsg from="bot" time="2:04">
                Reading as <Tok tone="slate">Fri ≥ 17:00</Tok> and <Tok tone="slate">Sat &lt; 18:00</Tok>.
                Found <b>4 openings</b>.
              </MMsg>
              <MMsg from="user" time="2:05">fri 5 pls</MMsg>
              <MMsg from="bot" time="2:05" last>
                Got it — <Tok tone="moss">Fri 5:00–5:30 PM</Tok> is held for 10 min.
              </MMsg>
            </div>
          </div>

          {/* Hold strip */}
          <div style={{ margin: '0 16px 10px', borderTop: `1px solid ${MMS.line2}`, paddingTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Eb color={MMS.moss}>Hold · 09:42</Eb>
              <div style={{ fontFamily: MMS.display, fontSize: 15, letterSpacing: -0.4, marginTop: 1 }}>Fri, Apr 24 · <Tok tone="moss">5:00 – 5:30 PM</Tok></div>
            </div>
            <MBtn size="sm" primary>Confirm →</MBtn>
          </div>

          {/* Input inside the same card */}
          <div style={{ padding: '10px 14px 12px', borderTop: `1px solid ${MMS.line2}` }}>
            <MInput placeholder='"actually make it 15 min"' caret action="Send"/>
          </div>
        </div>
      </div>
      <MBottomNav active="Chat"/>
    </MPhone>
  );
}

// ── 4.3  Mobile · confirmed ──────────────────────────────────
function MM_M_Confirmed() {
  return (
    <MPhone>
      <MMobileBar leading={<MBtn size="sm" ghost>✕</MBtn>}/>
      <div style={{ padding: '20px 20px 10px', flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div>
          <Eb color={MMS.moss}>Confirmed</Eb>
          <div style={{
            fontFamily: MMS.display, fontSize: 32, fontWeight: 400,
            letterSpacing: -1, lineHeight: 1.05, marginTop: 6,
          }}>Friday,<br/>April 24</div>
          <div style={{
            fontFamily: MMS.display, fontSize: 22, fontWeight: 400,
            letterSpacing: -0.6, color: MMS.ink2, marginTop: 8,
          }}>
            <Tok tone="moss">5:00 – 5:30 PM</Tok>
          </div>
        </div>

        <div style={{
          background: MMS.card, border: `1px solid ${MMS.line}`,
          borderRadius: 8, boxShadow: MMS.cardShadow,
          padding: 16,
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          {[
            ['With', 'Shawn Chen'],
            ['You', 'Marta Reyes'],
            ['Where', 'meet.zoom/s-chen', true],
            ['TZ', 'Pacific · PDT'],
          ].map(([k, v, mono], i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between', gap: 10,
              paddingBottom: i < 3 ? 10 : 0,
              borderBottom: i < 3 ? `1px solid ${MMS.line2}` : 'none',
            }}>
              <Eb color={MMS.ink3}>{k}</Eb>
              <div style={{ fontSize: 13, fontFamily: mono ? MMS.mono : MMS.sans, letterSpacing: -0.1 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 'auto' }}>
          <MBtn primary full size="lg">Add to calendar</MBtn>
          <MBtn full>Copy invite link</MBtn>
          <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
            <MBtn ghost style={{ flex: 1, justifyContent: 'center' }}>Reschedule</MBtn>
            <MBtn ghost destructive style={{ flex: 1, justifyContent: 'center' }}>Cancel</MBtn>
          </div>
        </div>
      </div>
    </MPhone>
  );
}

// ── 4.4  Mobile · dashboard (owner) ──────────────────────────
function MM_M_Dashboard() {
  return (
    <MPhone>
      <MMobileBar title="This week" trailing={
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: MMS.ink, color: MMS.card,
          display: 'grid', placeItems: 'center',
          fontFamily: MMS.display, fontSize: 12,
        }}>S</div>
      }/>

      <div style={{ flex: 1, overflow: 'hidden', padding: '14px 14px 8px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {[
            ['Booked', '7', MMS.ink],
            ['Saved', '2h 14m', MMS.moss],
            ['Reply', '4 min', MMS.slate],
            ['Show', '96%', MMS.ochre],
          ].map(([l, v, c], i) => (
            <div key={i} style={{
              background: MMS.card, border: `1px solid ${MMS.line}`,
              borderRadius: 8, padding: 12, boxShadow: MMS.cardShadow,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: c }}/>
                <Eb color={MMS.ink3}>{l}</Eb>
              </div>
              <div style={{ fontFamily: MMS.display, fontSize: 22, letterSpacing: -0.6, marginTop: 4 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{
          background: MMS.card, border: `1px solid ${MMS.line}`,
          borderRadius: 8, boxShadow: MMS.cardShadow, overflow: 'hidden',
        }}>
          <div style={{ padding: '14px 16px 8px' }}>
            <Eb color={MMS.ink3}>Upcoming</Eb>
            <div style={{ fontFamily: MMS.display, fontSize: 18, letterSpacing: -0.5, marginTop: 2 }}>Next 4 meetings</div>
          </div>
          {[
            ['Today', '2:00 PM', 'Marta Reyes', 'moss'],
            ['Today', '4:30 PM', 'Lin Park', 'ink'],
            ['Tomorrow', '10:00 AM', 'Dev Singh', 'ink'],
            ['Thu Apr 24', '5:00 PM', 'Marta Reyes', 'coral'],
          ].map(([d, t, n], i) => (
            <div key={i} style={{
              padding: '12px 16px',
              borderTop: `1px solid ${MMS.line2}`,
              display: 'grid', gridTemplateColumns: '70px 1fr auto', gap: 10, alignItems: 'center',
            }}>
              <Eb color={MMS.ink3}>{d}</Eb>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500, letterSpacing: -0.1 }}>{n}</div>
                <div style={{ fontSize: 11, color: MMS.ink3, fontFamily: MMS.mono, marginTop: 2 }}>{t}</div>
              </div>
              <MBtn size="sm" ghost>⋯</MBtn>
            </div>
          ))}
        </div>

        <MBtn full style={{ justifyContent: 'center' }}>View all meetings →</MBtn>
      </div>
      <MBottomNav active="Meetings"/>
    </MPhone>
  );
}

// ── 4.5  Mobile · login ──────────────────────────────────────
function MM_M_Login() {
  return (
    <MPhone>
      <div style={{ padding: '30px 20px 16px' }}>
        <MMark size={22}/>
      </div>
      <div style={{ flex: 1, padding: '6px 20px', display: 'flex', flexDirection: 'column' }}>
        <Eb color={MMS.ink3}>Log in</Eb>
        <div style={{
          fontFamily: MMS.display, fontSize: 30, fontWeight: 400,
          letterSpacing: -1, lineHeight: 1.05, marginTop: 6,
        }}>Welcome back.</div>
        <div style={{ fontSize: 13, color: MMS.ink2, marginTop: 8, letterSpacing: -0.1 }}>
          Use social login or we'll email you a sign-in link.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 22 }}>
          <MBtn full style={{ justifyContent: 'center', padding: '12px 16px' }}>
            <span style={{ fontWeight: 600, marginRight: 6 }}>G</span> Continue with Google
          </MBtn>
          <MBtn full style={{ justifyContent: 'center', padding: '12px 16px' }}>
             Continue with Apple
          </MBtn>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '22px 0 14px', color: MMS.ink3 }}>
          <div style={{ flex: 1, height: 1, background: MMS.line }}/>
          <Eb>or email</Eb>
          <div style={{ flex: 1, height: 1, background: MMS.line }}/>
        </div>

        <MField label="Email" value="shawn@goodco.xyz" mono/>
        <MBtn primary full size="lg" style={{ marginTop: 14, justifyContent: 'center' }}>
          Send magic link →
        </MBtn>

        <div style={{ marginTop: 'auto', fontSize: 11, color: MMS.ink3, textAlign: 'center', paddingBottom: 20, lineHeight: 1.5 }}>
          By continuing you agree to our Terms.<br/>
          New here? <span style={{ color: MMS.ink, borderBottom: `1px solid ${MMS.ink}`, paddingBottom: 1 }}>Create account</span>
        </div>
      </div>
    </MPhone>
  );
}

Object.assign(window, {
  MM_M_Booking, MM_M_ChatFull, MM_M_Confirmed, MM_M_Dashboard, MM_M_Login,
});
