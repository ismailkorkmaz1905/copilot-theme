// Default prompts. Users edit their own copy in the Prompts page; this list is only the starting set.
const CT_SEED_PROMPTS = [
  {
    id: 'review-email-thread-bu-country-lens',
    title: 'Review email thread (BU / country lens)',
    text: `Goal: Review this email thread and show what differs per business unit / country.
Context: We work with four country BUs: SG, MY, PH and TH. Requirements, owners and local rules can differ between them.
Source: The email thread I have open or reference below. Use only what is in the thread; if something is not stated, say "not stated".
Expectations:
1. One-paragraph summary of the thread.
2. Table with columns: Topic | SG | MY | PH | TH | Notes. Mark items that apply to all BUs as "All".
3. Owners and due dates per BU, if mentioned.
4. Conflicts or inconsistencies between BUs, and open questions I should ask.
5. Local rules or exceptions (legal, tax, calendar, process) mentioned for a specific country.
Keep it concise. Do not invent owners or dates.`
  },
  {
    id: 'summarize-email-with-action-items',
    title: 'Summarize email with action items',
    text: `Goal: Summarize this email or thread so I can act on it in two minutes.
Context: I need to know what is expected from me and from others.
Source: The email or thread I have open or reference below.
Expectations:
- 3 to 5 bullet summary.
- Action items as a table: Owner | Action | Due date | Status. Use "not stated" when missing.
- Decisions made, and decisions still open.
- Anything that needs a reply from me, with a suggested one-line answer.`
  },
  {
    id: 'prepare-for-a-meeting',
    title: 'Prepare for a meeting',
    text: `Goal: Prepare me for my next meeting.
Context: I want to walk in knowing the status, open points and what I must push for.
Source: The meeting invite, related emails, chats and files from the last 30 days, and the project log if there is one.
Expectations:
- Purpose of the meeting in one sentence.
- Status since the last meeting: done, in progress, blocked.
- Open action items per owner.
- 3 to 5 questions or decisions I should raise.
- Risks or sensitive points to be careful about.
Cite the source (email, chat, file) for each point.`
  },
  {
    id: 'meeting-notes-from-transcript',
    title: 'Meeting notes from transcript',
    text: `Goal: Turn the meeting transcript I paste below into client-ready meeting notes.
Context: The notes go to the client by email. A freeform summary is not acceptable. Talk to me in Turkish; the email itself is English.
Source: Only the transcript below. Speaker labels can be wrong (shared meeting-room accounts, auto labels): flag doubtful attributions to me. If the transcript looks partial, say so before drafting.
Expectations:
1. Group by topic, not chronology. Drop small talk. Keep names, codes, quantities and dates exact.
2. Per topic, separate facts, decisions, open questions and pending validations. A decision only when clearly agreed; suggestions are open questions.
3. Action items table: Owner | Action | Due date | Status. Only clear commitments, each starting with a verb, no duplicates. Owner only if explicitly assigned or accepted, else "Pending". Due date only if stated or clearly calculable from the meeting date, else "To be confirmed". Status "Open".
4. Key risks / notes: only risks raised or clearly implied.
5. Email layout: "Subject: Meeting Notes - {title} ({date})", a short greeting and thank-you line, the notes, the action table, risks, a closing line and "Kind regards," with my first name. Give it as rendered HTML in the chat with inline styles and bordered tables, no font-family, no signature block. Do not create an Outlook draft.
6. After the email, in Turkish: a checklist of what I should double-check before sending (guessed owners, "Pending" owners, statements that open or close an option for the client), and any decisions worth adding to the project log.
Do not invent anything that is not in the transcript.

Transcript:
`
  },
  {
    id: 'draft-a-reply',
    title: 'Draft a reply',
    text: `Goal: Draft a reply to this email.
Context: Professional, friendly and short. Clear next steps.
Source: The email I have open or reference below.
Expectations:
- Answer every question in the email; if I need to confirm something, leave a [placeholder].
- Restate agreed actions with owners and dates.
- No more than 150 words unless the email needs more.
- Give me the subject line and the body only.`
  }
];
