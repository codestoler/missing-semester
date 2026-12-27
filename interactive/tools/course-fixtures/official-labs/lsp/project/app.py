from statistics import mean

from scorekit import scale_score


def report(points):
    """Return the average of normalized scores."""
    return mean(scale_score(item) for item in points)


if __name__ == "__main__":
    print(report([12, 16, 20]))
