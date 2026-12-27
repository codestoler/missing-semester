"""Compare the cost of repeated scans and a single counting pass."""
from collections import Counter
from time import perf_counter


def scans(rows):
    return {key: rows.count(key) for key in set(rows)}


def one_pass(rows):
    return dict(Counter(rows))


rows = [i % 200 for i in range(16000)]
counts = []
for algorithm in (scans, one_pass):
    start = perf_counter()
    counts.append(algorithm(rows))
    print(algorithm.__name__, round(perf_counter() - start, 5), "seconds")
assert counts[0] == counts[1]
print("verified", len(counts[0]), "distinct keys")
