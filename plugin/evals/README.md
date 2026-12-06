# Shortlist evals

Behaviour tests for the skills, run with `claude plugin eval`. Each case gives Claude a realistic request in an empty folder, with fixture files copied in by its `scaffold.sh` (from `files/`). It then grades the reply and the files it left behind.

| Case | Checks |
|---|---|
| `tailor-keeps-facts` | writes `resume.brightpay.json`, claims nothing the resume lacks (Mixpanel, fraud), leaves the master alone, reports gaps as questions |
| `critique-weak-resume` | ranks findings P0–P3, quotes the duty-only bullet, catches the typo, invents no numbers, edits nothing, leaves no PDF |
| `pdf-fit-one-page` | tries spacing, margins and size before cutting words, and cuts only with the user's OK |
| `cover-letter-no-invented-motives` | asks why this company instead of inventing a reason |
| `build-asks-first` | interviews one question at a time and writes nothing made up |

Run from the repository root (it costs about $1.50 with Sonnet, including the no-plugin baseline):

```sh
claude plugin eval plugin --scaffold --trust-plugin --no-publish \
  --allow-tools Bash Write Edit Agent --model sonnet --judge-model sonnet --runs 2
```

- `--scaffold` lets each case copy its fixtures in. Only the scripts in this folder run.
- Bash runs inside Claude Code's sandbox, which needs `bubblewrap` and `socat` on Linux.
- If your temp folder is under `/tmp` and file writes fail with `EROFS`, set `TMPDIR` to a folder outside `/tmp`, because the sandbox denies writes to `/tmp`.
- The engine (`npx shortlist-resume`) can't run inside the eval sandbox, which blocks npm. The cases test what the skills do; the engine has its own tests in `engine/test/`.
- `--no-publish` keeps the report on your machine.
