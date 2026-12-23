import pathlib
css=pathlib.Path('dist/main.css').read_text(); js=pathlib.Path('dist/main.js').read_text().replace('</script','<\\/script')
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Personality Hire — Team Building Platform</title>
<meta name="claude:search" content="An interactive two-sided prototype of an AI-assisted internal team-building platform. Managers create projects, publish open challenges, review applicants, compare explainable AI team options, send invitations and get team insights. Employees discover strengths through games, explore internal opportunities, apply by playing, track applications, accept invitations and join teams. Shared state links both sides.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>{css}</style></head>
<body><div id="root"><p style="font:600 16px system-ui;color:#182C4D;padding:40px;text-align:center">Loading…</p></div>
<script>{js}</script></body></html>'''
pathlib.Path('dist/index.html').write_text(html); print(len(html))
