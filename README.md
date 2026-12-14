# Focus timer

A sample app plugin for Burble: a study timer in the sidebar. It shows the
whole plugin API in about a hundred lines of plain JavaScript, with no build
step.

- **Permissions:** `notes:create`, to write the day's sessions to a new note
  when you ask it to. It reads no notes and reaches no network.
- **Commands:** "Start a focus session" and "Stop the timer", in Burble's
  command menu.

To try it before it is in the directory, push this folder to a GitHub
repository, tag it `1.0.0`, and use **Plugins → Browse → Add from GitHub**.
