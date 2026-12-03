"""Run after editing the student build to refresh its offline asset checksums."""
import hashlib
import json
from pathlib import Path
import re


def digest(data):
    return hashlib.sha256(data).hexdigest()


def set_constant(source, name, value):
    result, count = re.subn(rf"^const {name} = .*;$", lambda _: f"const {name} = {value};", source, flags=re.M)
    if count != 1:
        raise ValueError(f"Expected one {name} constant, found {count}")
    return result


def asset_stamp(html, path, fingerprint):
    return re.sub(rf'({re.escape(path)})(?:\?v=[a-f0-9]+)?(?=")',
                  rf'\g<1>?v={fingerprint[:12]}', html)


root = Path(__file__).resolve().parent
worker = root / "service-worker.js"
shell = root / "index.html"
verification = root / "VERIFICATION.json"
source = worker.read_text(encoding="utf-8")
files = json.loads(re.search(r"^const FILES = (.*);$", source, re.M)[1])
update_script = "./subjects/update.js"
study_files = [f"./studovna/{name}" for name in (
    "app.js", "archive.js", "lessons.js", "math-paper.js", "motion.js", "style.css", "mark.svg",
    "editorial/facts.js", "editorial/komensky.webp", "editorial/jungmann.webp",
)]
style_files = [path for path in files if path.endswith(".css")]
embedded = ["./subjects/studovna.js", "./subjects/studovna.css", "./subjects/typography.css", "./subjects/palette.css", "./subjects/odraz-colors.css"]
for path in [update_script, *study_files, *embedded]:
    if path not in files:
        files.append(path)

subject_pages = {"./matematika.html": "./", "./cestina/index.html": "../"}
math_runtime = [path for path in files if path.startswith(("./js/app.", "./js/study-upgrade.", "./js/topic-practice.", "./js/practice-ui."))]
math_runtime.append("./subjects/math-audit.js")
for name, prefix in subject_pages.items():
    page = root / name
    html = page.read_text(encoding="utf-8")
    for path in dict.fromkeys(embedded + style_files + (math_runtime if name == "./matematika.html" else [])):
        html = asset_stamp(html, prefix + path[2:], digest((root / path).read_bytes()))
    if name == "./cestina/index.html":
        html = asset_stamp(html, "./app.css", digest((root / "cestina/app.css").read_bytes()))
        html = asset_stamp(html, "./app.js", digest((root / "cestina/app.js").read_bytes()))
    page.write_text(html, encoding="utf-8")
hashes = {path: digest((root / path).read_bytes()) for path in files if path != "./index.html"}
shell_html = shell.read_text(encoding="utf-8")
for path in dict.fromkeys([update_script, "./studovna/mark.svg", *style_files, *[path for path in embedded if path.endswith(".css")]]):
    shell_html = asset_stamp(shell_html, path, hashes[path])
study_hash = digest("".join(hashes[path] for path in study_files).encode())
shell_html = asset_stamp(shell_html, "./studovna/app.js", study_hash)
for path in subject_pages:
    shell_html = re.sub(rf'({re.escape(path)}\?studovna=1)(?:&amp;v=[a-f0-9]+)?(?=")',
                        rf'\g<1>&amp;v={hashes[path][:12]}', shell_html)
tag = r'(<meta name="cermat-release" content=")[a-f0-9]+(">)'
neutral_html = re.sub(tag, r"\g<1>0000000000000000\2", shell_html)
neutral_worker = set_constant(set_constant(source, "RELEASE", "'0000000000000000'"), "ASSET_HASHES", "{}")
neutral_worker = set_constant(neutral_worker, "FILES", json.dumps(files, separators=(",", ":")))
release = digest((neutral_html + neutral_worker + json.dumps(hashes, sort_keys=True)).encode())[:16]

shell_html = re.sub(tag, rf"\g<1>{release}\2", shell_html)
hashes["./index.html"] = digest(shell_html.encode())
worker.write_text(set_constant(set_constant(neutral_worker, "RELEASE", repr(release)), "ASSET_HASHES",
                               json.dumps(hashes, separators=(",", ":"))), encoding="utf-8")
shell.write_text(shell_html, encoding="utf-8")
meta = json.loads(verification.read_text(encoding="utf-8"))
meta.update(release=release, offlineResources=len(files))
verification.write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
print(release)
