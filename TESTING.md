# Release checks

## Browser

The shared game code was exercised in Chromium directly from the local folder and through HTTP under a project subpath. The regression harness is in [test/arcade.cjs](test/arcade.cjs).

| Check | Observed result |
| --- | --- |
| Naughty Student | Reached the third prank and finished with all three hearts. Replayed, lost hearts, paused, changed language and resumed. Verified pointer, touch and Space input. |
| Wrong Answer Only | Five wrong answers scored 250. The score appeared in the share text. |
| Telugu Funny Quiz | Five correct answers earned 325 with immediate responses. Switching languages kept the same choices. A forced timeout selected no answer and locked the question. |
| Truth or Dare | Two participants finished with 50 and 100 after one pass and three completions. Team score was 150. |
| Lucky Spin | Checked the wheel angle against each selected segment, including pause and language switch. Skipped one challenge and verified the other two rewards. |
| Local data | Reload retained the player name, Telugu preference, all five game records, daily completion and six achievements. |
| Layout and navigation | Checked the homepage at widths from 320 to 1440 pixels. Tested the catalog, details, About, Contact, Android download, leaderboard and game screens. |
| Download | Browser finished downloading TeluguFunnyGames.apk from the relative link. |

The tests use a mix of real-time rounds and deliberate state changes for otherwise slow failure branches. Additional checks covered all five instruction dialogs, a six-player round with twelve distinct dares and a final team score of 600, and a literal answer that scored zero in Wrong Answer Only. The contact draft and copy actions were tested with simulated destinations. No messages were sent.

## Android

- Flutter static analysis returned no issues.
- APK SHA-256 is `6FB3C3DD7040B2AA9351DB8EB2B4F45709F902F9BEA6BE3BDB10E51BC413C484`.
- The Android SDK signature verifier accepted the release. The manifest targets API 36, supports API 24+, and requests no Internet permission.
- The APK contains the HTML, scripts, CSS, fonts, notices and artwork. An automated comparison checked each bundled file against the website.
- The signed app installed in an Android 14 x86-64 emulator. With airplane mode enabled and no active network, the classroom responded to touch, the timer ran, and the round awarded 76 points and the First Bell achievement. Share Score opened the Android chooser. No message was sent.

The emulator had a temporary Android System UI startup delay on first boot. This run did not benchmark physical phones, verify public hosting or send an email. All five games were played through the shared browser implementation. The native gameplay check focused on Naughty Student.

