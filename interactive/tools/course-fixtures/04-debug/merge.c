#include <stdio.h>

int main(void) {
    const int left[] = {2, 7};
    const int right[] = {3, 5};
    const int expected[] = {2, 3, 5, 7};
    int result[4];
    int i = 0, j = 0, out = 0;
    while (i < 2 && j < 2) {
        if (left[i] > right[j]) {
            result[out++] = left[i++];
        } else {
            result[out++] = right[j++];
        }
    }
    while (i < 2) result[out++] = left[i++];
    while (j < 2) result[out++] = right[j++];
    for (int k = 0; k < 4; k++) {
        printf("%d ", result[k]);
    }
    putchar('\n');
    for (int k = 0; k < 4; k++) {
        if (result[k] != expected[k]) return 1;
    }
    return 0;
}
