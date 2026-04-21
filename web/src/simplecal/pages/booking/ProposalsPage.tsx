import {
  Page,
  BookingBody,
  ChatCard,
  Host,
  Message,
  Token,
  Input,
  WeekHead,
  Summary,
  Calendar,
} from "../../components";
import { DEFAULT_PROPOSALS } from "../../data/fixtures";

export function ProposalsPage() {
  return (
    <Page>
      <BookingBody
        chat={
          <ChatCard
            host={<Host blurb="Four openings match. Tap one, or narrow further." />}
            messages={
              <>
                <Message from="user" time="2:04">
                  Free <Token tone="coral">fridays after 5</Token> and{" "}
                  <Token tone="coral">saturdays before dinner</Token>.
                </Message>
                <Message from="bot" time="2:04" last>
                  Reading as <Token tone="slate">Fri ≥ 17:00</Token> and{" "}
                  <Token tone="slate">Sat &lt; 18:00</Token>. Found <b>4 openings</b> — highlighted on the grid.
                </Message>
              </>
            }
            input={<Input placeholder='"any earlier?"' caret />}
            footer="⏎ send · ⌘⏎ book highlighted"
          />
        }
        right={
          <>
            <WeekHead />
            <Summary
              dot="coral"
              lead={
                <span>
                  4 proposals ·{" "}
                  <Token tone="coral" plain>
                    tap to select
                  </Token>
                </span>
              }
              trail="Picks: Fri 5·00 · Fri 6·00 · Sat 11·00 · Sat 3·00"
            />
            <div style={{ flex: 1, minHeight: 0, display: "flex" }}>
              <Calendar width={880} height={560} slots={DEFAULT_PROPOSALS} />
            </div>
          </>
        }
      />
    </Page>
  );
}
