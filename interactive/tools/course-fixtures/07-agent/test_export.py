import csv
import io
import unittest
from exporter import export_titles


def read_export(titles):
    return list(csv.reader(io.StringIO(export_titles(titles))))


class ExportTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(read_export([]), [["title"]])

    def test_order_and_duplicates(self):
        self.assertEqual(read_export(["B", "A", "B"]), [["title"], ["B"], ["A"], ["B"]])

    def test_punctuation(self):
        title = 'Volume "A", part 2'
        self.assertEqual(read_export([title]), [["title"], [title]])
