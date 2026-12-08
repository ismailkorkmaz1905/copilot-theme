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
    rev: 2,
    title: 'Meeting notes from transcript',
    text: `Goal: Prepare meeting notes from the meeting transcript I paste below.
Context: Follow MEETING-NOTES.md in this project's files exactly: sources, analysis rules, email format, Smartsheet reconciliation and the checklist. Read the whole file before you start. If you cannot find MEETING-NOTES.md, tell me and stop.
Source: The transcript below.
Expectations:
1. Draft the client email exactly as MEETING-NOTES.md describes.
2. Then ask me for the latest Smartsheet export as MEETING-NOTES.md describes, and after I paste it, give me the Smartsheet updates in its paste-ready format.
3. Finish with the Turkish checklist from MEETING-NOTES.md.

Transcript:
`
  },
  {
    id: 'draft-a-reply',
    rev: 2,
    title: 'Draft a reply',
    text: `Goal: Draft a reply to this email.
Context: Professional, friendly and short. Clear next steps. Follow the "Emails" rules in OPERATING-MANUAL.md in this project's files.
Source: The email I have open or reference below.
Expectations:
- Answer every question in the email; if I need to confirm something, leave a [placeholder].
- Restate agreed actions with owners and dates.
- No more than 150 words unless the email needs more.
- Output: the subject line, then the body as rendered HTML in this chat, ready to copy into Outlook. Inline styles only, no font-family or font-size, no signature block.
- Do NOT create an Outlook draft and do not save anything to my mailbox.`
  }
];
