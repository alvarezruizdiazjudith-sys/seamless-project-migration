"""No Android SDK needed: protect identity, native component names and permissions."""
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree as ET

from beta_manifest import ANDROID, BETA, ORIGINAL, beta_manifest

ROOT = Path(__file__).resolve().parent


class BetaManifestTest(unittest.TestCase):
    def test_only_beta_identity_changes(self):
        source = ROOT / "AndroidManifest.xml"
        original_bytes = source.read_bytes()
        original = ET.fromstring(original_bytes)
        with tempfile.TemporaryDirectory() as tmp:
            generated = Path(tmp) / "AndroidManifest.xml"
            beta_manifest(source, generated)
            beta = ET.parse(generated).getroot()
        self.assertEqual(source.read_bytes(), original_bytes)
        self.assertEqual(original.get("package"), ORIGINAL)
        self.assertEqual(beta.get("package"), BETA)
        self.assertEqual(beta.get(ANDROID + "versionCode"), original.get(ANDROID + "versionCode"))
        self.assertEqual(beta.get(ANDROID + "versionName"), original.get(ANDROID + "versionName") + "-beta")
        app = beta.find("application")
        self.assertEqual(app.get(ANDROID + "label"), "ATHENE Beta")
        self.assertEqual(app.find("activity").get(ANDROID + "name"), ORIGINAL + ".Main")
        self.assertEqual({r.get(ANDROID + "name") for r in app.findall("receiver")}, {ORIGINAL + ".Reminder", ORIGINAL + ".HealthWidget"})
        # Undo precisely the allowed changes to compare all security/SDK/intent declarations.
        beta.set("package", ORIGINAL)
        beta.set(ANDROID + "versionName", original.get(ANDROID + "versionName"))
        app.set(ANDROID + "label", original.find("application").get(ANDROID + "label"))
        for component in app:
            name = component.get(ANDROID + "name")
            if name and name.startswith(ORIGINAL + "."):
                component.set(ANDROID + "name", name[len(ORIGINAL):])
        self.assertEqual(ET.tostring(beta), ET.tostring(original))


if __name__ == "__main__":
    unittest.main()
