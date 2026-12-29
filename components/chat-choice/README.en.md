---
summary: Choose what to say next; see how the talk goes on
steps: lines, question, summary
props:
  fade: seconds
example: {"people": {"a": {"name": "Staff"}, "b": {"name": "Customer"}}, "lines": [{"who": "b", "text": "It has stopped working."}], "ask": "What do you say first?", "who": "a", "choices": [{"text": "Do you have the receipt?", "then": [{"who": "b", "text": "An apology first, please."}]}, {"text": "I am sorry.", "then": [{"who": "b", "text": "Can it be repaired?"}]}], "example": 1}
---

For how wording changes the reply (service, advice). Without a choice: `m-chat`.

Child JSON: `{"people", "lines", "ask", "who", "choices": [{"text", "then": [lines], "note"?, "face"?}], "example", "answer"?}`

- people, lines: as in `m-chat`; 1–2 lines before the question
- choices: 2–4; `who` says `text`; `then`: 1–3 lines; `note`: a remark
- `example` (required): index of the choice shown in summary, video and print; the script follows it
- `answer`: only if one is right
- Print shows only the example; put the others in the book text
- Script, `cast`: as in `m-chat`. Second choice: more slides, `m-menu`

<!-- llm: omit -->
Notes for authors of parts (check with dev)

- Steps: lines, question, summary, the same whatever is chosen. Autoplay stops at the question
- Viewer state (spec §8.4): the first choice is marked "Your choice"; later presses only compare. Kept on the slide, cleared on `ctx.entered`; `ctx.reset` only drops focus
- Answers: arriving at the summary after choosing calls `ctx.answer("q", correct, text)` once with the first choice (`null` without `answer`); again after going back; never in video or print
- Size: branches share one place, so the longest decides; if 27 px does not fit, `size` names it
- Choices are buttons (52 px high or more; Tab, Enter, Space); what follows is announced (aria-live)
- Nothing ahead under preview (`static preview = "none"`)
<!-- llm: end -->

The demo is `demo.html` (a fictional shop).
