"""Workshop: use a debugger to investigate the failed ordering check."""


def merge(left, right):
    result = []
    i = j = 0
    while i < len(left) and j < len(right):
        if left[i] > right[j]:  # Investigate which side this selects.
            result.append(left[i])
            i += 1
        else:
            result.append(right[j])
            j += 1
    return result + left[i:] + right[j:]


if __name__ == "__main__":
    actual = merge([2, 7], [3, 5])
    print("observed:", actual)
    assert actual == [2, 3, 5, 7], "merge must preserve ascending order"
