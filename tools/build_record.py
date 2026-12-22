"""Turn docs/verification.json into a readable table. Run after pytest."""
import json
import pathlib

root = pathlib.Path(__file__).parents[1]
rows = json.loads((root / "docs/verification.json").read_text(encoding="utf-8"))
md = ["# Verification matrix", "", "Written by `tools/build_record.py` from the last full test run.", "",
      "| ID | Requirement | Method | Test | Result | Evidence |", "|---|---|---|---|---|---|"]
for r in rows:
    md.append(f"| {r['id']} | {r['text']} | {r['method']} | {'<br>'.join('`'+t+'`' for t in r['tests'])} "
              f"| {'Pass' if r['passed'] else 'FAIL'} | {'<br>'.join(r['evidence'])} |")
(root / "docs/verification.md").write_text("\n".join(md) + "\n", encoding="utf-8")
