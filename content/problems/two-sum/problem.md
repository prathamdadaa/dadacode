---
title: "Two Sum"
difficulty: "easy"
tags: ["array", "hash-map"]
---

You are given an array of integers `nums` and an integer `target`. Find the **two different positions** whose values add up to `target`.

There is **exactly one** such pair in every test. You may not use the same element twice.

## Input

- Line 1: an integer `n`, the length of the array.
- Line 2: `n` space-separated integers, the array `nums`.
- Line 3: an integer `target`.

## Output

Print the two **0-based indices** separated by a single space, **smaller index first**.

## Examples

**Example 1**

```
4
2 7 11 15
9
```

Output:

```
0 1
```

`nums[0] + nums[1] = 2 + 7 = 9`.

**Example 2**

```
3
3 2 4
6
```

Output:

```
1 2
```

`nums[1] + nums[2] = 2 + 4 = 6`. Using index 0 twice (`3 + 3`) is not allowed.

## Constraints

- `2 <= n <= 10000`
- `-100000000 <= nums[i] <= 100000000`
- `-200000000 <= target <= 200000000`
- Exactly one pair of different indices sums to `target`.

All values fit in a 32-bit signed integer, but a sum of two numbers can be large, so be careful with your types.

## Hints

- Checking every pair works but takes `O(n²)` time. Can you do it in one pass?
- As you scan, remember the numbers you have already seen and where. For each new number, ask: have I seen `target - number` before?
- A hash map (`unordered_map`, `dict`, `HashMap`, `Map`) gives you that lookup in about `O(1)`.
