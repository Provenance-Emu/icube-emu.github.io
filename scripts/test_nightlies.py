import unittest

from nightlies import select


def release(tag, numbers):
    return dict(tag_name=tag, draft=False, body="", assets=[
        dict(name=f"Non-Jailbroken-{n}.ipa" if tag == "alpha" else "Non-Jailbroken.ipa",
             updated_at=tag, digest=str(n), size=42, state="uploaded", browser_download_url=tag)
        for n in numbers
    ])


class ArchiveTests(unittest.TestCase):
    def test_pin_history_independent_of_release_order(self):
        releases = [release("alpha", [8, 9, 10]), release("alpha-9", [9]),
                    release("alpha-10", [10]), release("alpha-7", [7])]
        for order in (releases, reversed(releases)):
            versions = select(order)
            self.assertEqual([v["browser_download_url"] for v in versions],
                             ["alpha", "alpha-9", "alpha", "alpha-7"])
            self.assertEqual(versions[1]["updated_at"], "alpha")

    def test_conflicting_bytes_are_not_interchangeable(self):
        with self.assertRaises(ValueError):
            select([release("alpha", [9]), release("alpha-9", [8])])
