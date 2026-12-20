"""Einmaliger Test: holt VisiTab2.htm; gibt nur Kopf + Wyk-Zeilen aus (minimal)."""
import os, re, sys, requests
r = requests.get("https://faehre2.de/fileadmin/wdr/pegel/VisiTab2.htm",
                 auth=(os.environ["WDR_USER"], os.environ["WDR_PASS"]), timeout=30)
print("HTTP", r.status_code, r.headers.get("content-type"), len(r.content), r.headers.get("last-modified"))
if not r.ok: sys.exit(1)
t = r.content.decode(r.encoding or "windows-1252", "replace")
print("---HEAD---"); print(t[:700])
rows = re.findall(r"<tr\b.*?</tr>", t, re.I | re.S)
print("rows", len(rows))
print("---KOPFZEILEN---")
for x in rows[:3]: print(x[:600])
print("---WYK---")
for x in rows:
    if "Wyk" in x: print(x[:600])
