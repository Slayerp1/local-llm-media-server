"""Coverage badge: python coverage_badge.py <percent> <out.svg> [label]"""
import sys

from badge import render

pct = int(float(sys.argv[1]) + 0.5)
color = "#4c1" if pct >= 90 else "#97ca00" if pct >= 80 else "#dfb317" if pct >= 70 else "#fe7d37" if pct >= 50 else "#e05d44"
render(sys.argv[3] if len(sys.argv) > 3 else "coverage", f"{pct}%", color, sys.argv[2])
