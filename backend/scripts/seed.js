const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Problem = require('../src/models/Problem');

// Load env vars
dotenv.config();

const sampleProblems = [
  // ── EASY ────────────────────────────────────────────────────────────────────
  {
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, write a function two_sum(nums, target) that returns indices of the two numbers such that they add up to target. Return as a list of two integers. Assumes exactly one solution.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
def print_input(n):
    import random
    nums = [random.randint(-1000, 1000) for _ in range(n)]
    target = nums[0] + nums[1]
    print(f"print(two_sum({nums}, {target}))")
`,
    test_cases: [
      { input: 'print(two_sum([2, 7, 11, 15], 9))',  expected_output: '[0, 1]' },
      { input: 'print(two_sum([3, 2, 4], 6))',        expected_output: '[1, 2]' }
    ],
    hidden_test_cases: [
      { input: 'print(two_sum([3, 3], 6))',           expected_output: '[0, 1]' },
      { input: 'print(two_sum([1, 2, 3, 4, 5], 9))', expected_output: '[3, 4]' }
    ]
  },
  {
    title: 'Reverse String',
    description: 'Write a function reverse_string(s) that reverses a string and returns it.',
    difficulty: 'easy',
    concept_tags: ['strings', 'two pointers'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random, string
def print_input(n):
    s = ''.join(random.choices(string.ascii_lowercase, k=n))
    print(f"print(reverse_string('{s}'))")
`,
    test_cases: [
      { input: 'print(reverse_string("hello"))',      expected_output: 'olleh' },
      { input: 'print(reverse_string("AdaptLearn"))', expected_output: 'nraeLtpadA' }
    ],
    hidden_test_cases: [
      { input: 'print(reverse_string(""))',            expected_output: '' },
      { input: 'print(reverse_string("a"))',           expected_output: 'a' }
    ]
  },
  {
    title: 'Fibonacci Number',
    description: 'The Fibonacci numbers form a sequence where each number is the sum of the two preceding ones, starting from 0 and 1. Write a function fib(n) that returns the nth Fibonacci number.',
    difficulty: 'easy',
    concept_tags: ['math', 'recursion', 'dynamic programming'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
def print_input(n):
    print(f"print(fib({n % 30}))")
`,
    test_cases: [
      { input: 'print(fib(2))', expected_output: '1' },
      { input: 'print(fib(4))', expected_output: '3' },
      { input: 'print(fib(7))', expected_output: '13' }
    ],
    hidden_test_cases: [
      { input: 'print(fib(0))',  expected_output: '0' },
      { input: 'print(fib(1))',  expected_output: '1' },
      { input: 'print(fib(10))', expected_output: '55' }
    ]
  },
  {
    title: 'Valid Palindrome',
    description: 'A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward. Write a function is_palindrome(s) returning True or False.',
    difficulty: 'easy',
    concept_tags: ['strings', 'two pointers'],
    prerequisite_tags: ['strings'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(is_palindrome("A man, a plan, a canal: Panama"))', expected_output: 'True' },
      { input: 'print(is_palindrome("race a car"))',                      expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(is_palindrome(" "))',   expected_output: 'True' },
      { input: 'print(is_palindrome("0P"))',  expected_output: 'False' }
    ]
  },
  {
    title: 'Contains Duplicate',
    description: 'Write a function contains_duplicate(nums) that takes an integer list nums and returns True if any value appears at least twice, False if every element is distinct.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(0, n) for _ in range(n)]
    print(f"print(contains_duplicate({nums}))")
`,
    test_cases: [
      { input: 'print(contains_duplicate([1, 2, 3, 1]))',    expected_output: 'True' },
      { input: 'print(contains_duplicate([1, 2, 3, 4]))',    expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(contains_duplicate([1, 1, 1, 3, 3, 4, 3, 2, 4, 2]))', expected_output: 'True' },
      { input: 'print(contains_duplicate([]))',               expected_output: 'False' }
    ]
  },
  {
    title: 'Missing Number',
    description: 'Given a list nums containing n distinct numbers in the range [0, n], write a function missing_number(nums) that returns the only number in the range that is missing from the list.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'math'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = list(range(n + 1))
    nums.pop(random.randint(0, n))
    print(f"print(missing_number({nums}))")
`,
    test_cases: [
      { input: 'print(missing_number([3, 0, 1]))',        expected_output: '2' },
      { input: 'print(missing_number([0, 1]))',           expected_output: '2' }
    ],
    hidden_test_cases: [
      { input: 'print(missing_number([9,6,4,2,3,5,7,0,1]))', expected_output: '8' },
      { input: 'print(missing_number([0]))',              expected_output: '1' }
    ]
  },
  {
    title: 'Count Vowels',
    description: 'Write a function count_vowels(s) that counts the number of vowels (a, e, i, o, u — case-insensitive) in string s and returns the count.',
    difficulty: 'easy',
    concept_tags: ['strings'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random, string
def print_input(n):
    s = ''.join(random.choices(string.ascii_lowercase, k=n))
    print(f"print(count_vowels('{s}'))")
`,
    test_cases: [
      { input: 'print(count_vowels("hello"))',            expected_output: '2' },
      { input: 'print(count_vowels("rhythm"))',           expected_output: '0' }
    ],
    hidden_test_cases: [
      { input: 'print(count_vowels("AEIOUaeiou"))',       expected_output: '10' },
      { input: 'print(count_vowels(""))',                  expected_output: '0' }
    ]
  },
  {
    title: 'Second Largest',
    description: 'Write a function second_largest(nums) that returns the second largest distinct number in the list. If no such number exists, return -1.',
    difficulty: 'easy',
    concept_tags: ['arrays'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = random.sample(range(1, n * 10 + 2), min(n, n * 10 + 1))
    print(f"print(second_largest({nums}))")
`,
    test_cases: [
      { input: 'print(second_largest([10, 5, 8, 20, 3]))', expected_output: '10' },
      { input: 'print(second_largest([1, 1, 1]))',          expected_output: '-1' }
    ],
    hidden_test_cases: [
      { input: 'print(second_largest([5]))',                expected_output: '-1' },
      { input: 'print(second_largest([2, 1]))',             expected_output: '1' }
    ]
  },
  {
    title: 'Power of Two',
    description: 'Write a function is_power_of_two(n) that returns True if n is a power of two, False otherwise. n is a non-negative integer.',
    difficulty: 'easy',
    concept_tags: ['math'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: `
import random
def print_input(n):
    val = 2 ** random.randint(0, 20) if random.random() > 0.4 else random.randint(1, 1000)
    print(f"print(is_power_of_two({val}))")
`,
    test_cases: [
      { input: 'print(is_power_of_two(1))',    expected_output: 'True' },
      { input: 'print(is_power_of_two(16))',   expected_output: 'True' },
      { input: 'print(is_power_of_two(3))',    expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(is_power_of_two(0))',    expected_output: 'False' },
      { input: 'print(is_power_of_two(1024))', expected_output: 'True' }
    ]
  },

  // ── MEDIUM ───────────────────────────────────────────────────────────────────
  {
    title: 'Binary Search',
    description: 'Given a sorted array of integers nums and a target integer, write a function binary_search(nums, target) that searches for target in nums. If target exists, return its index; otherwise, return -1 in O(log n) time.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: `
import random
def print_input(n):
    nums = sorted(random.sample(range(-n*10, n*10), n))
    target = random.choice(nums)
    print(f"print(binary_search({nums}, {target}))")
`,
    test_cases: [
      { input: 'print(binary_search([-1, 0, 3, 5, 9, 12], 9))',  expected_output: '4' },
      { input: 'print(binary_search([-1, 0, 3, 5, 9, 12], 2))',  expected_output: '-1' }
    ],
    hidden_test_cases: [
      { input: 'print(binary_search([1], 1))',                     expected_output: '0' },
      { input: 'print(binary_search([1, 3, 5, 7, 9], 1))',        expected_output: '0' },
      { input: 'print(binary_search([1, 3, 5, 7, 9], 10))',       expected_output: '-1' }
    ]
  },
  {
    title: 'Max Subarray Sum (Kadane)',
    description: 'Given an integer array nums, find the subarray with the largest sum, and return its sum. Write a function max_sub_array(nums).',
    difficulty: 'medium',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(-100, 100) for _ in range(n)]
    print(f"print(max_sub_array({nums}))")
`,
    test_cases: [
      { input: 'print(max_sub_array([-2, 1, -3, 4, -1, 2, 1, -5, 4]))', expected_output: '6' },
      { input: 'print(max_sub_array([1]))',                               expected_output: '1' },
      { input: 'print(max_sub_array([5, 4, -1, 7, 8]))',                 expected_output: '23' }
    ],
    hidden_test_cases: [
      { input: 'print(max_sub_array([-1]))',                              expected_output: '-1' },
      { input: 'print(max_sub_array([-2, -1]))',                         expected_output: '-1' }
    ]
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string s, write a function length_of_longest_substring(s) that finds the length of the longest substring without repeating characters.',
    difficulty: 'medium',
    concept_tags: ['strings', 'hash map'],
    prerequisite_tags: ['strings'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random, string
def print_input(n):
    s = ''.join(random.choices(string.ascii_lowercase[:10], k=n))
    print(f"print(length_of_longest_substring('{s}'))")
`,
    test_cases: [
      { input: 'print(length_of_longest_substring("abcabcbb"))', expected_output: '3' },
      { input: 'print(length_of_longest_substring("bbbbb"))',    expected_output: '1' },
      { input: 'print(length_of_longest_substring("pwwkew"))',   expected_output: '3' }
    ],
    hidden_test_cases: [
      { input: 'print(length_of_longest_substring(""))',         expected_output: '0' },
      { input: 'print(length_of_longest_substring("dvdf"))',     expected_output: '3' }
    ]
  },
  {
    title: 'Product of Array Except Self',
    description: 'Write a function product_except_self(nums) that returns a list answer such that answer[i] is equal to the product of all elements of nums except nums[i]. Must run in O(n) without using division.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'math'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(1, 10) for _ in range(n)]
    print(f"print(product_except_self({nums}))")
`,
    test_cases: [
      { input: 'print(product_except_self([1, 2, 3, 4]))',           expected_output: '[24, 12, 8, 6]' },
      { input: 'print(product_except_self([-1, 1, 0, -3, 3]))',      expected_output: '[0, 0, 9, 0, 0]' }
    ],
    hidden_test_cases: [
      { input: 'print(product_except_self([2, 3]))',                  expected_output: '[3, 2]' },
      { input: 'print(product_except_self([1, 1, 1, 1]))',            expected_output: '[1, 1, 1, 1]' }
    ]
  },
  {
    title: 'Jump Game',
    description: 'You are given an integer array nums where each element represents your maximum jump length at that position. Write a function can_jump(nums) that returns True if you can reach the last index starting from the first index, False otherwise.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(0, 5) for _ in range(n)]
    print(f"print(can_jump({nums}))")
`,
    test_cases: [
      { input: 'print(can_jump([2, 3, 1, 1, 4]))',   expected_output: 'True' },
      { input: 'print(can_jump([3, 2, 1, 0, 4]))',   expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(can_jump([0]))',                expected_output: 'True' },
      { input: 'print(can_jump([1, 0, 0]))',          expected_output: 'False' }
    ]
  },
  {
    title: 'Container With Most Water',
    description: 'You are given an integer array height of length n. There are n vertical lines where the two endpoints of the i-th line are (i, 0) and (i, height[i]). Write a function max_water(height) that finds two lines that together with the x-axis form a container that holds the most water. Return the maximum area of water the container can store.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    height = [random.randint(1, 100) for _ in range(n)]
    print(f"print(max_water({height}))")
`,
    test_cases: [
      { input: 'print(max_water([1,8,6,2,5,4,8,3,7]))', expected_output: '49' },
      { input: 'print(max_water([1, 1]))',               expected_output: '1' }
    ],
    hidden_test_cases: [
      { input: 'print(max_water([4, 3, 2, 1, 4]))',     expected_output: '16' },
      { input: 'print(max_water([1, 2, 1]))',            expected_output: '2' }
    ]
  },
  {
    title: 'Top K Frequent Elements',
    description: 'Given an integer array nums and an integer k, write a function top_k_frequent(nums, k) that returns the k most frequent elements. The answer can be in any order (we check using sorted comparison).',
    difficulty: 'medium',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: ['arrays', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log k)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(1, max(1, n // 3)) for _ in range(n)]
    k = random.randint(1, min(3, len(set(nums))))
    print(f"print(sorted(top_k_frequent({nums}, {k})))")
`,
    test_cases: [
      { input: 'print(sorted(top_k_frequent([1,1,1,2,2,3], 2)))', expected_output: '[1, 2]' },
      { input: 'print(sorted(top_k_frequent([1], 1)))',            expected_output: '[1]' }
    ],
    hidden_test_cases: [
      { input: 'print(sorted(top_k_frequent([4,1,4,1,2,3], 2)))', expected_output: '[1, 4]' },
      { input: 'print(sorted(top_k_frequent([1,2], 2)))',          expected_output: '[1, 2]' }
    ]
  },
  {
    title: 'Merge Intervals',
    description: 'Given a list of intervals where intervals[i] = [start_i, end_i], write a function merge_intervals(intervals) that merges all overlapping intervals and returns a list of the non-overlapping intervals that cover all the intervals in the input.',
    difficulty: 'medium',
    concept_tags: ['arrays'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log n)',
    input_generator: `
import random
def print_input(n):
    intervals = sorted([[random.randint(0, 20), 0] for _ in range(n)])
    for iv in intervals:
        iv[1] = iv[0] + random.randint(1, 10)
    print(f"print(merge_intervals({intervals}))")
`,
    test_cases: [
      { input: 'print(merge_intervals([[1,3],[2,6],[8,10],[15,18]]))', expected_output: '[[1, 6], [8, 10], [15, 18]]' },
      { input: 'print(merge_intervals([[1,4],[4,5]]))',               expected_output: '[[1, 5]]' }
    ],
    hidden_test_cases: [
      { input: 'print(merge_intervals([[1,4],[2,3]]))',               expected_output: '[[1, 4]]' },
      { input: 'print(merge_intervals([[1,2]]))',                     expected_output: '[[1, 2]]' }
    ]
  },

  // ── HARD ────────────────────────────────────────────────────────────────────
  {
    title: 'Longest Palindromic Substring',
    description: 'Given a string s, return the longest palindromic substring in s. Write a function longest_palindrome(s).',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming', 'two pointers'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n²)',
    input_generator: '',
    test_cases: [
      { input: 'print(longest_palindrome("babad") in ["bab", "aba"])', expected_output: 'True' },
      { input: 'print(longest_palindrome("cbbd"))',                     expected_output: 'bb' }
    ],
    hidden_test_cases: [
      { input: 'print(longest_palindrome("a"))',                        expected_output: 'a' },
      { input: 'print(longest_palindrome("ac"))',                       expected_output: 'a' }
    ]
  },
  {
    title: 'Trapping Rain Water',
    description: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, write a function trap(height) that computes how much water it can trap after raining.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'two pointers', 'dynamic programming'],
    prerequisite_tags: ['arrays', 'two pointers'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    height = [random.randint(0, 10) for _ in range(n)]
    print(f"print(trap({height}))")
`,
    test_cases: [
      { input: 'print(trap([0,1,0,2,1,0,1,3,2,1,2,1]))', expected_output: '6' },
      { input: 'print(trap([4,2,0,3,2,5]))',              expected_output: '9' }
    ],
    hidden_test_cases: [
      { input: 'print(trap([]))',                         expected_output: '0' },
      { input: 'print(trap([3,0,2,0,4]))',               expected_output: '7' }
    ]
  },
  {
    title: 'Word Break',
    description: 'Given a string s and a list of strings word_dict, write a function word_break(s, word_dict) that returns True if s can be segmented into a space-separated sequence of one or more dictionary words.',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n²)',
    input_generator: '',
    test_cases: [
      { input: 'print(word_break("leetcode", ["leet", "code"]))',           expected_output: 'True' },
      { input: 'print(word_break("applepenapple", ["apple", "pen"]))',      expected_output: 'True' },
      { input: 'print(word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]))', expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(word_break("", ["a"]))',                              expected_output: 'True' },
      { input: 'print(word_break("aaaaaaa", ["aaaa", "aaa"]))',             expected_output: 'True' }
    ]
  },
  {
    title: 'Coin Change',
    description: 'You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money. Write a function coin_change(coins, amount) that returns the fewest number of coins needed to make up that amount. If that amount cannot be made up, return -1.',
    difficulty: 'hard',
    concept_tags: ['dynamic programming', 'math'],
    prerequisite_tags: ['dynamic programming', 'math'],
    languages_supported: ['python'],
    complexity_expected: 'O(n×amount)',
    input_generator: `
import random
def print_input(n):
    coins = sorted(random.sample(range(1, 20), min(n, 5)))
    amount = random.randint(1, 50)
    print(f"print(coin_change({coins}, {amount}))")
`,
    test_cases: [
      { input: 'print(coin_change([1, 5, 10, 25], 36))',   expected_output: '3' },
      { input: 'print(coin_change([2], 3))',               expected_output: '-1' },
      { input: 'print(coin_change([1], 0))',               expected_output: '0' }
    ],
    hidden_test_cases: [
      { input: 'print(coin_change([1, 2, 5], 11))',        expected_output: '3' },
      { input: 'print(coin_change([186,419,83,408], 6249))', expected_output: '20' }
    ]
  },
  {
    title: 'Minimum Window Substring',
    description: 'Given two strings s and t, write a function min_window(s, t) that returns the minimum window substring of s such that every character in t (including duplicates) is included in the window. If there is no such substring, return an empty string "".',
    difficulty: 'hard',
    concept_tags: ['strings', 'hash map', 'two pointers'],
    prerequisite_tags: ['strings', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(min_window("ADOBECODEBANC", "ABC"))', expected_output: 'BANC' },
      { input: 'print(min_window("a", "a"))',               expected_output: 'a' },
      { input: 'print(min_window("a", "aa"))',              expected_output: '' }
    ],
    hidden_test_cases: [
      { input: 'print(min_window("ab", "b"))',              expected_output: 'b' },
      { input: 'print(min_window("bba", "ab"))',            expected_output: 'ba' }
    ]
  },

  // ── ADDITIONAL EASY ──────────────────────────────────────────────────────────
  {
    title: 'Valid Anagram',
    description: 'Given two strings s and t, write a function is_anagram(s, t) that returns True if t is an anagram of s, and False otherwise.',
    difficulty: 'easy',
    concept_tags: ['strings', 'hash map'],
    prerequisite_tags: ['strings'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random, string
def print_input(n):
    s = ''.join(random.choices(string.ascii_lowercase, k=n))
    t = ''.join(random.sample(s, len(s)))
    print(f"print(is_anagram('{s}', '{t}'))")
`,
    test_cases: [
      { input: 'print(is_anagram("anagram", "nagaram"))', expected_output: 'True' },
      { input: 'print(is_anagram("rat", "car"))',         expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(is_anagram("a", "ab"))',            expected_output: 'False' },
      { input: 'print(is_anagram("listen", "silent"))',   expected_output: 'True' },
      { input: 'print(is_anagram("", ""))',               expected_output: 'True' }
    ]
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    description: 'You are given an integer array prices where prices[i] is the price of a stock on the i-th day. Write a function max_profit(prices) that returns the maximum profit from one buy and a subsequent sell, or 0 if no profit is possible.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    prices = [random.randint(1, 1000) for _ in range(n)]
    print(f"print(max_profit({prices}))")
`,
    test_cases: [
      { input: 'print(max_profit([7, 1, 5, 3, 6, 4]))', expected_output: '5' },
      { input: 'print(max_profit([7, 6, 4, 3, 1]))',    expected_output: '0' }
    ],
    hidden_test_cases: [
      { input: 'print(max_profit([2, 4, 1]))',          expected_output: '2' },
      { input: 'print(max_profit([1]))',                expected_output: '0' },
      { input: 'print(max_profit([1, 2, 3, 4, 5]))',    expected_output: '4' }
    ]
  },
  {
    title: 'Move Zeroes',
    description: 'Given an integer list nums, write a function move_zeroes(nums) that returns a list with all 0s moved to the end while maintaining the relative order of the non-zero elements.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [0 if random.random() < 0.3 else random.randint(1, 50) for _ in range(n)]
    print(f"print(move_zeroes({nums}))")
`,
    test_cases: [
      { input: 'print(move_zeroes([0, 1, 0, 3, 12]))', expected_output: '[1, 3, 12, 0, 0]' },
      { input: 'print(move_zeroes([0]))',              expected_output: '[0]' }
    ],
    hidden_test_cases: [
      { input: 'print(move_zeroes([1, 2, 3]))',        expected_output: '[1, 2, 3]' },
      { input: 'print(move_zeroes([0, 0, 1]))',        expected_output: '[1, 0, 0]' }
    ]
  },
  {
    title: 'Climbing Stairs',
    description: 'You are climbing a staircase that takes n steps to reach the top. Each time you can either climb 1 or 2 steps. Write a function climb_stairs(n) returning the number of distinct ways to climb to the top.',
    difficulty: 'easy',
    concept_tags: ['dynamic programming', 'math'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
def print_input(n):
    print(f"print(climb_stairs({max(1, n % 35)}))")
`,
    test_cases: [
      { input: 'print(climb_stairs(2))', expected_output: '2' },
      { input: 'print(climb_stairs(3))', expected_output: '3' },
      { input: 'print(climb_stairs(5))', expected_output: '8' }
    ],
    hidden_test_cases: [
      { input: 'print(climb_stairs(1))',  expected_output: '1' },
      { input: 'print(climb_stairs(10))', expected_output: '89' }
    ]
  },
  {
    title: 'Single Number',
    description: 'Given a non-empty list of integers nums where every element appears twice except for one, write a function single_number(nums) that returns that single element in O(n) time and O(1) extra space.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'math'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    half = max(1, n // 2)
    pairs = list(range(1, half + 1)) * 2
    unique = half + 10
    nums = pairs + [unique]
    random.shuffle(nums)
    print(f"print(single_number({nums}))")
`,
    test_cases: [
      { input: 'print(single_number([2, 2, 1]))',       expected_output: '1' },
      { input: 'print(single_number([4, 1, 2, 1, 2]))', expected_output: '4' }
    ],
    hidden_test_cases: [
      { input: 'print(single_number([1]))',             expected_output: '1' },
      { input: 'print(single_number([-1, -1, -2]))',    expected_output: '-2' }
    ]
  },

  // ── ADDITIONAL MEDIUM ────────────────────────────────────────────────────────
  {
    title: 'Group Anagrams',
    description: 'Given an array of strings strs, write a function group_anagrams(strs) that groups the anagrams together and returns a list of string lists (test harness sorts groups for order-independent comparison).',
    difficulty: 'medium',
    concept_tags: ['strings', 'hash map'],
    prerequisite_tags: ['strings', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n * k log k)',
    input_generator: '',
    test_cases: [
      { input: 'print(sorted([sorted(g) for g in group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])]))', expected_output: "[['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']]" },
      { input: 'print(sorted([sorted(g) for g in group_anagrams([""])]))',                                       expected_output: "[['']]" }
    ],
    hidden_test_cases: [
      { input: 'print(sorted([sorted(g) for g in group_anagrams(["a"])]))',                                      expected_output: "[['a']]" },
      { input: 'print(sorted([sorted(g) for g in group_anagrams(["ab", "ba", "abc", "cba"])]))',                 expected_output: "[['ab', 'ba'], ['abc', 'cba']]" }
    ]
  },
  {
    title: 'Search in Rotated Sorted Array',
    description: 'Given an integer array nums sorted in ascending order (with distinct values) that was possibly rotated at an unknown pivot, and an integer target, write a function search_rotated(nums, target) that returns the index of target or -1 in O(log n) time.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: `
import random
def print_input(n):
    nums = sorted(random.sample(range(-n * 10, n * 10), n))
    k = random.randint(0, max(0, n - 1))
    rotated = nums[k:] + nums[:k]
    target = random.choice(rotated)
    print(f"print(search_rotated({rotated}, {target}))")
`,
    test_cases: [
      { input: 'print(search_rotated([4, 5, 6, 7, 0, 1, 2], 0))', expected_output: '4' },
      { input: 'print(search_rotated([4, 5, 6, 7, 0, 1, 2], 3))', expected_output: '-1' }
    ],
    hidden_test_cases: [
      { input: 'print(search_rotated([1], 0))',       expected_output: '-1' },
      { input: 'print(search_rotated([1], 1))',       expected_output: '0' },
      { input: 'print(search_rotated([5, 1, 3], 5))', expected_output: '0' }
    ]
  },
  {
    title: '3Sum',
    description: 'Given an integer array nums, write a function three_sum(nums) that returns all unique triplets [nums[i], nums[j], nums[k]] such that i != j != k and their sum equals 0.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n^2)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(-20, 20) for _ in range(min(n, 80))]
    print(f"print(sorted([sorted(t) for t in three_sum({nums})]))")
`,
    test_cases: [
      { input: 'print(sorted([sorted(t) for t in three_sum([-1, 0, 1, 2, -1, -4])]))', expected_output: '[[-1, -1, 2], [-1, 0, 1]]' },
      { input: 'print(sorted([sorted(t) for t in three_sum([0, 1, 1])]))',             expected_output: '[]' }
    ],
    hidden_test_cases: [
      { input: 'print(sorted([sorted(t) for t in three_sum([0, 0, 0])]))',               expected_output: '[[0, 0, 0]]' },
      { input: 'print(sorted([sorted(t) for t in three_sum([0, 0, 0, 0])]))',            expected_output: '[[0, 0, 0]]' },
      { input: 'print(sorted([sorted(t) for t in three_sum([-2, 0, 1, 1, 2])]))',        expected_output: '[[-2, 0, 2], [-2, 1, 1]]' }
    ]
  },
  {
    title: 'House Robber',
    description: 'You are given an integer array nums representing the amount of money in each house along a street. Adjacent houses cannot both be robbed on the same night. Write a function rob(nums) returning the maximum amount you can rob.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(0, 200) for _ in range(n)]
    print(f"print(rob({nums}))")
`,
    test_cases: [
      { input: 'print(rob([1, 2, 3, 1]))',    expected_output: '4' },
      { input: 'print(rob([2, 7, 9, 3, 1]))', expected_output: '12' }
    ],
    hidden_test_cases: [
      { input: 'print(rob([0]))',                  expected_output: '0' },
      { input: 'print(rob([2, 1, 1, 2]))',         expected_output: '4' },
      { input: 'print(rob([1, 3, 1, 3, 100]))',    expected_output: '103' }
    ]
  },
  {
    title: 'Subarray Sum Equals K',
    description: 'Given an array of integers nums and an integer k, write a function subarray_sum(nums, k) that returns the total number of contiguous subarrays whose sum equals k.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: ['arrays', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(-10, 10) for _ in range(n)]
    k = random.randint(-5, 10)
    print(f"print(subarray_sum({nums}, {k}))")
`,
    test_cases: [
      { input: 'print(subarray_sum([1, 1, 1], 2))', expected_output: '2' },
      { input: 'print(subarray_sum([1, 2, 3], 3))', expected_output: '2' }
    ],
    hidden_test_cases: [
      { input: 'print(subarray_sum([1, -1, 0], 0))', expected_output: '3' },
      { input: 'print(subarray_sum([0, 0, 0], 0))',  expected_output: '6' }
    ]
  },

  // ── ADDITIONAL HARD ──────────────────────────────────────────────────────────
  {
    title: 'Edit Distance',
    description: 'Given two strings word1 and word2, write a function min_distance(word1, word2) that returns the minimum number of operations (insert, delete, or replace a character) required to convert word1 to word2.',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(min_distance("horse", "ros"))',         expected_output: '3' },
      { input: 'print(min_distance("intention", "execution"))', expected_output: '5' }
    ],
    hidden_test_cases: [
      { input: 'print(min_distance("", "abc"))',    expected_output: '3' },
      { input: 'print(min_distance("abc", "abc"))', expected_output: '0' },
      { input: 'print(min_distance("a", "b"))',     expected_output: '1' }
    ]
  },
  {
    title: 'Longest Increasing Subsequence',
    description: 'Given an integer array nums, write a function length_of_lis(nums) that returns the length of the longest strictly increasing subsequence.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'dynamic programming', 'binary search'],
    prerequisite_tags: ['arrays', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(-100, 100) for _ in range(n)]
    print(f"print(length_of_lis({nums}))")
`,
    test_cases: [
      { input: 'print(length_of_lis([10, 9, 2, 5, 3, 7, 101, 18]))', expected_output: '4' },
      { input: 'print(length_of_lis([0, 1, 0, 3, 2, 3]))',           expected_output: '4' }
    ],
    hidden_test_cases: [
      { input: 'print(length_of_lis([7, 7, 7, 7, 7]))',             expected_output: '1' },
      { input: 'print(length_of_lis([]))',                           expected_output: '0' },
      { input: 'print(length_of_lis([1, 3, 6, 7, 9, 4, 10, 5, 6]))', expected_output: '6' }
    ]
  },
  {
    title: 'Median of Two Sorted Arrays',
    description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, write a function find_median_sorted_arrays(nums1, nums2) that returns the median of the two sorted arrays as a float in O(log(m+n)) time.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(log(m+n))',
    input_generator: `
import random
def print_input(n):
    a = sorted(random.randint(0, 1000) for _ in range(max(1, n // 2)))
    b = sorted(random.randint(0, 1000) for _ in range(max(1, n - len(a))))
    print(f"print(float(find_median_sorted_arrays({a}, {b})))")
`,
    test_cases: [
      { input: 'print(float(find_median_sorted_arrays([1, 3], [2])))',    expected_output: '2.0' },
      { input: 'print(float(find_median_sorted_arrays([1, 2], [3, 4])))', expected_output: '2.5' }
    ],
    hidden_test_cases: [
      { input: 'print(float(find_median_sorted_arrays([0, 0], [0, 0])))', expected_output: '0.0' },
      { input: 'print(float(find_median_sorted_arrays([], [1])))',        expected_output: '1.0' },
      { input: 'print(float(find_median_sorted_arrays([2], [])))',        expected_output: '2.0' }
    ]
  },
  {
    title: 'Longest Valid Parentheses',
    description: 'Given a string containing just the characters "(" and ")", write a function longest_valid_parentheses(s) that returns the length of the longest valid (well-formed) parentheses substring.',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    s = ''.join(random.choice('()') for _ in range(n))
    print(f"print(longest_valid_parentheses('{s}'))")
`,
    test_cases: [
      { input: 'print(longest_valid_parentheses("(()"))',    expected_output: '2' },
      { input: 'print(longest_valid_parentheses(")()())"))', expected_output: '4' },
      { input: 'print(longest_valid_parentheses(""))',       expected_output: '0' }
    ],
    hidden_test_cases: [
      { input: 'print(longest_valid_parentheses("()(()"))',  expected_output: '2' },
      { input: 'print(longest_valid_parentheses("(()())"))', expected_output: '6' }
    ]
  },
  {
    title: 'First Missing Positive',
    description: 'Given an unsorted integer array nums, write a function first_missing_positive(nums) that returns the smallest missing positive integer (>= 1) in O(n) time and O(1) auxiliary space.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: `
import random
def print_input(n):
    nums = [random.randint(-5, n) for _ in range(n)]
    print(f"print(first_missing_positive({nums}))")
`,
    test_cases: [
      { input: 'print(first_missing_positive([1, 2, 0]))',          expected_output: '3' },
      { input: 'print(first_missing_positive([3, 4, -1, 1]))',      expected_output: '2' },
      { input: 'print(first_missing_positive([7, 8, 9, 11, 12]))',  expected_output: '1' }
    ],
    hidden_test_cases: [
      { input: 'print(first_missing_positive([1]))',                expected_output: '2' },
      { input: 'print(first_missing_positive([1, 1]))',             expected_output: '2' },
      { input: 'print(first_missing_positive([-5, -1]))',           expected_output: '1' }
    ]
  },

  // ── MORE EASY (10) ──────────────────────────────────────────────────────────
  {
    title: 'Valid Parentheses',
    description: 'Given a string s containing just the characters "(", ")", "{", "}", "[" and "]", write a function valid_parentheses(s) returning True if the brackets are closed in the correct order, False otherwise.',
    difficulty: 'easy',
    concept_tags: ['strings', 'hash map'],
    prerequisite_tags: ['strings'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(valid_parentheses("()[]{}"))', expected_output: 'True' },
      { input: 'print(valid_parentheses("(]"))',     expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(valid_parentheses("([{}])"))', expected_output: 'True' },
      { input: 'print(valid_parentheses("]"))',      expected_output: 'False' }
    ]
  },
  {
    title: 'Merge Sorted Arrays',
    description: 'Given two non-decreasingly sorted integer arrays nums1 and nums2, write a function merge_sorted(nums1, nums2) that merges them into one sorted list and returns it.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n+m)',
    input_generator: '',
    test_cases: [
      { input: 'print(merge_sorted([1, 2, 4], [1, 3, 4]))', expected_output: '[1, 1, 2, 3, 4, 4]' },
      { input: 'print(merge_sorted([], [0]))',              expected_output: '[0]' }
    ],
    hidden_test_cases: [
      { input: 'print(merge_sorted([1, 5], []))',           expected_output: '[1, 5]' },
      { input: 'print(merge_sorted([-3, 0], [-2, 4]))',     expected_output: '[-3, -2, 0, 4]' }
    ]
  },
  {
    title: 'Remove Duplicates from Sorted Array',
    description: 'Given a sorted integer array nums, write a function remove_duplicates(nums) that returns a list containing each unique element once in sorted order.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(remove_duplicates([1, 1, 2]))',                    expected_output: '[1, 2]' },
      { input: 'print(remove_duplicates([0, 0, 1, 1, 1, 2, 2, 3, 3, 4]))', expected_output: '[0, 1, 2, 3, 4]' }
    ],
    hidden_test_cases: [
      { input: 'print(remove_duplicates([]))',        expected_output: '[]' },
      { input: 'print(remove_duplicates([7, 7, 7]))', expected_output: '[7]' }
    ]
  },
  {
    title: 'Majority Element',
    description: 'Given an array nums of size n, write a function majority_element(nums) that returns the majority element (the element that appears more than floor(n / 2) times). Assumes a majority element always exists.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(majority_element([3, 2, 3]))',             expected_output: '3' },
      { input: 'print(majority_element([2, 2, 1, 1, 1, 2, 2]))', expected_output: '2' }
    ],
    hidden_test_cases: [
      { input: 'print(majority_element([1]))',       expected_output: '1' },
      { input: 'print(majority_element([6, 5, 5]))', expected_output: '5' }
    ]
  },
  {
    title: 'Length of Last Word',
    description: 'Given a string s consisting of words and spaces, write a function length_of_last_word(s) that returns the length of the last word in the string.',
    difficulty: 'easy',
    concept_tags: ['strings'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(length_of_last_word("Hello World"))',                  expected_output: '5' },
      { input: 'print(length_of_last_word("   fly me   to   the moon  "))', expected_output: '4' }
    ],
    hidden_test_cases: [
      { input: 'print(length_of_last_word("luffy is still joyboy"))', expected_output: '6' },
      { input: 'print(length_of_last_word("a"))',                     expected_output: '1' }
    ]
  },
  {
    title: 'Palindrome Number',
    description: 'Given an integer x, write a function is_palindrome_number(x) that returns True if x is a palindrome, and False otherwise (negative numbers are not palindromes).',
    difficulty: 'easy',
    concept_tags: ['math'],
    prerequisite_tags: [],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: '',
    test_cases: [
      { input: 'print(is_palindrome_number(121))',  expected_output: 'True' },
      { input: 'print(is_palindrome_number(-121))', expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(is_palindrome_number(10))', expected_output: 'False' },
      { input: 'print(is_palindrome_number(0))',  expected_output: 'True' }
    ]
  },
  {
    title: 'Fizz Buzz',
    description: 'Given an integer n, write a function fizz_buzz(n) returning a string list (1-indexed) where multiples of 3 are "Fizz", multiples of 5 are "Buzz", multiples of both are "FizzBuzz", and other numbers are stringified.',
    difficulty: 'easy',
    concept_tags: ['math', 'strings'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(fizz_buzz(3))', expected_output: "['1', '2', 'Fizz']" },
      { input: 'print(fizz_buzz(5))', expected_output: "['1', '2', 'Fizz', '4', 'Buzz']" }
    ],
    hidden_test_cases: [
      { input: 'print(fizz_buzz(15)[14])', expected_output: 'FizzBuzz' },
      { input: 'print(fizz_buzz(1))',      expected_output: "['1']" }
    ]
  },
  {
    title: 'Squares of a Sorted Array',
    description: 'Given an integer array nums sorted in non-decreasing order, write a function sorted_squares(nums) that returns a list of the squares of each number sorted in non-decreasing order.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(sorted_squares([-4, -1, 0, 3, 10]))', expected_output: '[0, 1, 9, 16, 100]' },
      { input: 'print(sorted_squares([-7, -3, 2, 3, 11]))', expected_output: '[4, 9, 9, 49, 121]' }
    ],
    hidden_test_cases: [
      { input: 'print(sorted_squares([-1]))',         expected_output: '[1]' },
      { input: 'print(sorted_squares([-5, -3, -1]))', expected_output: '[1, 9, 25]' }
    ]
  },
  {
    title: 'First Unique Character in a String',
    description: 'Given a string s, write a function first_uniq_char(s) that finds the first non-repeating character in it and returns its index. If it does not exist, return -1.',
    difficulty: 'easy',
    concept_tags: ['strings', 'hash map'],
    prerequisite_tags: ['strings'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(first_uniq_char("leetcode"))',     expected_output: '0' },
      { input: 'print(first_uniq_char("loveleetcode"))', expected_output: '2' }
    ],
    hidden_test_cases: [
      { input: 'print(first_uniq_char("aabb"))', expected_output: '-1' },
      { input: 'print(first_uniq_char("z"))',    expected_output: '0' }
    ]
  },
  {
    title: 'Plus One',
    description: 'You are given a large integer represented as an integer array digits, where each digits[i] is the i-th digit. Write a function plus_one(digits) that increments the integer by one and returns the resulting array of digits.',
    difficulty: 'easy',
    concept_tags: ['arrays', 'math'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(plus_one([1, 2, 3]))', expected_output: '[1, 2, 4]' },
      { input: 'print(plus_one([9]))',       expected_output: '[1, 0]' }
    ],
    hidden_test_cases: [
      { input: 'print(plus_one([9, 9, 9]))', expected_output: '[1, 0, 0, 0]' },
      { input: 'print(plus_one([0]))',       expected_output: '[1]' }
    ]
  },

  // ── MORE MEDIUM (10) ────────────────────────────────────────────────────────
  {
    title: 'Two Sum II (Sorted Array)',
    description: 'Given a 1-indexed array of integers numbers sorted in non-decreasing order, write a function two_sum_sorted(numbers, target) returning [index1, index2] of the two numbers that add up to target.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'two pointers', 'binary search'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(two_sum_sorted([2, 7, 11, 15], 9))', expected_output: '[1, 2]' },
      { input: 'print(two_sum_sorted([2, 3, 4], 6))',      expected_output: '[1, 3]' }
    ],
    hidden_test_cases: [
      { input: 'print(two_sum_sorted([-1, 0], -1))',     expected_output: '[1, 2]' },
      { input: 'print(two_sum_sorted([5, 25, 75], 100))', expected_output: '[2, 3]' }
    ]
  },
  {
    title: 'Find Minimum in Rotated Sorted Array',
    description: 'Given a rotated sorted array nums of unique elements, write a function find_min(nums) that returns the minimum element of this array in O(log n) time.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: '',
    test_cases: [
      { input: 'print(find_min([3, 4, 5, 1, 2]))',       expected_output: '1' },
      { input: 'print(find_min([4, 5, 6, 7, 0, 1, 2]))', expected_output: '0' }
    ],
    hidden_test_cases: [
      { input: 'print(find_min([11, 13, 15, 17]))', expected_output: '11' },
      { input: 'print(find_min([2, 1]))',           expected_output: '1' }
    ]
  },
  {
    title: 'Find Peak Element',
    description: 'A peak element is strictly greater than its neighbors. Given an integer array nums where nums[-1] = nums[n] = -infinity, write a function find_peak_index(nums) that returns the index of any peak element in O(log n) time.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(log n)',
    input_generator: '',
    test_cases: [
      { input: 'print(find_peak_index([1, 2, 3, 1]))', expected_output: '2' },
      { input: 'print((lambda i, a: (i == 0 or a[i] > a[i-1]) and (i == len(a)-1 or a[i] > a[i+1]))(find_peak_index([1, 2, 1, 3, 5, 6, 4]), [1, 2, 1, 3, 5, 6, 4]))', expected_output: 'True' }
    ],
    hidden_test_cases: [
      { input: 'print(find_peak_index([1]))',                                expected_output: '0' },
      { input: 'print(find_peak_index([10, 20, 15, 2, 23, 90, 67]) in [1, 5])', expected_output: 'True' }
    ]
  },
  {
    title: 'Longest Common Subsequence',
    description: 'Given two strings text1 and text2, write a function longest_common_subsequence(text1, text2) that returns the length of their longest common subsequence, or 0 if none exists.',
    difficulty: 'medium',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(longest_common_subsequence("abcde", "ace"))', expected_output: '3' },
      { input: 'print(longest_common_subsequence("abc", "abc"))',   expected_output: '3' }
    ],
    hidden_test_cases: [
      { input: 'print(longest_common_subsequence("abc", "def"))', expected_output: '0' },
      { input: 'print(longest_common_subsequence("bl", "yby"))',  expected_output: '1' }
    ]
  },
  {
    title: 'Unique Paths',
    description: 'A robot is located at the top-left corner of an m x n grid and can only move either down or right. Write a function unique_paths(m, n) that returns the number of possible unique paths to reach the bottom-right corner.',
    difficulty: 'medium',
    concept_tags: ['dynamic programming', 'math'],
    prerequisite_tags: ['math'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(unique_paths(3, 7))', expected_output: '28' },
      { input: 'print(unique_paths(3, 2))', expected_output: '3' }
    ],
    hidden_test_cases: [
      { input: 'print(unique_paths(1, 1))', expected_output: '1' },
      { input: 'print(unique_paths(7, 3))', expected_output: '28' }
    ]
  },
  {
    title: 'Decode Ways',
    description: 'A message containing letters A-Z can be encoded into numbers using "1" -> "A", ..., "26" -> "Z". Given a string s containing only digits, write a function num_decodings(s) returning the number of ways to decode it.',
    difficulty: 'medium',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(num_decodings("12"))',  expected_output: '2' },
      { input: 'print(num_decodings("226"))', expected_output: '3' }
    ],
    hidden_test_cases: [
      { input: 'print(num_decodings("06"))',    expected_output: '0' },
      { input: 'print(num_decodings("11106"))', expected_output: '2' }
    ]
  },
  {
    title: 'Sort Colors (Dutch National Flag)',
    description: 'Given an array nums containing only 0, 1, and 2, write a function sort_colors(nums) that returns the array sorted in-place order (all 0s, then 1s, then 2s) in one pass.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(sort_colors([2, 0, 2, 1, 1, 0]))', expected_output: '[0, 0, 1, 1, 2, 2]' },
      { input: 'print(sort_colors([2, 0, 1]))',          expected_output: '[0, 1, 2]' }
    ],
    hidden_test_cases: [
      { input: 'print(sort_colors([0]))',                expected_output: '[0]' },
      { input: 'print(sort_colors([1, 2, 0, 1, 2, 0]))', expected_output: '[0, 0, 1, 1, 2, 2]' }
    ]
  },
  {
    title: 'Rotate Array',
    description: 'Given an integer array nums and a non-negative integer k, write a function rotate_array(nums, k) that returns the array rotated to the right by k steps.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(rotate_array([1, 2, 3, 4, 5, 6, 7], 3))', expected_output: '[5, 6, 7, 1, 2, 3, 4]' },
      { input: 'print(rotate_array([-1, -100, 3, 99], 2))',     expected_output: '[3, 99, -1, -100]' }
    ],
    hidden_test_cases: [
      { input: 'print(rotate_array([1, 2], 5))', expected_output: '[2, 1]' },
      { input: 'print(rotate_array([1], 0))',    expected_output: '[1]' }
    ]
  },
  {
    title: 'Longest Consecutive Sequence',
    description: 'Given an unsorted array of integers nums, write a function longest_consecutive(nums) that returns the length of the longest consecutive elements sequence in O(n) time.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'hash map'],
    prerequisite_tags: ['arrays', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(longest_consecutive([100, 4, 200, 1, 3, 2]))',       expected_output: '4' },
      { input: 'print(longest_consecutive([0, 3, 7, 2, 5, 8, 4, 6, 0, 1]))', expected_output: '9' }
    ],
    hidden_test_cases: [
      { input: 'print(longest_consecutive([]))',                                expected_output: '0' },
      { input: 'print(longest_consecutive([9, 1, 4, 7, 3, -1, 0, 5, 8, -1, 6]))', expected_output: '7' }
    ]
  },
  {
    title: 'Search a 2D Matrix',
    description: 'Given an m x n integer matrix where each row is sorted and the first integer of each row is greater than the last integer of the previous row, write a function search_matrix(matrix, target) returning True if target is in matrix.',
    difficulty: 'medium',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(log(m*n))',
    input_generator: '',
    test_cases: [
      { input: 'print(search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 3))',  expected_output: 'True' },
      { input: 'print(search_matrix([[1, 3, 5, 7], [10, 11, 16, 20], [23, 30, 34, 60]], 13))', expected_output: 'False' }
    ],
    hidden_test_cases: [
      { input: 'print(search_matrix([[1]], 1))',    expected_output: 'True' },
      { input: 'print(search_matrix([[1, 3]], 3))', expected_output: 'True' }
    ]
  },

  // ── MORE HARD (10) ──────────────────────────────────────────────────────────
  {
    title: 'Regular Expression Matching',
    description: 'Given an input string s and a pattern p, implement regular expression matching with "." (matches any single character) and "*" (matches zero or more of the preceding element). Write a function is_match(s, p) covering the entire input string.',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming', 'recursion'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(is_match("aa", "a"))',     expected_output: 'False' },
      { input: 'print(is_match("aa", "a*"))',    expected_output: 'True' },
      { input: 'print(is_match("ab", ".*"))',    expected_output: 'True' }
    ],
    hidden_test_cases: [
      { input: 'print(is_match("aab", "c*a*b"))',          expected_output: 'True' },
      { input: 'print(is_match("mississippi", "mis*is*p*."))', expected_output: 'False' }
    ]
  },
  {
    title: 'Wildcard Matching',
    description: 'Given an input string s and a pattern p, write a function wildcard_match(s, p) supporting "?" (matches any single character) and "*" (matches any sequence of characters including empty).',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(wildcard_match("aa", "a"))', expected_output: 'False' },
      { input: 'print(wildcard_match("aa", "*"))', expected_output: 'True' }
    ],
    hidden_test_cases: [
      { input: 'print(wildcard_match("cb", "?a"))',     expected_output: 'False' },
      { input: 'print(wildcard_match("adceb", "*a*b"))', expected_output: 'True' }
    ]
  },
  {
    title: 'Distinct Subsequences',
    description: 'Given two strings s and t, write a function num_distinct(s, t) that returns the number of distinct subsequences of s which equals t.',
    difficulty: 'hard',
    concept_tags: ['strings', 'dynamic programming'],
    prerequisite_tags: ['strings', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(m*n)',
    input_generator: '',
    test_cases: [
      { input: 'print(num_distinct("rabbbit", "rabbit"))', expected_output: '3' },
      { input: 'print(num_distinct("babgbag", "bag"))',    expected_output: '5' }
    ],
    hidden_test_cases: [
      { input: 'print(num_distinct("a", "b"))', expected_output: '0' },
      { input: 'print(num_distinct("", ""))',   expected_output: '1' }
    ]
  },
  {
    title: 'Burst Balloons',
    description: 'You are given n balloons indexed 0 to n-1, each painted with a number in nums. Bursting balloon i yields nums[i-1]*nums[i]*nums[i+1] coins (out of bounds = 1). Write a function max_coins(nums) returning the maximum coins you can collect.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n^3)',
    input_generator: '',
    test_cases: [
      { input: 'print(max_coins([3, 1, 5, 8]))', expected_output: '167' },
      { input: 'print(max_coins([1, 5]))',       expected_output: '10' }
    ],
    hidden_test_cases: [
      { input: 'print(max_coins([7]))',               expected_output: '7' },
      { input: 'print(max_coins([9, 76, 64, 21]))',   expected_output: '116718' }
    ]
  },
  {
    title: 'Sliding Window Maximum',
    description: 'You are given an array of integers nums and a sliding window of size k moving from left to right. Write a function max_sliding_window(nums, k) returning a list of the maximum value in each window.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'two pointers'],
    prerequisite_tags: ['arrays'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(max_sliding_window([1, 3, -1, -3, 5, 3, 6, 7], 3))', expected_output: '[3, 3, 5, 5, 6, 7]' },
      { input: 'print(max_sliding_window([1], 1))',                        expected_output: '[1]' }
    ],
    hidden_test_cases: [
      { input: 'print(max_sliding_window([9, 11], 2))', expected_output: '[11]' },
      { input: 'print(max_sliding_window([4, -2], 2))', expected_output: '[4]' }
    ]
  },
  {
    title: 'Count of Smaller Numbers After Self',
    description: 'Given an integer array nums, write a function count_smaller(nums) returning an array counts where counts[i] is the number of smaller elements to the right of nums[i].',
    difficulty: 'hard',
    concept_tags: ['arrays', 'binary search'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log n)',
    input_generator: '',
    test_cases: [
      { input: 'print(count_smaller([5, 2, 6, 1]))', expected_output: '[2, 1, 1, 0]' },
      { input: 'print(count_smaller([-1]))',         expected_output: '[0]' }
    ],
    hidden_test_cases: [
      { input: 'print(count_smaller([-1, -1]))',  expected_output: '[0, 0]' },
      { input: 'print(count_smaller([3, 2, 1]))', expected_output: '[2, 1, 0]' }
    ]
  },
  {
    title: 'Split Array Largest Sum',
    description: 'Given an integer array nums and an integer k, split nums into k non-empty contiguous subarrays such that the largest sum of any subarray is minimized. Write a function split_array(nums, k) returning that minimized largest sum.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'binary search', 'dynamic programming'],
    prerequisite_tags: ['arrays', 'binary search'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log S)',
    input_generator: '',
    test_cases: [
      { input: 'print(split_array([7, 2, 5, 10, 8], 2))', expected_output: '18' },
      { input: 'print(split_array([1, 2, 3, 4, 5], 2))',  expected_output: '9' }
    ],
    hidden_test_cases: [
      { input: 'print(split_array([1, 4, 4], 3))', expected_output: '4' },
      { input: 'print(split_array([10], 1))',      expected_output: '10' }
    ]
  },
  {
    title: 'Substring with Concatenation of All Words',
    description: 'Given a string s and an array of strings words of the same length, write a function find_substring(s, words) returning all starting indices of substrings in s that are a concatenation of each word in words exactly once.',
    difficulty: 'hard',
    concept_tags: ['strings', 'hash map', 'two pointers'],
    prerequisite_tags: ['strings', 'hash map'],
    languages_supported: ['python'],
    complexity_expected: 'O(n * word_len)',
    input_generator: '',
    test_cases: [
      { input: 'print(sorted(find_substring("barfoothefoobarman", ["foo", "bar"])))',                   expected_output: '[0, 9]' },
      { input: 'print(sorted(find_substring("wordgoodgoodgoodbestword", ["word", "good", "best", "word"])))', expected_output: '[]' }
    ],
    hidden_test_cases: [
      { input: 'print(sorted(find_substring("barfoofoobarthefoobarman", ["bar", "foo", "the"])))', expected_output: '[6, 9, 12]' },
      { input: 'print(sorted(find_substring("aaaaaa", ["aa", "aa"])))',                           expected_output: '[0, 1, 2]' }
    ]
  },
  {
    title: 'Best Time to Buy and Sell Stock III',
    description: 'You are given an array prices where prices[i] is the price of a stock on day i. Write a function max_profit_two_tx(prices) returning the maximum profit achievable with at most two transactions.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'dynamic programming'],
    prerequisite_tags: ['arrays', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n)',
    input_generator: '',
    test_cases: [
      { input: 'print(max_profit_two_tx([3, 3, 5, 0, 0, 3, 1, 4]))', expected_output: '6' },
      { input: 'print(max_profit_two_tx([1, 2, 3, 4, 5]))',          expected_output: '4' }
    ],
    hidden_test_cases: [
      { input: 'print(max_profit_two_tx([7, 6, 4, 3, 1]))', expected_output: '0' },
      { input: 'print(max_profit_two_tx([1]))',             expected_output: '0' }
    ]
  },
  {
    title: 'Russian Doll Envelopes',
    description: 'You are given a 2D array envelopes where envelopes[i] = [wi, hi]. One envelope fits into another iff both width and height are strictly greater. Write a function max_envelopes(envelopes) returning the maximum number of envelopes you can Russian doll.',
    difficulty: 'hard',
    concept_tags: ['arrays', 'binary search', 'dynamic programming'],
    prerequisite_tags: ['arrays', 'dynamic programming'],
    languages_supported: ['python'],
    complexity_expected: 'O(n log n)',
    input_generator: '',
    test_cases: [
      { input: 'print(max_envelopes([[5, 4], [6, 4], [6, 7], [2, 3]]))', expected_output: '3' },
      { input: 'print(max_envelopes([[1, 1], [1, 1], [1, 1]]))',         expected_output: '1' }
    ],
    hidden_test_cases: [
      { input: 'print(max_envelopes([[4, 5], [4, 6], [6, 7], [2, 3], [1, 1]]))', expected_output: '4' },
      { input: 'print(max_envelopes([[10, 8], [1, 12], [6, 15], [2, 18]]))',     expected_output: '2' }
    ]
  }
];

const seedDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    await Problem.deleteMany();
    console.log('Previous problems removed');

    await Problem.insertMany(sampleProblems);
    console.log(`Sample problems inserted! (${sampleProblems.length} total)`);

    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedDB();
