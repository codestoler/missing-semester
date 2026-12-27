import unittest
from labels import initials


class InitialTests(unittest.TestCase):
    def test_two_words(self):
        self.assertEqual(initials("Lin Bo"), "LB")

    def test_blank_name(self):
        self.assertEqual(initials("   "), "")
