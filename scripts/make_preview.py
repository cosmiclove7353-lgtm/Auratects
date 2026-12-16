"""Turn the static export in ./out into a self-contained preview in ./preview-out
(no leading-underscore paths, all URLs relative, a <base> tag per page).
Run after: NEXT_PUBLIC_PREVIEW=1 NEXT_PUBLIC_ASSET_BASE= STATIC_EXPORT=1 npx next build"""
import os, re, shutil, sys
src, dst = "out", "preview-out"
shutil.rmtree(dst, ignore_errors=True)
shutil.copytree(src, dst)
os.rename(f"{dst}/_next", f"{dst}/next-static")
for junk in ["_not-found", "404"]:
    shutil.rmtree(f"{dst}/{junk}", ignore_errors=True)
for d, _, fs in os.walk(dst):
    for f in fs:
        p = os.path.join(d, f)
        if f.startswith("__next"):
            os.remove(p); continue
        if not f.endswith((".html", ".js", ".css", ".txt")):
            continue
        s = open(p, encoding="utf-8").read()
        s = s.replace("/_next/", "next-static/")
        if f.endswith(".html"):
            depth = os.path.relpath(d, dst).count(os.sep) + (0 if os.path.relpath(d, dst) == "." else 1)
            base = "../" * depth or "./"
            s = re.sub(r'(?<=["\s,(])/(media|brand|next-static|favicon\.ico|icon\.png)', r'\1', s)
            s = re.sub(r'(=")next-static', r'\1next-static', s)
            s = s.replace("<head>", f'<head><base href="{base}">', 1)
        open(p, "w", encoding="utf-8").write(s)
print(sum(len(fs) for _, _, fs in os.walk(dst)), "files")
