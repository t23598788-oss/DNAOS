#!/bin/bash
# ใช้: ./scripts/audit-pipeline.sh <axis>
# เช่น: ./scripts/audit-pipeline.sh debt
AXIS="${1:?ต้องระบุ axis: debt|pricing|documents|action|connector|domain|...}"

cd "$(dirname "$0")/.."
OUT="reports/pipeline-$AXIS.md"

python3 - "$AXIS" "$OUT" <<'PYEOF'
import json, sys, subprocess, os, re
from pathlib import Path

axis = sys.argv[1]
outfile = sys.argv[2]

d = json.load(open('registry/capability-registry.json'))
caps = d.get('capabilities') if isinstance(d, dict) else d
caps = list(caps.values()) if isinstance(caps, dict) else caps

targets = [c for c in caps if c.get('axis') == axis and c.get('layer') == 'tool']
out = [f"# Pipeline Audit — {axis} ({len(targets)} tools)\n"]

for c in sorted(targets, key=lambda x: x.get('ui_group','')):
    exp = c.get('ExportName', '')
    mod = c.get('OwnerModule', '')
    cost = '💰' if c.get('cost_bearing') else '  '
    out.append(f"\n## {cost} {exp}  ({mod})\n")

    if not os.path.exists(mod):
        out.append(f"_ไม่พบไฟล์ {mod}_\n")
        continue

    src = Path(mod).read_text()

    # 1) Signature
    m = re.search(rf'(export\s+(?:async\s+)?function\s+{re.escape(exp)}[^{{]*\{{[^}}]*\}})', src)
    if m:
        sig = m.group(1)[:600]
        out.append("### ① รับอะไร\n```ts\n" + sig + "\n```\n")

    # 2) Calls
    body_m = re.search(rf'export\s+(?:async\s+)?function\s+{re.escape(exp)}[\s\S]*?\n\}}', src)
    calls = set()
    if body_m:
        body = body_m.group(0)
        for fn in re.findall(r'\b(calc[A-Z]\w+|build[A-Z]\w+|try[A-Z]\w+|resolve[A-Z]\w+|check[A-Z]\w+|find[A-Z]\w+|select[A-Z]\w+|execute[A-Z]\w+|preview[A-Z]\w+|run[A-Z]\w+|load[A-Z]\w+|generate[A-Z]\w+|apply[A-Z]\w+|dispatch[A-Z]\w+)\b', body):
            if fn != exp:
                calls.add(fn)
    out.append("### ② เรียกอะไรต่อ\n" + ("\n".join(f"- `{c}`" for c in sorted(calls)) if calls else "_ไม่เรียกฟังก์ชันอื่น_") + "\n")

    # 3) Returns
    if body_m:
        returns = re.findall(r'return\s*\{[^}]{0,300}', body_m.group(0))
        if returns:
            out.append("### ③ ส่งอะไรกลับ\n```ts\n" + returns[0][:300] + "\n```\n")

    # 4) Callers
    try:
        r = subprocess.run(['grep','-rn', f'{exp}(', 'app/','core/','engines/','gateway/','services/','cognitive/','components/'],
                          capture_output=True, text=True, timeout=10)
        callers = [l for l in r.stdout.split('\n') if l and '.bak.' not in l and not l.startswith(f'{mod}:')]
    except: callers = []
    out.append("### ④ ใครเรียก\n" + ("\n".join(f"- `{l}`" for l in callers[:10]) if callers else "_❌ ไม่มีใครเรียก_") + "\n")

    out.append("---\n")

Path(outfile).write_text('\n'.join(out))
print(f"✅ {outfile}")
PYEOF

echo "เปิดดู: open $OUT"
