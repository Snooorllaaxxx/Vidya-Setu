import json
import sys
import zipfile

manifest, lesson, output = sys.argv[1:]
with zipfile.ZipFile(output, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
    for path, name in [(manifest, "manifest.json"), (lesson, "lesson.json")]:
        with open(path, encoding="utf-8") as source:
            data = json.dumps(json.load(source), ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        entry = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
        entry.compress_type = zipfile.ZIP_DEFLATED
        archive.writestr(entry, data)
