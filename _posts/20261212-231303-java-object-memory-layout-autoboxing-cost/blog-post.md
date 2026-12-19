---
title: "An Integer Costs 16 Bytes: Where Your Java Memory Really Goes"
excerpt: "Object headers, padding and compressed oops explained with real measurements, plus what autoboxing costs on a hot path."
coverImage: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/diagram-light.webp"
coverImageDark: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/diagram-dark.webp"
ogImage:
  url: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/og.png"
date: "2026-12-14T00:00:00.000Z"
author:
  name: Maciej Leśniak
  picture: "/assets/blog/authors/maciek3.jpg"
tags:
  - Java
  - Performance
  - Screening questions
status: published
carousel:
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-01.png"
    alt: "An Integer costs 16 bytes"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-02.png"
    alt: "What's inside an object"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-03.png"
    alt: "Small objects, big overhead"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-04.png"
    alt: "Same data, 11× the memory"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-05.png"
    alt: "4-byte references on 64 bits"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-06.png"
    alt: "The 32 GB cliff"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-07.png"
    alt: "One flag: compact headers"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-08.png"
    alt: "Autoboxing on a hot path"
  - src: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/carousel/slide-09.png"
    alt: "Key takeaways"
infographic: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/infographic-light.png"
infographicDark: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/infographic-dark.png"
infographicAlt: "An Integer costs 16 bytes"
thumbnail: "/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/thumbnail.webp"
thumbnailWidth: 1536
thumbnailHeight: 1024
---

Store one million prices in a `long[]`, and you use 8 MB.

Store the same million prices in a `List<Long>`, and you use 28 MB. Put them in a `HashMap<Long, Long>`, with an ID as
the key, and you're at 88 MB.

The data didn't grow. Everything around it did.

In most applications, nobody notices. In a pricing service that handles every market tick, it decides how often the
garbage collector has to run and how well the CPU cache works. That's why interviewers for low-latency teams ask: "What
does an object look like in memory, and what does autoboxing cost you?"

You don't need to memorize byte tables to answer well. You need a simple picture of an object, and one or two numbers
you can work out yourself.

All the numbers here are my own measurements on a 64-bit JDK 25.

## What's inside an object

Every Java object on the heap has three parts:

1. **A header** that the JVM needs.
2. **Your fields.**
3. **Padding**, empty bytes that round the size up.

### The header

By default, the header takes 12 bytes. The first 8 are called the **mark word**. The JVM keeps its own notes there:
the identity hash code, the object's age for the garbage collector, and lock information for `synchronized`
[1](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/oops/markWord.hpp#L37). The next 4 bytes point to
the
object's class, so the JVM knows what it's looking at.

Arrays have 4 more bytes for their length. That makes an array header 16 bytes.

### The padding

Objects start at addresses that are a multiple of 8 bytes by default
[2](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html). So the total size is always rounded up to the
next multiple of 8.

Now you can work out the headline yourself. An `Integer` is a 12-byte header plus a 4-byte `int`. That's 16 bytes, four
times the size of the number inside.

A `Long` is 12 plus 8, which is 20. Rounded up, that's 24 bytes to hold 8 bytes of data.

### A realistic example

Let's take something closer to real life:

```java
class Tick {
    long ts;     // 8 bytes
    double px;   // 8 bytes
    int qty;     // 4 bytes
    byte side;   // 1 byte
}
```

That's 21 bytes of data. The object takes 40.

![Byte layout of a Tick object: 40 bytes with default headers, including 12 bytes of header and 7 of padding, and 32 bytes with compact headers](/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/tick-object-layout.svg)

Look at the order of the fields. I declared `ts` first, but the JVM put `qty` first. It's free to move fields around,
and
here it used the small `int` to fill the 4-byte gap after the header. So there's no need to sort your fields by
size to save memory. The JVM does it for you.

Here are the sizes I measured for some common objects:

| Object                       | Useful data | Size in memory |
|------------------------------|-------------|----------------|
| `new Object()`               | 0 bytes     | 16 bytes       |
| `Integer`                    | 4 bytes     | 16 bytes       |
| `Long`                       | 8 bytes     | 24 bytes       |
| `Double`                     | 8 bytes     | 24 bytes       |
| record with two `int` fields | 8 bytes     | 24 bytes       |
| `int[1000]`                  | 4,000 bytes | 4,016 bytes    |

The last row is the one to remember. Overhead is paid per *object*, not per value. One array with 1,000 numbers pays
it once. A thousand small objects pay it a thousand times.

## Compressed oops, and the 32 GB cliff

"Oop" is JVM slang for "ordinary object pointer", which is just a reference. On a 64-bit machine you'd expect a
reference to take 8 bytes. On most JVMs, it takes 4.

The trick is neat. Objects always start at a multiple of 8, so the last three bits of every address are zero. Why store
them? The JVM stores a smaller number and multiplies it by 8 when it needs the real address. With 32 bits, that's enough
to reach 32 GB of
heap [3](https://docs.oracle.com/en/java/javase/25/vm/java-hotspot-virtual-machine-performance-enhancements.html).

This is on by default, and you get it for free. Until your heap gets too big. I started the same JVM twice and asked it
about the setting:

```
-Xmx31g   UseCompressedOops = true
-Xmx33g   UseCompressedOops = false
```

Two more gigabytes, and every reference in your application doubles in size. In my test, an `Integer[1000]` went from
4,016 to 8,016 bytes. The million prices in a `List<Long>` went from 28 MB to 32 MB.

So moving from a 31 GB heap to a 33 GB heap can leave you with *less* room for your data. If someone suggests "let's
just
give it a bit more memory" and you're near that line, stay below it or go well past it.

There's also a flag, `-XX:ObjectAlignmentInBytes=16`, that raises the limit. It comes with more padding per object, so
the documentation warns that you may not gain anything
[2](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html).

## Compact headers: a switch worth testing

JDK 25 has an option that shrinks the header from 12 bytes to 8. It packs the class pointer into the unused part of the
mark word:

```bash
java -XX:+UseCompactObjectHeaders -jar app.jar
```

It's off by default in JDK 25, but it's no longer an experiment [6](https://openjdk.org/jeps/519). The documentation
says it saves 4 bytes per object on average and "often improves
performance", and that it's expected to become the default later
[2](https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html).

Here's what it did to my examples:

|                                              | Default  | Compact headers |
|----------------------------------------------|----------|-----------------|
| `Tick`                                       | 40 bytes | 32 bytes        |
| `Long`                                       | 24 bytes | 16 bytes        |
| `Integer`                                    | 16 bytes | 16 bytes        |
| 1 million prices in a `List<Long>`           | 28 MB    | 20 MB           |
| 1 million entries in a `HashMap<Long, Long>` | 88 MB    | 64 MB           |

Notice that `Integer` gained nothing. It went from 16 bytes to 12, and padding pushed it back to 16. That's a good
reminder that sizes move in steps of 8. Saving 4 bytes sometimes saves 8, and sometimes nothing.

For a service with many small objects, this is one flag and a load test. It's hard to find a cheaper experiment.

## Values and references: what = really copies

Before we get to boxing, one short detour, because interviewers often ask it in the same breath.

A variable of a primitive type holds the value. A variable of any other type holds a reference. Assigning always copies
what's in the variable:

```java
int a = 5;
int b = a;        // copies the number
b++;              // a is still 5

Tick t1 = new Tick();
Tick t2 = t1;     // copies the reference, not the object
t2.qty = 100;     // t1.qty is now 100 too
```

The same is true for method arguments. Java always passes a copy, but for objects it's a copy of the reference. The
method can change your object, but it can't make your variable point to a different one.

This matters for memory, too. A `long[]` holds the numbers themselves, side by side. A `List<Long>` holds references,
and
the numbers live somewhere else.

![Diagram: a long array stores prices side by side, while a List of Long stores references that point to separate 24-byte objects](/assets/blog/20261212-231303-java-object-memory-layout-autoboxing-cost/long-array-vs-boxed-list.svg)

That's where the 28 MB comes from: 4 bytes for each reference and 24 for each `Long`, times a million.

There's a second cost you can't see in the picture. To add up the array, the CPU reads memory in a straight line, which
it's very good at. To add up the list, it has to follow a reference for every single price.

## What boxing costs on a hot path

**Autoboxing** is when the compiler turns a primitive into an object for you. It's convenient, and easy to miss:

```java
Long total = 0L;
for (int i = 0; i < 10_000_000; i++) {
    total += i;   // unbox, add, box again
}
```

One capital letter makes the difference. With `long total`, this loop creates no objects. With `Long total`, every round
can create a new one. The small cache doesn't help much. Java keeps ready-made objects for small values, -128 to 127 in
the case of `Integer` [4](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html), and
prices
are rarely that small.

I ran this loop three times in a row with the standard C2 compiler and measured how much memory it asked for:

| Round | `Long total`        | `long total` |
|-------|---------------------|--------------|
| 1     | about 240 MB, 34 ms | 0 MB, 4 ms   |
| 2     | about 240 MB, 31 ms | 0 MB, 3 ms   |
| 3     | **0 MB**, 4 ms      | 0 MB, 2 ms   |

Rounds 1 and 2 are what everyone warns you about. Ten million objects of 24 bytes each, all thrown away at once. It's
a rough timing, not a benchmark, but about ten times slower is a clear signal.

Round 3 is what most articles leave out. Nothing in the code changed, and the garbage disappeared.

The JIT compiler had caught up. It noticed that these `Long` objects never leave the method, so nobody could tell if
they
existed or not. So it stopped creating them. The technique is called **escape analysis**, and it's on by default
[3](https://docs.oracle.com/en/java/javase/25/vm/java-hotspot-virtual-machine-performance-enhancements.html).

So is boxing a problem or not? Here's the version I'd give in an interview:

* **Boxed values that stay inside a method** are often optimized away, but only after warm-up, and you can't count on
  it. A small change in the code can bring the garbage back.
* **Boxed values that you store** in a list, a map or a field are never optimized away. They escape. You pay the full
  price
  every time.

For a trading service, the second group is usually the real problem. A `Map<Long, Double>` with prices by instrument,
updated on every tick, creates a new `Double` on every update. That's a steady stream of garbage, and the collector has
to clean it up while your traders are waiting.

## What to do about it

In order of effort:

1. **Look for capital letters.** `Long`, `Double` and `Integer` in loops, fields and return types. Change them to
   primitives where `null` isn't needed.
2. **Use primitive arrays and streams** for number-heavy work: `long[]`, `LongStream`, `mapToLong()`.
3. **Use a primitive collection** if you need a map with number keys on a hot path. Eclipse Collections, for
   example, has lists, sets and maps for all primitive types
   [5](https://github.com/eclipse-collections/eclipse-collections).
4. **Test compact headers** if you have millions of small objects that you can't get rid of.

And please measure before you do any of this. Java Flight Recorder shows you which lines allocate the most. Boxing in a
method that runs twice a day isn't worth a single minute of your time.

## How to answer this in a screening

A strong answer covers these points:

* **Layout:** a 12-byte header by default, then the fields, then padding to a multiple of 8.
* **References:** 4 bytes thanks to compressed oops, up to a heap of about 32 GB.
* **Example:** an `Integer` is 16 bytes for a 4-byte number, and a `Long` is 24.
* **Boxing:** extra memory, extra garbage and extra pointer-chasing.
* **Nuance:** the JIT can remove short-lived boxes, but not the ones you store.

**Red flag:** "Autoboxing is free, the JVM optimizes it." Sometimes it does. Never for values in a collection.

**Bonus point:** knowing why a 33 GB heap can hold less than a 31 GB one.

## Key takeaways

* You pay per object, not per value. Fewer, bigger objects are cheaper than many small ones.
* Sizes go up in steps of 8 bytes, so a small saving may save nothing.
* Crossing 32 GB of heap doubles the size of every reference.
* Boxing in collections is the cost that stays.

---

Try it on your own service: start it with `-XX:+UseCompactObjectHeaders` on JDK 25 in a test environment, run your usual
load, and compare the heap size after a full garbage collection. It's one flag, and the result might surprise you.

**References**

- [1] markWord.hpp, tag jdk-25-ga,
  OpenJDK: https://github.com/openjdk/jdk/blob/jdk-25-ga/src/hotspot/share/oops/markWord.hpp
- [2] The java Command, JDK 25, Oracle: https://docs.oracle.com/en/java/javase/25/docs/specs/man/java.html
- [3] HotSpot Virtual Machine Performance Enhancements, JDK 25,
  Oracle: https://docs.oracle.com/en/java/javase/25/vm/java-hotspot-virtual-machine-performance-enhancements.html
- [4] Integer, Java SE 25 API,
  Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Integer.html
- [5] Eclipse Collections, project README, Eclipse
  Foundation: https://github.com/eclipse-collections/eclipse-collections
- [6] JEP 519: Compact Object Headers, OpenJDK: https://openjdk.org/jeps/519
