// ─────────────────────────────────────────────────────────────
// Minimal-Modern — Desktop screens (17 of 22)
// 1.x Guest booking flow (9) · 2.x Owner auth/onboarding (3)
// 3.x Owner admin (5)
// ─────────────────────────────────────────────────────────────

// Default 4 proposals for the standard "fri after 5 / sat before 6" query.
const MM_PROPOSALS = [
  { day: 4, hour: 8,   mins: 60, label: '5:00 PM', tone: 'coral' },
  { day: 4, hour: 9.1, mins: 50, label: '6:00 PM', tone: 'coral' },
  { day: 5, hour: 2,   mins: 60, label: '11:00 AM', tone: 'coral' },
  { day: 5, hour: 6,   mins: 60, label: '3:00 PM', tone: 'coral' },
];

// ── 1.1  Entry / empty state ─────────────────────────────────
function MM_Entry() {
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Tell me when works in plain english, or pick a slot on the right.'} />}
            messages={
              <>
                <MMsg from="bot" time="now">Hi — when works for you? Plain english is fine.</MMsg>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14 }}>
                  {['evenings', 'weekends', 'mornings next week', 'tomorrow afternoon'].map(s => (
                    <div key={s} style={{
                      padding: '5px 11px', borderRadius: 999,
                      border: `1px solid ${MMS.line}`, background: MMS.paper,
                      fontSize: 12, color: MMS.ink2, letterSpacing: -0.1,
                    }}>{s}</div>
                  ))}
                </div>
              </>
            }
            input={<MInput placeholder='"fri after 5 + sat morning"' caret/>}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary lead="Nothing booked yet — pick or describe" trail="9 openings this week"/>
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560}/>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 1.2  Chat parsing ────────────────────────────────────────
function MM_Parsing() {
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Tell me when works in plain english, or pick a slot on the right.'}/>}
            messages={
              <>
                <MMsg from="user" time="2:04">free fridays after 5 and saturdays before dinner</MMsg>
                <MMsg from="bot" time="2:04">
                  Reading as <Tok tone="slate">Fri ≥ 17:00</Tok> and <Tok tone="slate">Sat &lt; 18:00</Tok> …
                </MMsg>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 }}>
                  <div style={{
                    display: 'inline-flex', gap: 3,
                  }}>
                    {[0,1,2].map(i => (
                      <div key={i} style={{
                        width: 5, height: 5, borderRadius: '50%',
                        background: MMS.ink3,
                        animation: `mm-pulse 1s ${i * 0.15}s infinite ease-in-out`,
                      }}/>
                    ))}
                  </div>
                  <Eb color={MMS.ink3}>Scanning calendar</Eb>
                </div>
              </>
            }
            input={<MInput placeholder="" caret/>}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary lead="Parsing your request…" trail="Matching against open times" dot={MMS.slate}/>
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} dim/>
            </div>
          </>
        }
      />
      <style>{`
        @keyframes mm-pulse {
          0%, 80%, 100% { opacity: 0.3; transform: scale(1); }
          40% { opacity: 1; transform: scale(1.25); }
        }
      `}</style>
    </MPage>
  );
}

// ── 1.3  Proposals applied ───────────────────────────────────
function MM_Proposals() {
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Four openings match. Tap one, or narrow further.'}/>}
            messages={
              <>
                <MMsg from="user" time="2:04">
                  Free <Tok tone="coral">fridays after 5</Tok> and <Tok tone="coral">saturdays before dinner</Tok>.
                </MMsg>
                <MMsg from="bot" time="2:04">
                  Reading as <Tok tone="slate">Fri ≥ 17:00</Tok> and <Tok tone="slate">Sat &lt; 18:00</Tok>. Found{' '}
                  <b style={{ fontWeight: 600 }}>4 openings</b> — highlighted on the grid.
                </MMsg>
              </>
            }
            input={<MInput placeholder='"any earlier?"' caret/>}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary
              dot={MMS.coral}
              lead={<span>4 proposals · <Tok tone="coral" style={{ borderBottom: 'none' }}>tap to select</Tok></span>}
              trail={<span>Picks: Fri 5·00 · Fri 6·00 · Sat 11·00 · Sat 3·00</span>}
            />
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} slots={MM_PROPOSALS}/>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 1.4  Slot selected ───────────────────────────────────────
function MM_SlotPicked() {
  const slots = MM_PROPOSALS.map((s, i) =>
    i === 0 ? { ...s, selected: true, label2: 'selected' } : { ...s, ghost: true, tone: null }
  );
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Friday 5:00 PM is yours for the next 10 minutes.'}/>}
            messages={
              <>
                <MMsg from="user" time="2:04">
                  Free <Tok tone="coral">fridays after 5</Tok> and <Tok tone="coral">saturdays before dinner</Tok>.
                </MMsg>
                <MMsg from="bot" time="2:04">Found <b>4 openings</b>.</MMsg>
                <MMsg from="user" time="2:05">fri 5 pls</MMsg>
                <MMsg from="bot" time="2:05" last>
                  Got it — <Tok tone="moss">Fri 5:00–5:30 PM</Tok> is held. Confirm below?
                </MMsg>
              </>
            }
            input={<MInput placeholder='"actually let me think"'/>}
            footer="⏎ send · ⌘⏎ confirm"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary
              dot={MMS.moss}
              lead={<span>1 held · <Tok tone="moss" style={{ borderBottom: 'none' }}>Fri 5:00 PM</Tok></span>}
              trail={<span style={{ color: MMS.ink4 }}>Other proposals dimmed — click to switch</span>}
            />
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} slots={slots}/>
            </div>
            <MFooterStrip
              fields={[
                { label: 'Selected', display: true, value: 'Friday, April 24', sub: <><Tok tone="moss">5:00 – 5:30 PM</Tok> · Pacific · Zoom</> },
                { label: 'Duration', value: '30 minutes' },
                { label: 'Hold', value: <>Locked <span style={{ color: MMS.ochre }}>10:00</span></> },
              ]}
              actions={<><MBtn>Back</MBtn><MBtn primary size="lg">Continue →</MBtn></>}
            />
          </>
        }
      />
    </MPage>
  );
}

// ── 1.5  Details form ────────────────────────────────────────
function MM_Details() {
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Just a couple details and you\u2019re done.'}/>}
            messages={
              <>
                <MMsg from="bot" time="2:05">
                  Your hold is <Tok tone="moss">Fri 5:00–5:30 PM</Tok>. Share a few details on the right.
                </MMsg>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '14px 16px', marginTop: 12,
                  border: `1px solid ${MMS.line}`, borderRadius: 6, background: MMS.paper,
                }}>
                  <div style={{
                    fontFamily: MMS.mono, fontSize: 22, color: MMS.ochre, letterSpacing: 1,
                  }}>09:42</div>
                  <div style={{ fontSize: 12, color: MMS.ink2, letterSpacing: -0.1 }}>
                    left to finish — we'll auto-extend if you're still typing.
                  </div>
                </div>
              </>
            }
            input={null}
          />
        }
        right={
          <>
            <MSectionHead eyebrow="Step 2 of 2" title="Share a few details"/>
            <div style={{
              display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16,
              padding: 28,
              background: MMS.card, border: `1px solid ${MMS.line}`, borderRadius: 8,
              boxShadow: MMS.cardShadow,
            }}>
              <MField label="Your name" value="Marta Reyes"/>
              <MField label="Email" value="marta@studio.co" mono/>
              <MField label="Company" placeholder="Optional" style={{ gridColumn: 'span 2' }}/>
              <MField label="What's this about?" value="Quarterly design review — want to show you the new onboarding flow." style={{ gridColumn: 'span 2' }}/>
              <MField label="Phone" placeholder="Only if you'd prefer a call" mono/>
              <MField label="Attendees (cc)" placeholder="teammate@…" mono/>
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', gap: 8, alignItems: 'center' }}>
              <div style={{ fontSize: 12, color: MMS.ink3, marginRight: 'auto' }}>
                By continuing you agree to the host's booking policy.
              </div>
              <MBtn>Back</MBtn>
              <MBtn primary size="lg">Confirm booking →</MBtn>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 1.6  Conflict (overlay on) ───────────────────────────────
function MM_Conflict() {
  const slots = [
    { day: 4, hour: 8,   mins: 60, label: '5:00 PM', tone: 'coral' },
    { day: 4, hour: 8,   mins: 60, label: 'Your cal', tone: 'ochre', dashed: true, label2: 'busy', hourOffset: 0 },
    { day: 4, hour: 9.1, mins: 50, label: '6:00 PM', tone: 'coral' },
    { day: 5, hour: 2,   mins: 60, label: '11:00 AM', tone: 'coral' },
    { day: 5, hour: 6,   mins: 60, label: '3:00 PM', tone: 'coral' },
  ];
  // The two slots on Fri at 5 need to stack — nudge the 2nd's horizontal offset by making it a second layer
  const renderSlots = slots.map((s, i) => i === 1 ? { ...s, day: 4, hour: 8, mins: 60 } : s);
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Your calendar is visible — conflicts are flagged inline.'}/>}
            messages={
              <>
                <MMsg from="bot" time="2:05">
                  <Tok tone="ochre">Heads up</Tok>: <b>Fri 5:00 PM</b> overlaps an event on your calendar — "Coffee with Lin".
                </MMsg>
                <MMsg from="user" time="2:05">ugh. what else?</MMsg>
                <MMsg from="bot" time="2:05" last>
                  Want <Tok tone="slate">Fri 6:00 PM</Tok>, <Tok tone="slate">Sat 11:00 AM</Tok>, or <Tok tone="slate">Sat 3:00 PM</Tok>? All conflict-free.
                </MMsg>
              </>
            }
            input={<MInput placeholder='"let’s do sat 11"' caret/>}
            footer="Overlay shows your calendar"
          />
        }
        right={
          <>
            <MWeekHead right={
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{
                    width: 28, height: 16, borderRadius: 999, background: MMS.ink,
                    position: 'relative',
                  }}>
                    <span style={{
                      position: 'absolute', top: 2, left: 14, width: 12, height: 12,
                      background: MMS.card, borderRadius: '50%',
                    }}/>
                  </span>
                  <Eb>Overlay my cal</Eb>
                </div>
                <MBtn size="sm" ghost>←</MBtn>
                <MBtn size="sm" ghost>→</MBtn>
              </div>
            }/>
            <MSummary dot={MMS.ochre} lead="1 proposal conflicts with your cal" trail="3 remain conflict-free"/>
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} slots={renderSlots}/>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 1.7  Refinement ──────────────────────────────────────────
function MM_Refine() {
  const slots = [
    { day: 4, hour: 8,   mins: 60, label: '5:00 PM', ghost: true, dashed: true, label2: 'dropped' },
    { day: 4, hour: 9.1, mins: 50, label: '6:00 PM', ghost: true, dashed: true, label2: 'dropped' },
    { day: 5, hour: 2,   mins: 60, label: '11:00 AM', tone: 'coral' },
    { day: 5, hour: 6,   mins: 60, label: '3:00 PM', tone: 'coral', ghost: true, dashed: true, label2: 'dropped' },
    { day: 5, hour: 0,   mins: 60, label: '9:00 AM', tone: 'coral' },
    { day: 5, hour: 1,   mins: 60, label: '10:00 AM', tone: 'coral' },
  ];
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Narrowing — dropped slots stay as ghosts.'}/>}
            messages={
              <>
                <MMsg from="bot" time="2:04">Found <b>4 openings</b> Fri &amp; Sat.</MMsg>
                <MMsg from="user" time="2:05">sat morning preferred</MMsg>
                <MMsg from="bot" time="2:05" last>
                  Narrowing to <Tok tone="slate">Sat 09:00–12:00</Tok>. <b>3 left.</b>
                </MMsg>
              </>
            }
            input={<MInput placeholder='"make it 15 min instead"' caret/>}
            footer="Follow-ups keep context — never restart"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary
              dot={MMS.coral}
              lead={<>3 remaining · <span style={{ color: MMS.ink4 }}>3 dropped</span></>}
              trail={<span>Filter: <Tok tone="slate">Sat 09–12</Tok></span>}
            />
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} slots={slots}/>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 1.8  Confirmed ───────────────────────────────────────────
function MM_Confirmed() {
  return (
    <MPage>
      <MStage>
        <MCenterCard width={560}>
          <Eb color={MMS.moss}>Confirmed</Eb>
          <div style={{
            fontFamily: MMS.display, fontSize: 42, fontWeight: 400,
            letterSpacing: -1.4, lineHeight: 1.05, color: MMS.ink,
            marginTop: 10,
          }}>
            Friday, April 24
          </div>
          <div style={{
            fontFamily: MMS.display, fontSize: 28, fontWeight: 400,
            letterSpacing: -0.8, color: MMS.ink2, marginTop: 4,
          }}>
            <Tok tone="moss">5:00 – 5:30 PM</Tok>
          </div>
          <div style={{ height: 1, background: MMS.line, margin: '28px 0' }}/>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', rowGap: 14, columnGap: 20 }}>
            {[
              ['With', 'Shawn Chen'],
              ['You', 'Marta Reyes'],
              ['Where', <><span style={{ fontFamily: MMS.mono, fontSize: 12 }}>meet.zoom/s-chen</span></>],
              ['Timezone', 'Pacific · PDT'],
            ].map(([k, v], i) => (
              <div key={i}>
                <Eb color={MMS.ink3}>{k}</Eb>
                <div style={{ fontSize: 14, marginTop: 4, color: MMS.ink, letterSpacing: -0.1 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 28, flexWrap: 'wrap' }}>
            <MBtn primary size="lg">Add to calendar</MBtn>
            <MBtn size="lg">Copy link</MBtn>
            <MBtn ghost size="lg" style={{ marginLeft: 'auto' }}>Reschedule</MBtn>
            <MBtn ghost size="lg" destructive>Cancel</MBtn>
          </div>
          <div style={{ marginTop: 20, fontSize: 12, color: MMS.ink3, fontFamily: MMS.sans }}>
            A confirmation has been sent to <span style={{ fontFamily: MMS.mono }}>marta@studio.co</span>.
            You can reschedule or cancel any time before 24h before the meeting.
          </div>
        </MCenterCard>
      </MStage>
    </MPage>
  );
}

// ── 1.9  No availability ─────────────────────────────────────
function MM_Empty() {
  return (
    <MPage>
      <MBooking
        chat={
          <MChatCard
            host={<MHost blurb={'Busy week. I can suggest alternatives or add you to the waitlist.'}/>}
            messages={
              <>
                <MMsg from="user" time="2:04">tomorrow works?</MMsg>
                <MMsg from="bot" time="2:04" last>
                  <Tok tone="ochre">Nothing open</Tok> tomorrow — but I can offer:
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                    {[
                      ['Thu Apr 30', '2:00 PM · earliest open'],
                      ['Fri May 1', '10:00 AM · first morning slot'],
                      ['Waitlist tomorrow', 'notify if something opens'],
                    ].map(([t, d], i) => (
                      <div key={i} style={{
                        padding: '10px 12px', borderRadius: 6,
                        border: `1px solid ${MMS.line}`, background: MMS.paper,
                        display: 'flex', alignItems: 'center', gap: 10,
                      }}>
                        <div style={{ fontWeight: 500, fontSize: 13, letterSpacing: -0.1 }}>{t}</div>
                        <div style={{ fontSize: 12, color: MMS.ink3 }}>{d}</div>
                        <MBtn size="sm" style={{ marginLeft: 'auto' }}>Pick</MBtn>
                      </div>
                    ))}
                  </div>
                </MMsg>
              </>
            }
            input={<MInput placeholder='"anything this weekend?"' caret/>}
            footer="Empty ≠ dead-end"
          />
        }
        right={
          <>
            <MWeekHead/>
            <MSummary dot={MMS.ochre} lead="No openings this week" trail="Nearest availability: Thu Apr 30"/>
            <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>
              <MMCal width={880} height={560} dim/>
            </div>
          </>
        }
      />
    </MPage>
  );
}

// ── 2.1  Signup ──────────────────────────────────────────────
function MM_Signup() {
  return (
    <MPage rail={<MTopRail trailing={
      <div style={{ fontSize: 13, color: MMS.ink3 }}>
        Already have an account? <span style={{ color: MMS.ink, borderBottom: `1px solid ${MMS.ink}`, paddingBottom: 1 }}>Log in</span>
      </div>
    }/>}>
      <MStage>
        <MCenterCard width={420}>
          <Eb color={MMS.ink3}>Create account</Eb>
          <div style={{
            fontFamily: MMS.display, fontSize: 32, fontWeight: 400,
            letterSpacing: -1, lineHeight: 1.05, marginTop: 6,
          }}>A booking page in two minutes.</div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 24 }}>
            <MBtn full style={{ justifyContent: 'center', padding: '10px 16px' }}>
              <span style={{ fontWeight: 600, marginRight: 6, color: MMS.ink }}>G</span> Continue with Google
            </MBtn>
            <MBtn full style={{ justifyContent: 'center', padding: '10px 16px' }}>
              <span style={{ marginRight: 6 }}></span> Continue with Apple
            </MBtn>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, margin: '22px 0 16px',
            color: MMS.ink3,
          }}>
            <div style={{ flex: 1, height: 1, background: MMS.line }}/>
            <Eb>or email</Eb>
            <div style={{ flex: 1, height: 1, background: MMS.line }}/>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <MField label="Email" value="shawn@goodco.xyz" mono/>
            <MField
              label="Your booking URL"
              value="cal.me/shawn"
              mono
              help={<span style={{ color: MMS.moss }}>✓ available</span>}
            />
          </div>

          <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 18, fontSize: 12, color: MMS.ink2 }}>
            <div style={{
              width: 14, height: 14, border: `1px solid ${MMS.ink}`, borderRadius: 3,
              display: 'grid', placeItems: 'center', background: MMS.ink,
            }}>
              <span style={{ color: MMS.card, fontSize: 10 }}>✓</span>
            </div>
            <span>Connect Google Calendar on next step</span>
          </label>

          <MBtn primary full size="lg" style={{ marginTop: 22, justifyContent: 'center' }}>
            Create account →
          </MBtn>
          <div style={{ marginTop: 14, fontSize: 11, color: MMS.ink3, textWrap: 'pretty', lineHeight: 1.5 }}>
            By continuing you agree to our Terms and Privacy Policy. No credit card needed.
          </div>
        </MCenterCard>
      </MStage>
    </MPage>
  );
}

// ── 2.2  Login ───────────────────────────────────────────────
function MM_Login() {
  return (
    <MPage rail={<MTopRail trailing={
      <div style={{ fontSize: 13, color: MMS.ink3 }}>
        New here? <span style={{ color: MMS.ink, borderBottom: `1px solid ${MMS.ink}`, paddingBottom: 1 }}>Create account</span>
      </div>
    }/>}>
      <MStage>
        <MCenterCard width={400}>
          <Eb color={MMS.ink3}>Log in</Eb>
          <div style={{
            fontFamily: MMS.display, fontSize: 32, fontWeight: 400,
            letterSpacing: -1, marginTop: 6,
          }}>Welcome back.</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 24 }}>
            <MBtn full style={{ justifyContent: 'center', padding: '10px 16px' }}>
              <span style={{ fontWeight: 600, marginRight: 6 }}>G</span> Continue with Google
            </MBtn>
            <MBtn full style={{ justifyContent: 'center', padding: '10px 16px' }}>
              Continue with Apple
            </MBtn>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, margin: '22px 0 16px', color: MMS.ink3,
          }}>
            <div style={{ flex: 1, height: 1, background: MMS.line }}/>
            <Eb>or email</Eb>
            <div style={{ flex: 1, height: 1, background: MMS.line }}/>
          </div>
          <MField label="Email" value="shawn@goodco.xyz" mono/>
          <MBtn primary full size="lg" style={{ marginTop: 16, justifyContent: 'center' }}>
            Send magic link →
          </MBtn>
          <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 16, textAlign: 'center' }}>
            No passwords. We'll email you a sign-in link.
          </div>
        </MCenterCard>
      </MStage>
    </MPage>
  );
}

// ── 2.3  Onboarding · set hours ──────────────────────────────
function MM_Onboarding() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const enabled = [true, true, true, true, true, false, false];
  return (
    <MPage rail={<MTopRail trailing={
      <Eb color={MMS.ink3}>Step 2 of 3 · Hours</Eb>
    }/>}>
      <MStage>
        <div style={{ width: 680, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div>
            <Eb color={MMS.ink3}>Onboarding</Eb>
            <div style={{
              fontFamily: MMS.display, fontSize: 36, fontWeight: 400,
              letterSpacing: -1.1, lineHeight: 1.05, marginTop: 4,
            }}>
              When are you generally available?
            </div>
            <div style={{ fontSize: 14, color: MMS.ink2, marginTop: 8, maxWidth: 520, lineHeight: 1.5 }}>
              Set rough hours now — you can override any week in plain english from the
              availability screen.
            </div>
          </div>

          <MCard padded={false}>
            {days.map((d, i) => (
              <div key={d} style={{
                display: 'grid',
                gridTemplateColumns: '120px 1fr 140px 140px',
                alignItems: 'center', gap: 16,
                padding: '14px 20px',
                borderBottom: i < days.length - 1 ? `1px solid ${MMS.line2}` : 'none',
                opacity: enabled[i] ? 1 : 0.5,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 28, height: 16, borderRadius: 999,
                    background: enabled[i] ? MMS.ink : MMS.line,
                    position: 'relative',
                  }}>
                    <div style={{
                      position: 'absolute', top: 2, left: enabled[i] ? 14 : 2,
                      width: 12, height: 12, borderRadius: '50%',
                      background: enabled[i] ? MMS.card : MMS.ink3,
                    }}/>
                  </div>
                  <div style={{ fontWeight: 500, fontSize: 14, letterSpacing: -0.1 }}>{d}</div>
                </div>
                <div style={{ fontSize: 13, color: MMS.ink3, fontFamily: MMS.mono }}>
                  {enabled[i] ? '09:00 – 17:00' : 'Unavailable'}
                </div>
                <MField label="Start" value={enabled[i] ? '09:00' : ''} mono/>
                <MField label="End" value={enabled[i] ? '17:00' : ''} mono/>
              </div>
            ))}
          </MCard>

          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 12,
            padding: '16px 20px',
            background: MMS.card, border: `1px solid ${MMS.line}`,
            borderRadius: 8, boxShadow: MMS.cardShadow,
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: '50%',
              background: MMS.paper, border: `1px solid ${MMS.line}`,
              display: 'grid', placeItems: 'center',
              fontFamily: MMS.display, fontSize: 13, color: MMS.ink2,
              flexShrink: 0,
            }}>✱</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <Eb color={MMS.slate}>Assistant</Eb>
              <div style={{ fontSize: 13, color: MMS.ink, letterSpacing: -0.1, marginTop: 4, lineHeight: 1.5 }}>
                Got your weekly hours. Anything that bends the rules? Tell me in plain english —
                it'll show up as a rule on the availability screen.
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
                {[
                  'no mornings before 10',
                  'fridays are focus time after 1pm',
                  '15 min buffer between meetings',
                  'away Apr 28–May 2',
                ].map(s => (
                  <div key={s} style={{
                    padding: '5px 11px', borderRadius: 999,
                    border: `1px solid ${MMS.line}`, background: MMS.paper,
                    fontSize: 12, color: MMS.ink2, letterSpacing: -0.1,
                  }}>{s}</div>
                ))}
              </div>
              <div style={{ marginTop: 12 }}>
                <MInput placeholder='"no meetings on my birthday, April 28"' caret action="Add"/>
              </div>
            </div>
          </div>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '14px 18px',
            background: MMS.paper, border: `1px dashed ${MMS.slate}`,
            borderRadius: 6,
          }}>
            <Eb color={MMS.slate}>Tip</Eb>
            <div style={{ fontSize: 13, color: MMS.ink2, letterSpacing: -0.1 }}>
              Skip this if you like — you can add rules anytime from <b>Availability</b>.
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <MBtn>Back</MBtn>
            <MBtn primary size="lg">Continue →</MBtn>
          </div>
        </div>
      </MStage>
    </MPage>
  );
}

// ── 3.1  Dashboard ───────────────────────────────────────────
function MM_Dashboard() {
  return (
    <MPage rail={<MTopRail trailing={
      <>
        <Eb color={MMS.ink3}>Pacific · PDT</Eb>
        <div style={{
          width: 30, height: 30, borderRadius: '50%',
          background: MMS.ink, color: MMS.card,
          display: 'grid', placeItems: 'center',
          fontFamily: MMS.display, fontSize: 13,
        }}>S</div>
      </>
    }/>}>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20, minHeight: 0 }}>
        <MSideNav active="Dashboard"/>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, minHeight: 0 }}>
          <MSectionHead
            eyebrow="Overview"
            title="This week"
            right={<MBtn primary>Share booking link →</MBtn>}
          />
          {/* Stat strip */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {[
              ['Booked', '7', 'meetings this week', MMS.ink],
              ['Hours saved from chat', '2h 14m', 'vs. back-and-forth', MMS.moss],
              ['Response time', '4 min', 'avg. reply from bot', MMS.slate],
              ['Show rate', '96%', 'last 30 days', MMS.ochre],
            ].map(([label, val, sub, dot], i) => (
              <MCard key={i}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: dot }}/>
                  <Eb color={MMS.ink3}>{label}</Eb>
                </div>
                <div style={{
                  fontFamily: MMS.display, fontSize: 30, fontWeight: 400,
                  letterSpacing: -0.8, marginTop: 8, lineHeight: 1,
                }}>{val}</div>
                <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 4 }}>{sub}</div>
              </MCard>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 20, flex: 1, minHeight: 0 }}>
            <MCard padded={false}>
              <div style={{ padding: '20px 24px 8px' }}>
                <Eb color={MMS.ink3}>Upcoming</Eb>
                <div style={{ fontFamily: MMS.display, fontSize: 20, letterSpacing: -0.5, marginTop: 2 }}>
                  Next 5 meetings
                </div>
              </div>
              {[
                ['Today', '2:00 PM', 'Marta Reyes', 'Quarterly design review', 'moss'],
                ['Today', '4:30 PM', 'Lin Park', 'Coffee', 'ink'],
                ['Tomorrow', '10:00 AM', 'Dev Singh', 'Onboarding chat', 'ink'],
                ['Thu Apr 24', '5:00 PM', 'Marta Reyes', 'Follow-up', 'coral'],
                ['Fri Apr 25', '11:00 AM', 'Anya Volkov', 'Intro call', 'ink'],
              ].map(([day, time, name, title, tone], i, arr) => (
                <div key={i} style={{
                  display: 'grid',
                  gridTemplateColumns: '90px 70px 1fr auto',
                  alignItems: 'center', gap: 14,
                  padding: '14px 24px',
                  borderTop: `1px solid ${MMS.line2}`,
                }}>
                  <Eb color={MMS.ink3}>{day}</Eb>
                  <div style={{ fontFamily: MMS.mono, fontSize: 12, color: MMS.ink2 }}>{time}</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: -0.1 }}>{title}</div>
                    <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 2 }}>with {name}</div>
                  </div>
                  <MBtn size="sm" ghost>⋯</MBtn>
                </div>
              ))}
            </MCard>
            <MCard>
              <Eb color={MMS.ink3}>Bot activity</Eb>
              <div style={{ fontFamily: MMS.display, fontSize: 20, letterSpacing: -0.5, marginTop: 2 }}>
                Last 24 hours
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 18 }}>
                {[
                  ['14 conversations', '9 converted to bookings', MMS.moss],
                  ['3 rescheduled', 'via guest magic link', MMS.slate],
                  ['1 waitlist hit', 'notified guest of opening', MMS.ochre],
                  ['0 overbooked', 'hold system holding up', MMS.ink3],
                ].map(([a, b, c], i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                    <div style={{ width: 4, height: 4, borderRadius: '50%', background: c, marginTop: 8 }}/>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 500, letterSpacing: -0.1 }}>{a}</div>
                      <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 2 }}>{b}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 'auto', paddingTop: 20 }}>
                <MBtn full style={{ justifyContent: 'center' }}>View activity log →</MBtn>
              </div>
            </MCard>
          </div>
        </div>
      </div>
    </MPage>
  );
}

// ── 3.2  Event types ─────────────────────────────────────────
function MM_EventTypes() {
  const types = [
    { name: 'Quick chat',   dur: '15 min', url: 'cal.me/shawn/15', color: MMS.slate, desc: 'Zoom · auto-confirm' },
    { name: 'Standard',     dur: '30 min', url: 'cal.me/shawn/30', color: MMS.ink, desc: 'Zoom · auto-confirm', primary: true },
    { name: 'Deep dive',    dur: '45 min', url: 'cal.me/shawn/45', color: MMS.moss, desc: 'Zoom · approval required' },
    { name: 'Coffee IRL',   dur: '60 min', url: 'cal.me/shawn/coffee', color: MMS.coral, desc: 'In person · SF only' },
  ];
  return (
    <MPage rail={<MTopRail trailing={<div style={{ width: 30, height: 30, borderRadius: '50%', background: MMS.ink, color: MMS.card, display: 'grid', placeItems: 'center', fontFamily: MMS.display, fontSize: 13 }}>S</div>}/>}>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20, minHeight: 0 }}>
        <MSideNav active="Event types"/>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 20, minHeight: 0 }}>
          <MSectionHead
            eyebrow="What can people book?"
            title="Event types"
            right={<MBtn primary>+ New type</MBtn>}
          />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
            {types.map((t, i) => (
              <MCard key={i} style={{ display: 'flex', flexDirection: 'column', gap: 10, position: 'relative' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <div style={{
                    width: 6, borderRadius: 3, alignSelf: 'stretch', background: t.color, minHeight: 50,
                  }}/>
                  <div style={{ flex: 1 }}>
                    <div style={{
                      fontFamily: MMS.display, fontSize: 22, fontWeight: 400, letterSpacing: -0.5,
                    }}>{t.name}</div>
                    <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 4, fontFamily: MMS.mono }}>{t.url}</div>
                  </div>
                  <div style={{
                    fontFamily: MMS.display, fontSize: 26, fontWeight: 400, letterSpacing: -0.6, color: MMS.ink2,
                  }}>{t.dur}</div>
                </div>
                <div style={{ fontSize: 13, color: MMS.ink2, letterSpacing: -0.1 }}>{t.desc}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <MBtn size="sm">Edit</MBtn>
                  <MBtn size="sm" ghost>Copy link</MBtn>
                  {t.primary && (
                    <div style={{
                      marginLeft: 'auto',
                      padding: '4px 10px', borderRadius: 999,
                      background: MMS.line2, fontSize: 11, fontFamily: MMS.mono,
                      letterSpacing: 1, textTransform: 'uppercase', color: MMS.ink2,
                    }}>Default</div>
                  )}
                </div>
              </MCard>
            ))}
            <MCard style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 180, border: `1px dashed ${MMS.line}`, background: 'transparent', boxShadow: 'none', color: MMS.ink3 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: MMS.display, fontSize: 22, fontWeight: 400, letterSpacing: -0.5, color: MMS.ink2 }}>+ Create</div>
                <div style={{ fontSize: 12, marginTop: 4 }}>e.g. "Office hours", "Podcast slot"</div>
              </div>
            </MCard>
          </div>
        </div>
      </div>
    </MPage>
  );
}

// ── 3.3  Availability + AI rules ─────────────────────────────
function MM_Availability() {
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const hrs = [true, true, true, true, true, false, false];
  return (
    <MPage rail={<MTopRail trailing={<div style={{ width: 30, height: 30, borderRadius: '50%', background: MMS.ink, color: MMS.card, display: 'grid', placeItems: 'center', fontFamily: MMS.display, fontSize: 13 }}>S</div>}/>}>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20, minHeight: 0 }}>
        <MSideNav active="Availability"/>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, minHeight: 0 }}>
          {/* Left — weekly hours */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
            <MSectionHead eyebrow="Weekly hours" title="Default schedule"/>
            <MCard padded={false}>
              {days.map((d, i) => (
                <div key={d} style={{
                  display: 'grid',
                  gridTemplateColumns: '100px 1fr 110px 110px',
                  alignItems: 'center', gap: 12,
                  padding: '13px 20px',
                  borderBottom: i < days.length - 1 ? `1px solid ${MMS.line2}` : 'none',
                  opacity: hrs[i] ? 1 : 0.55,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{
                      width: 24, height: 14, borderRadius: 999,
                      background: hrs[i] ? MMS.ink : MMS.line, position: 'relative',
                    }}>
                      <div style={{
                        position: 'absolute', top: 2, left: hrs[i] ? 12 : 2,
                        width: 10, height: 10, borderRadius: '50%',
                        background: hrs[i] ? MMS.card : MMS.ink3,
                      }}/>
                    </div>
                    <div style={{ fontWeight: 500, fontSize: 13 }}>{d}</div>
                  </div>
                  <div style={{ fontSize: 12, fontFamily: MMS.mono, color: MMS.ink3 }}>
                    {hrs[i] ? '09:00 – 17:00' : '—'}
                  </div>
                  <div style={{
                    fontFamily: MMS.mono, fontSize: 12,
                    padding: '6px 8px', border: `1px solid ${MMS.line}`, borderRadius: 4,
                    background: MMS.card, textAlign: 'center',
                  }}>{hrs[i] ? '09:00' : '—'}</div>
                  <div style={{
                    fontFamily: MMS.mono, fontSize: 12,
                    padding: '6px 8px', border: `1px solid ${MMS.line}`, borderRadius: 4,
                    background: MMS.card, textAlign: 'center',
                  }}>{hrs[i] ? '17:00' : '—'}</div>
                </div>
              ))}
            </MCard>
            <Eb color={MMS.ink3}>Timezone · Pacific · PDT</Eb>
          </div>

          {/* Right — NL rules as a conversation */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, minHeight: 0 }}>
            <MSectionHead eyebrow="AI rules" title="Teach me, in plain english"/>
            <MCard padded={false} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
              {/* Active rule chips */}
              <div style={{
                padding: '14px 18px', borderBottom: `1px solid ${MMS.line2}`,
                display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center',
              }}>
                <Eb color={MMS.ink3} style={{ marginRight: 4 }}>Active · 5</Eb>
                {[
                  ['no meetings before 10am', 'slate'],
                  ['fridays focus after 1pm', 'slate'],
                  ['15m buffer between meetings', 'moss'],
                  ['weekends off unless urgent', 'moss'],
                  ['away Apr 28–May 2', 'ochre'],
                ].map(([r, t], i) => (
                  <div key={i} style={{
                    display: 'inline-flex', alignItems: 'center', gap: 6,
                    padding: '4px 10px 4px 8px', borderRadius: 999,
                    border: `1px solid ${MMS.line}`, background: MMS.paper,
                    fontSize: 12, color: MMS.ink2, letterSpacing: -0.1,
                  }}>
                    <div style={{
                      width: 5, height: 5, borderRadius: '50%',
                      background: { slate: MMS.slate, moss: MMS.moss, ochre: MMS.ochre }[t],
                    }}/>
                    {r}
                    <span style={{ color: MMS.ink3, fontSize: 11, marginLeft: 2 }}>×</span>
                  </div>
                ))}
              </div>

              {/* Conversation */}
              <div style={{ flex: 1, padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 14, overflow: 'hidden' }}>
                {/* User */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%',
                    background: MMS.coral, color: MMS.card,
                    display: 'grid', placeItems: 'center',
                    fontFamily: MMS.display, fontSize: 12, flexShrink: 0,
                  }}>S</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Eb color={MMS.coral}>You</Eb>
                    <div style={{ fontSize: 13, color: MMS.ink, letterSpacing: -0.1, marginTop: 3, lineHeight: 1.5 }}>
                      also, no calls the week of june 2 — I'll be in london
                    </div>
                  </div>
                </div>

                {/* Bot */}
                <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 26, height: 26, borderRadius: '50%',
                    background: MMS.paper, border: `1px solid ${MMS.line}`,
                    display: 'grid', placeItems: 'center',
                    fontFamily: MMS.display, fontSize: 13, color: MMS.ink2, flexShrink: 0,
                  }}>✱</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Eb color={MMS.slate}>Assistant</Eb>
                    <div style={{ fontSize: 13, color: MMS.ink, letterSpacing: -0.1, marginTop: 3, lineHeight: 1.5 }}>
                      Reading that as{' '}
                      <Tok tone="slate">no bookings</Tok>{' '}
                      from{' '}
                      <Tok tone="ochre">Mon Jun 2</Tok>{' '}
                      through{' '}
                      <Tok tone="ochre">Sun Jun 8</Tok>. I'll add it above. Want me to auto-decline
                      any requests that land in that window, or offer slots the week after?
                    </div>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <MBtn size="sm">Auto-decline</MBtn>
                      <MBtn size="sm" ghost>Offer week of Jun 9</MBtn>
                    </div>
                  </div>
                </div>
              </div>

              {/* Input + helper */}
              <div style={{ padding: '12px 18px 16px', borderTop: `1px solid ${MMS.line2}`, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <MInput placeholder='"no back-to-back calls on tuesdays"' caret action="Send"/>
                <div style={{ fontSize: 11, color: MMS.ink3, letterSpacing: -0.1 }}>
                  Rules layer on top of your weekly hours. Ask{' '}
                  <span style={{ color: MMS.ink2 }}>"why couldn't they book tuesday?"</span>{' '}
                  to see the trace.
                </div>
              </div>
            </MCard>
          </div>
        </div>
      </div>
    </MPage>
  );
}

// ── 3.4  Integrations ────────────────────────────────────────
function MM_Integrations() {
  const apps = [
    { name: 'Google Calendar', status: 'connected', by: 'shawn@goodco.xyz', tone: 'moss', key: 'GC', live: true },
    { name: 'Zoom',            status: 'connected', by: 'auto-create links', tone: 'moss', key: 'ZM', live: true },
    { name: 'Apple Calendar',  status: 'available', by: 'one-way sync', tone: 'ink3', key: 'AC' },
    { name: 'Outlook',         status: 'available', by: 'coming soon', tone: 'ink4', key: 'OL' },
    { name: 'Google Meet',     status: 'available', by: 'free alternative to Zoom', tone: 'ink3', key: 'GM' },
    { name: 'Stripe',          status: 'later',     by: 'paid bookings — post-MVP', tone: 'ink4', key: 'ST' },
  ];
  return (
    <MPage rail={<MTopRail trailing={<div style={{ width: 30, height: 30, borderRadius: '50%', background: MMS.ink, color: MMS.card, display: 'grid', placeItems: 'center', fontFamily: MMS.display, fontSize: 13 }}>S</div>}/>}>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20, minHeight: 0 }}>
        <MSideNav active="Integrations"/>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          <MSectionHead eyebrow="Hooked in" title="Integrations"/>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
            {apps.map((a, i) => (
              <MCard key={i} style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 8,
                  background: a.live ? MMS.ink : MMS.paper,
                  color: a.live ? MMS.card : MMS.ink3,
                  border: `1px solid ${a.live ? MMS.ink : MMS.line}`,
                  display: 'grid', placeItems: 'center',
                  fontFamily: MMS.display, fontSize: 15, letterSpacing: -0.4,
                }}>{a.key}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 500, letterSpacing: -0.1 }}>{a.name}</div>
                  <div style={{ fontSize: 12, color: MMS.ink3, marginTop: 2 }}>{a.by}</div>
                </div>
                {a.live ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: MMS.moss }}/>
                    <Eb color={MMS.moss}>Connected</Eb>
                  </div>
                ) : (
                  <MBtn size="sm">{a.status === 'later' ? 'Notify me' : 'Connect'}</MBtn>
                )}
              </MCard>
            ))}
          </div>
        </div>
      </div>
    </MPage>
  );
}

// ── 3.5  Settings ────────────────────────────────────────────
function MM_Settings() {
  return (
    <MPage rail={<MTopRail trailing={<div style={{ width: 30, height: 30, borderRadius: '50%', background: MMS.ink, color: MMS.card, display: 'grid', placeItems: 'center', fontFamily: MMS.display, fontSize: 13 }}>S</div>}/>}>
      <div style={{ flex: 1, display: 'flex', gap: 20, padding: 20, minHeight: 0 }}>
        <MSideNav active="Settings"/>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16, minHeight: 0 }}>
          <MSectionHead eyebrow="Account" title="Settings"/>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <MCard>
              <Eb color={MMS.ink3}>Profile</Eb>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginTop: 14 }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%',
                  background: MMS.ink, color: MMS.card,
                  display: 'grid', placeItems: 'center',
                  fontFamily: MMS.display, fontSize: 24, letterSpacing: -0.5,
                }}>S</div>
                <div>
                  <div style={{ fontFamily: MMS.display, fontSize: 22, letterSpacing: -0.5 }}>Shawn Chen</div>
                  <div style={{ fontSize: 12, color: MMS.ink3, fontFamily: MMS.mono }}>cal.me/shawn</div>
                </div>
                <MBtn size="sm" style={{ marginLeft: 'auto' }}>Change</MBtn>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 18 }}>
                <MField label="Email" value="shawn@goodco.xyz" mono/>
                <MField label="Timezone" value="Pacific · PDT"/>
                <MField label="Language" value="English"/>
                <MField label="Date format" value="Apr 24, 2026"/>
              </div>
            </MCard>
            <MCard>
              <Eb color={MMS.ink3}>Notifications</Eb>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
                {[
                  ['Email on new booking', true],
                  ['Email on reschedule', true],
                  ['Email on cancellation', true],
                  ['SMS reminders (day of)', false],
                  ['Weekly digest (Mondays)', true],
                  ['Bot summary (end of day)', false],
                ].map(([label, on], i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 0',
                    borderBottom: i < 5 ? `1px solid ${MMS.line2}` : 'none',
                  }}>
                    <div style={{ fontSize: 13, flex: 1, letterSpacing: -0.1 }}>{label}</div>
                    <div style={{
                      width: 28, height: 16, borderRadius: 999,
                      background: on ? MMS.ink : MMS.line, position: 'relative',
                    }}>
                      <div style={{
                        position: 'absolute', top: 2, left: on ? 14 : 2,
                        width: 12, height: 12, borderRadius: '50%',
                        background: on ? MMS.card : MMS.ink3,
                      }}/>
                    </div>
                  </div>
                ))}
              </div>
            </MCard>
          </div>
          <MCard style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div>
              <Eb color={MMS.ink3}>Danger zone</Eb>
              <div style={{ fontSize: 13, color: MMS.ink2, marginTop: 4, letterSpacing: -0.1 }}>
                Export your data or delete your account. This can't be undone.
              </div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
              <MBtn>Export data</MBtn>
              <MBtn destructive>Delete account</MBtn>
            </div>
          </MCard>
        </div>
      </div>
    </MPage>
  );
}

Object.assign(window, {
  MM_Entry, MM_Parsing, MM_Proposals, MM_SlotPicked, MM_Details,
  MM_Conflict, MM_Refine, MM_Confirmed, MM_Empty,
  MM_Signup, MM_Login, MM_Onboarding,
  MM_Dashboard, MM_EventTypes, MM_Availability, MM_Integrations, MM_Settings,
});
