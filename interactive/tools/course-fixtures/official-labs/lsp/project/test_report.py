from app import report
from scorekit import scale_score


def test_scale():
    assert scale_score(12) == 60
    assert report([12, 16, 20]) == 80
