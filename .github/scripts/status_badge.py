"""Test status badge: python status_badge.py <label> <job status: success|failure|cancelled> <out.svg>"""
import sys

from badge import render

ok = sys.argv[2] == "success"
render(sys.argv[1], "passing" if ok else "failing", "#4c1" if ok else "#e05d44", sys.argv[3])
