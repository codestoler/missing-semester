import argparse
import os
from reading_tags import tagged


def main():
    parser = argparse.ArgumentParser(description="Label a reading record")
    parser.add_argument("title")
    args = parser.parse_args()
    print(tagged(os.environ.get("BOOK_PREFIX", "BOOK"), args.title))
