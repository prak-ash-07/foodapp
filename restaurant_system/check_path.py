from pathlib import Path

try:
    Path("core/templates/dashboard.html").stat()
    print("✅ Template exists!")
except OSError as e:
    print("❌ Invalid path:", e)