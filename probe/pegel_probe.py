"""Einmaliger Test: holt VisiTab2.htm und legt den Rohinhalt als Datei ab (kein Log-Dump)."""
import os, sys, requests
r = requests.get("https://faehre2.de/fileadmin/wdr/pegel/VisiTab2.htm",
                 auth=(os.environ["WDR_USER"], os.environ["WDR_PASS"]), timeout=30)
print("HTTP", r.status_code, r.headers.get("content-type"), len(r.content), r.headers.get("last-modified"))
open("pegel_raw.htm", "wb").write(r.content)
sys.exit(0 if r.ok else 1)
