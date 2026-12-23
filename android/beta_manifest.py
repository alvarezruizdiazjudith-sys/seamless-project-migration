"""Generate a separate Android application ID without changing the Java namespace."""
from pathlib import Path
import sys
from xml.etree import ElementTree as ET

NS = "http://schemas.android.com/apk/res/android"
ANDROID = "{" + NS + "}"
ORIGINAL = "app.seamlessprojectmigration.qtmns4.personal"
BETA = ORIGINAL + ".beta"
ET.register_namespace("android", NS)


def beta_manifest(source: Path, destination: Path) -> None:
    tree = ET.parse(source)
    root = tree.getroot()
    if root.get("package") != ORIGINAL:
        raise ValueError("Unexpected original package; refusing to build Beta")
    root.set("package", BETA)
    root.set(ANDROID + "versionName", root.attrib[ANDROID + "versionName"] + "-beta")
    app = root.find("application")
    if app is None:
        raise ValueError("Missing application")
    app.set(ANDROID + "label", "ATHENE Beta")
    # Java/dex stays in the original namespace. Relative component names otherwise
    # resolve against the new manifest package and cause an Android launch crash.
    for component in app:
        if component.tag in ("activity", "activity-alias", "receiver", "service", "provider"):
            for attr in ("name", "targetActivity"):
                key = ANDROID + attr
                name = component.get(key)
                if name and name.startswith("."):
                    component.set(key, ORIGINAL + name)
                elif name and "." not in name:
                    component.set(key, ORIGINAL + "." + name)
    tree.write(destination, encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python3 android/beta_manifest.py original.xml destination.xml")
    beta_manifest(Path(sys.argv[1]), Path(sys.argv[2]))
