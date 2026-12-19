---
title: "6 Lines of Java That Trip Up Senior Devs: ==, Strings and the Integer Cache"
excerpt: "Predict six println lines, then learn how the Java string pool, String immutability and the Integer cache explain every answer."
coverImage: "/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/diagram-light.webp"
coverImageDark: "/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/diagram-dark.webp"
ogImage:
  url: "/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/og.png"
date: "2026-12-19T00:00:00.000Z"
author:
  name: Maciej Leśniak
  picture: "/assets/blog/authors/maciek3.jpg"
tags:
  - Core Java
  - Java fundamentals
  - JVM
  - Screening questions
status: published
thumbnail: "/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/thumbnail.webp"
thumbnailLight: "/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/thumbnail-light.webp"
thumbnailWidth: 1248
thumbnailHeight: 832
---

This one shows up in screenings all the time, usually as "what does this print?". It looks like a beginner
question. It isn't. Get it wrong, and you've just told the interviewer you might compare user IDs with `==` in
production.

So let's do it properly. Grab a pen. Here are six lines. Write down `true` or `false` for each before you scroll.

```java
var a = "x";
var b = "x";
var c = new String("x");
Integer i1 = 127, i2 = 127;
Integer j1 = 128, j2 = 128;
int k = 128;

System.out.println(a == b);            // 1
System.out.println(a == c);            // 2
System.out.println(a == c.intern());   // 3
System.out.println(i1 == i2);          // 4
System.out.println(j1 == j2);          // 5
System.out.println(j1 == k);           // 6
```

*The answers*

1. `true`
2. `false`
3. `true`
4. `true`
5. `false`
6. `true`

I ran it on JDK 25.0.2 to be sure. If you got all six, nice. Lines 4 and 5 are the same code with a number that's
one bigger, and they give different answers.

Everything below explains *why*, and it all comes back to one rule: for objects, `==` asks "are these the same
object?" and nothing else. The JLS says it plainly: `==` is true if both operands "refer to the same object or
array" [3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.21.3). 

> The tricky bit is that Java sometimes *shares* objects behind your back. Strings get shared through the string pool. Small Integers get shared through a cache.

To see why sharing strings is safe, start with what a `String` is.

## What's inside a String

Here's `String.java` in JDK 25, trimmed to the parts that matter
[10](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java):

```java
public final class String
    implements java.io.Serializable, Comparable<String>, CharSequence,
               Constable, ConstantDesc {

    private final byte[] value;   // the characters, stored as bytes
    private final byte coder;     // LATIN1 = 0 or UTF16 = 1
    private int hash;             // cached hashCode(), 0 until first computed
    private boolean hashIsZero;   // true if the real hash happens to be 0
}
```

Four fields, and each one has a job:

- **`value`** holds the text. Since JDK 9 it's a `byte[]`, not a `char[]`. That change is Compact Strings, JEP 254
  [18](https://openjdk.org/jeps/254).
- **`coder`** says how to read those bytes. If every character fits in one byte, the string is stored as Latin-1,
  one byte per character. If even one character doesn't fit, the whole string uses UTF-16, two bytes per character.
  Oracle says this "reduces, by 50%, the amount of space required" for one-byte strings
  [19](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html).
- **`hash`** caches the result of `hashCode()`, so it is not computed on each function call. Default is zero in case hashcode is not computed yet. 
  [10](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java).
- **`hashIsZero`** marks a real hash of `0`, so Java doesn't recompute it every time
  [10](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java).

So `"x"` in memory is a small `String` object pointing to a one-byte array:

![var a points to a String object with coder 0 (LATIN1), hash 0 and hashIsZero false; its value field points to a byte array holding 0x78, the letter x](/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/string-anatomy.svg)

### Why it can't change

Look at the class again. It's `final`, so no subclass can override its methods. All fields are `private`, and
`value` and `coder` are `final`. But careful: `final` on an array only fixes the reference. Nobody can point `value`
at another array, yet the bytes inside could still change if someone got hold of that array.

So the real guard is that nobody ever gets hold of it:

- **No method returns `value`.** There's no getter for the internal array.
- **Copies on the way in.** For `new String(char[])`, "The contents of the character array are copied; subsequent
  modification of the character array does not affect the newly created string"
  [6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).
- **Copies on the way out.** `toCharArray()` returns "a newly allocated character array"
  [6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).
- **Reflection is locked out.** Since JDK 17 the JDK's internals are strongly encapsulated
  [21](https://openjdk.org/jeps/403). `setAccessible(true)` on `String.value` throws `InaccessibleObjectException`
  unless you start the JVM with `--add-opens java.base/java.lang=ALL-UNNAMED`.

That's the textbook recipe: "Make all fields final and private", "declare the class as final", and if fields refer to
mutable objects, "don't allow those objects to be changed" [20](https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html).
(`hash` isn't `final`, but it only caches a value derived from text that never changes.)

The Javadoc puts it in one line: "Strings are constant; their values cannot be changed after they are created"
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html). Methods that look like they
modify a string, like `toUpperCase()` or `replace()`, "create and return a new string"
[14](https://docs.oracle.com/javase/tutorial/java/data/strings.html).

Immutability buys you:

- **Thread safety for free.** `final` fields let you build "thread-safe immutable objects without synchronization"
  [5](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5). Immutable objects "cannot be
  corrupted by thread interference or observed in an inconsistent state"
  [13](https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html).
- **Security.** The JLS is blunt: "Many security features of the Java programming language depend upon `String`
  objects being perceived as truly immutable" [5](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5).
  Think file paths, class names, URLs. You check the value, and it can't change after your check.
- **A hash you compute once.** That makes strings cheap and safe `HashMap` keys.
- **Sharing.** This is the one that matters for the quiz: "Because String objects are immutable they can be shared"
  [6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).

**Bit of history:** older JDK 7 builds let `substring()` share the parent's array through an `offset` field (the JLS
still uses that old design in an example [5](https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5)).
By JDK 8, `substring()` copies into a new string
[12](https://github.com/openjdk/jdk8u/blob/master/jdk/src/share/classes/java/lang/String.java).

Sharing is exactly what the string pool does. Back to the quiz.

## Java string pool

Every string literal in your code points to one shared instance. The JLS says string literals, and more generally
strings that are values of constant expressions, are "interned" so as to share unique instances
[1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5). That shared set is the **string pool**,
"maintained privately by the class `String`"
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).

So `"x"` in one class and `"x"` in another class, even in another package, are the same object
[1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5):

```java
var a = "x";
var b = "x";
System.out.println(a == b);   // true: both are the pooled "x"
```

![c = new String("x") and e = new String("x") each point to their own String object on the heap; a and b point to the pooled "x"; d = c.intern() points back to the pooled "x". All three String objects point to the same byte[] value holding 0x78, the letter x](/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/string-pool-references.svg)

### `"x"` vs `new String("x")`

`new String("x")` says: the new string "is a copy of the argument string"
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html). You get a separate `String`
object on the heap. Same content, different object:

```java
var a = "x";
var c = new String("x");
System.out.println(a == c);   // false: c is a new object
```

A detail most answers miss: in JDK 25 that constructor doesn't copy the characters. It does
`this.value = original.value;` [10](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java).
So `c` is a new `String` object pointing to the **same** `byte[]` as the pooled `"x"`. Every `new String("x")` does
this: `e = new String("x")` is one more object, but still the same array. That isn't string deduplication, which is off
by default [19](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html); it's just the constructor. That's safe only because nobody can change that array. I checked: with `--add-opens`,
writing `y` into `c`'s bytes turned `a`, `e`, and every `"x"` in the JVM, into `"y"`.

The Javadoc even tells you not to bother: "Unless an explicit copy of `original` is needed, use of this
constructor is unnecessary since Strings are immutable"
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).

Classic follow-up question: *how many objects does `new String("x")` create?* The honest answer is "one new
`String`, plus the pooled literal `"x"` if it isn't there already". The literal refers to the pooled instance
[1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5), and the constructor makes a new
`String` [6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html). Say it that way and
you'll sound like you understand it, not like you memorised "two".

### Strings built at run time

The sharing above works only for literals. Most strings in a real service come from data: a JSON field, a database
column, `StringBuilder.toString()`. Take `var s = "x";` and compare:

- `"x" + "y" + "z"` is a constant expression. The compiler turns it into the literal `"xyz"`, so it's the pooled
  object. Strings "concatenated from constant expressions" are "treated as if they were literals"
  [1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5).
- `s + "y" + "z"` runs at run time. It's "newly created and therefore distinct"
  [1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5), with its **own** `byte[]`. Do it twice
  (`d` and `e` below) and you get two more arrays holding the same three bytes.

That waste is why string deduplication exists (`-XX:+UseStringDeduplication`, off by default)
[15](https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html). It started in G1
[22](https://openjdk.org/jeps/192); since JDK 18, Serial, Parallel and ZGC support it too
[23](https://www.oracle.com/java/technologies/javase/18all-relnotes.html). For strings that survive a few GCs, it
points equal strings at one shared array [19](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html).
It changes only the hidden `value` field, so `==` stays `false`. Its design document measured that duplicate strings filled 13.5% of the live heap on average
[22](https://openjdk.org/jeps/192). I checked on JDK 25: with the flag, `d` and `e` ended up on the pool's own array.

![Left panel, default: a = "xyz" and b = "x" + "y" + "z" are one pooled object; it and c = new String("xyz") use the pool's byte array; d and e, both s + "y" + "z", each have their own byte array. Right panel, with -XX:+UseStringDeduplication after a few GCs: all of them use the pool's byte array](/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/string-dedup-xyz.svg)

It's not the string pool: the pool shares objects you ask for, deduplication shares arrays the JVM finds by itself.

### What `.intern()` does

`intern()` is how you ask for the pooled version. If the pool already has an equal string (checked with
`equals()`), you get that one back. If not, your string is added to the pool and returned
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html). The contract:
`s.intern() == t.intern()` is `true` if and only if `s.equals(t)` is `true`
[6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html).

So `c.intern()` returns the pooled `"x"`, the same object as `a`:

```java
var a = "x";
var c = new String("x");
System.out.println(a == c.intern());   // true
```

One more trap the JLS calls out. `"Hel" + "lo"` is a constant expression, so it's computed at compile time and
pooled. `"Hel" + lo` (where `lo` is a variable) is computed at run time and is "newly created and therefore
distinct" [1](https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5). Same text, different object.

**More history:** before JDK 7, interned strings lived in the permanent generation. In JDK 7 they moved into the
main heap (young and old generations) [11](https://docs.oracle.com/javase/7/docs/technotes/guides/vm/enhancements-7.html).

### What `equals()` compares on a String

Here's `String.equals()` in JDK 25, trimmed slightly
[10](https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java):

```java
if (this == anObject) return true;                 // same object: done
return anObject instanceof String aString          // must be a String
        && coder == aString.coder                  // same encoding
        && StringLatin1.equals(value, aString.value); // same bytes, one by one
```

So `a.equals(c)` is `true` because the bytes match, not because `a` and `c` share an array. A string with its own
copy, `new String(new char[] {'x'})`, is equal too. And `"x".intern()` returns `"x"` itself, so
`"x".intern().equals(c)` is exactly the same call as `"x".equals(c)`.

## `==` vs `equals()` and the Integer cache

Now the fun part. `Integer` is an object, so `==` between two `Integer`s compares references
[3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.21.3). `equals()` compares values: true if
the argument "is an `Integer` object that contains the same `int` value"
[7](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html).

So why is this `true`?

```java
Integer i1 = 127, i2 = 127;
System.out.println(i1 == i2);   // true
```

When you write `Integer i1 = 127`, the compiler boxes it with `Integer.valueOf(127)`. Check it yourself with
`javap -c`. And `valueOf` has this promise in its Javadoc: "This method will always cache values in the range -128
to 127, inclusive, and may cache other values outside of this range"
[7](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html).

127 is in range, so `i1` and `i2` are the same cached object. 128 isn't, so you get two fresh objects:

```java
Integer j1 = 128, j2 = 128;
System.out.println(j1 == j2);   // false
```

![Integer.valueOf decision: values from -128 to high (127 by default) return the cached object; others create a new Integer](/assets/blog/20261211-003322-java-string-pool-immutability-integer-cache/integer-valueof-cache.svg)

### Where the −128…127 rule comes from

It's in the language spec. If you box a constant `int` between `-128` and `127`, "It is always the case that `a`
`==` `b`" [2](https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.7). The JLS calls this "a
pragmatic compromise". Ideally every box of the same value would be identical, but that's not practical. For other
values, "the rule disallows any assumptions about the identity of the boxed values"
[2](https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.7).

In OpenJDK, the cache lives in `Integer.IntegerCache`. The low end is fixed at `-128`. The high end defaults to
`127` and "may be controlled by the `-XX:AutoBoxCacheMax=<size>` option"
[9](https://github.com/openjdk/jdk25u/blob/master/src/java.base/share/classes/java/lang/Integer.java). I reran the
quiz with `-XX:AutoBoxCacheMax=1000` and `j1 == j2` (both 128) flipped to `true`. That's exactly why you should never rely on it.
Your code's correctness would depend on a JVM flag.

### `Integer == int`

When one side is a primitive, Java unboxes and compares the numbers. The JLS applies binary numeric promotion, and
"binary numeric promotion may include unboxing conversion"
[4](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.21.1):

```java
Integer j1 = 128;
int k = 128;
System.out.println(j1 == k);   // true: j1 is unboxed to 128
```

The catch: if `j1` were `null`, unboxing "throws a `NullPointerException`"
[16](https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.8).

### The official "don't do this"

`Integer` is documented as a value-based class. You "should treat instances that are equal as interchangeable"
[7](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html), and "a program should not
attempt to distinguish between their identities, whether directly via reference equality"
[8](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/doc-files/ValueBased.html). The
`Integer(int)` constructor has been deprecated since Java 9 in favour of `valueOf`
[7](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html).

## How to answer this in a screening

- `==` on objects compares references. `equals()` compares values. Lead with this.
- Inside a `String` is a `byte[]` plus a Latin-1/UTF-16 `coder`. `final` only fixes the reference. The bytes stay
  safe because the array never leaks: no getter, copies in and out, reflection blocked.
- String literals and constant expressions are interned. `new String("x")` makes a new object. `intern()` returns
  the pooled instance.
- Immutability makes pooling safe, and also gives thread safety, security and a cached hash.
- `Integer.valueOf` always caches −128…127. The upper bound can be raised with `-XX:AutoBoxCacheMax`, so never
  rely on it.
- **Red flag:** "`==` works for small numbers, so it's fine." It isn't.

## Key takeaways

- Use `equals()` (or `Objects.equals()` when nulls are possible
  [17](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object)))
  for `String` and boxed types. Always.
- `new String("literal")` is almost never what you want.
- `Integer == int` unboxes, so watch for `null`.
- If a test passes with small IDs and fails in prod, check for `==` on `Integer`.

---

How many did you get right? Drop your score in the comments. Then go grep
your codebase for `==` on boxed types.

**References**

- [1] The Java Language Specification, Java SE 25: String Literals, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-3.html#jls-3.10.5
- [2] The Java Language Specification, Java SE 25: Boxing Conversion, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.7
- [3] The Java Language Specification, Java SE 25: Reference Equality Operators == and !=, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.21.3
- [4] The Java Language Specification, Java SE 25: Numerical Equality Operators == and !=, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html#jls-15.21.1
- [5] The Java Language Specification, Java SE 25: final Field Semantics, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-17.html#jls-17.5
- [6] Java SE 25 API: java.lang.String, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/String.html
- [7] Java SE 25 API: java.lang.Integer, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html
- [8] Java SE 25 API: Value-based Classes, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/doc-files/ValueBased.html
- [9] OpenJDK jdk25u source: Integer.java (`IntegerCache`, `valueOf`), OpenJDK (GitHub): https://github.com/openjdk/jdk25u/blob/master/src/java.base/share/classes/java/lang/Integer.java
- [10] OpenJDK source at tag jdk-25+36: String.java, OpenJDK (GitHub): https://github.com/openjdk/jdk/blob/jdk-25%2B36/src/java.base/share/classes/java/lang/String.java
- [11] Java Virtual Machine Enhancements in JDK 7, Oracle: https://docs.oracle.com/javase/7/docs/technotes/guides/vm/enhancements-7.html
- [12] OpenJDK jdk8u source: String.java, OpenJDK (GitHub): https://github.com/openjdk/jdk8u/blob/master/jdk/src/share/classes/java/lang/String.java
- [13] The Java Tutorials: Immutable Objects, Oracle: https://docs.oracle.com/javase/tutorial/essential/concurrency/immutable.html
- [14] The Java Tutorials: Strings, Oracle: https://docs.oracle.com/javase/tutorial/java/data/strings.html
- [15] HotSpot Virtual Machine Garbage Collection Tuning Guide, JDK 25: Garbage-First (G1) Garbage Collector, Oracle: https://docs.oracle.com/en/java/javase/25/gctuning/garbage-first-g1-garbage-collector1.html
- [16] The Java Language Specification, Java SE 25: Unboxing Conversion, Oracle: https://docs.oracle.com/javase/specs/jls/se25/html/jls-5.html#jls-5.1.8
- [17] Java SE 25 API: java.util.Objects, Oracle: [Objects.equals(Object, Object)](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Objects.html#equals(java.lang.Object,java.lang.Object))
- [18] JEP 254: Compact Strings, OpenJDK: https://openjdk.org/jeps/254
- [19] The java Command, JDK 25 (`-XX:-CompactStrings`, `-XX:+UseStringDeduplication`), Oracle: https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html
- [20] The Java Tutorials: A Strategy for Defining Immutable Objects, Oracle: https://docs.oracle.com/javase/tutorial/essential/concurrency/imstrat.html
- [21] JEP 403: Strongly Encapsulate JDK Internals, OpenJDK: https://openjdk.org/jeps/403
- [22] JEP 192: String Deduplication in G1, OpenJDK: https://openjdk.org/jeps/192
- [23] JDK 18 Release Notes (string deduplication in Serial, Parallel and ZGC), Oracle: https://www.oracle.com/java/technologies/javase/18all-relnotes.html
