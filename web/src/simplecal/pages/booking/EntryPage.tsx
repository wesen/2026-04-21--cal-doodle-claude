import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Chip,
  Input,
  WeekHead,
  Summary,
  Calendar,
} from "../../components";

export function EntryPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Tell me when works in plain english, or pick a slot on the right." />}
            messages={
              <>
                <Message from="bot" time="now">
                  Hi — when works for you? Plain english is fine.
                </Message>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 14 }}>
                  {["evenings", "weekends", "mornings next week", "tomorrow afternoon"].map((s) => (
                    <Chip key={s}>{s}</Chip>
                  ))}
                </div>
              </>
            }
            input={<Input placeholder='"fri after 5 + sat morning"' caret />}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary lead="Nothing booked yet — pick or describe" trail="9 openings this week" />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} />
            </div>
          </>
        }
      />
    </Page>
  );
}
