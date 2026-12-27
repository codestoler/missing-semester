import argparse
import os

parser = argparse.ArgumentParser(description="Label a reading record")
parser.add_argument("title")
args = parser.parse_args()
print(f"{os.environ.get('BOOK_PREFIX', 'BOOK')}: {args.title}")
