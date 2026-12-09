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
    rev: 2,
    title: 'Prepare for a meeting',
    text: `Goal: Prepare me for a meeting about [SUBJECT] [on DATE / with TEAM].
Context: I want to walk in knowing the status, open points and what I must push for.
Source: The meeting invite, related emails, Teams chats and channel messages, earlier meeting recordings and transcripts, and changed files in OneDrive/SharePoint since we last discussed this.
Expectations:
- Purpose of the meeting in one sentence.
- What happened since we last discussed this: done, in progress, blocked.
- Open action items per owner.
- Likely questions I'll be asked, with suggested answers.
- 3 points I should raise, and risks or sensitive points to be careful about.
Keep it under one page. Link the source for each point. If you find nothing for a section, say so; do not guess.`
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
  },
  {
    id: 'gather-context-on-a-subject',
    title: 'Gather all context on a subject',
    text: `Subject: [SUBJECT]

Goal: Find everything I have access to about this subject so I understand it fully.
Source: Emails, Teams chats and channel messages, meetings, recordings and transcripts, and files in OneDrive/SharePoint. Look back [90 days] unless older items are clearly relevant.
Expectations:
1. Summary: what this is about and where it stands now (5 lines max).
2. Timeline: key events with dates, newest first.
3. People involved and their role.
4. Decisions made, and open questions still unresolved.
5. Action items: who owes what, by when, and which ones are on me.
6. Sources: link every item you used.
If sources conflict, flag it. If you find nothing for a section, say so; do not guess.`
  },
  {
    id: 'pick-up-an-email-thread',
    title: 'Pick up an email thread',
    text: `Goal: Help me pick up this email thread: [SUBJECT, or sender + date, or paste the email below]
Source: The full thread, earlier emails on the same topic, related Teams chats, meetings where it was discussed, and any linked files.
Expectations:
1. Reconstruct the full context in a short summary.
2. What the sender actually needs from me, and by when.
3. What I already committed to or said earlier on this topic.
4. Anything I'd be expected to know but might have missed.
5. A short reply that moves it forward, following the "Emails" rules in OPERATING-MANUAL.md in this project's files. Mark facts you are unsure about with [CHECK]. Output the subject line, then the body as rendered HTML in this chat, inline styles only, no font-family or font-size, no signature block. Do NOT create an Outlook draft.
Cite sources with links.`
  },
  {
    id: 'catch-up-after-leave',
    title: 'Catch up after leave',
    text: `Goal: I was on leave from [START DATE] to [END DATE]. Catch me up on everything that happened while I was away.
Source: Everything I have access to dated in that period: emails (including meeting recap emails from Fathom or other note takers), Teams chats and channel messages, Teams meeting recordings, transcripts and recaps, and Fathom notes or files in OneDrive/SharePoint. Include items still open from just before my leave.
Expectations:
1. Top 5: the most important things I must know first, one line each.
2. Needs my action: a table with columns Priority (High / Medium / Low) | What | From | Due date | Source link. Highest priority first. Overdue items on top.
3. Decisions made while I was away that affect me or my work, with the meeting or thread where they were made.
4. Meetings I missed: one or two lines each, plus anything assigned to me.
5. FYI: everything else worth knowing, grouped by topic, short.
6. Threads where someone is still waiting for my reply.
Rank by importance, not by date. Link every item. Use "not stated" for missing owners or dates. If you find nothing for a section, say so; do not guess.`
  }
];
