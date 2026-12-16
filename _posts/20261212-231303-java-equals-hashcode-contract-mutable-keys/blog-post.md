---
title: "The Object That Vanished From a HashSet (While Still Being in It)"
excerpt: "The equals and hashCode contract in plain words, and why changing one field can make an object unfindable in a HashSet."
coverImage: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/diagram-light.webp"
coverImageDark: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/diagram-dark.webp"
ogImage:
  url: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/og.png"
date: "2026-12-14T00:00:00.000Z"
author:
  name: Maciej Leśniak
  picture: "/assets/blog/authors/maciek3.jpg"
tags:
  - Java
  - Collections
  - Screening questions
status: published
carousel:
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-01.png"
    alt: "Your HashSet is hiding data"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-02.png"
    alt: "A broken key hides your data"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-03.png"
    alt: "The contract: three rules"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-04.png"
    alt: "A field in the key changes"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-05.png"
    alt: "The ID arrives after add()"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-06.png"
    alt: "equals() without hashCode()"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-07.png"
    alt: "A subclass changes equals()"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-08.png"
    alt: "A record holding a mutable object"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-09.png"
    alt: "The fix: two questions per field"
  - src: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/carousel/slide-10.png"
    alt: "Check your codebase today"
infographic: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/infographic-light.png"
infographicDark: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/infographic-dark.png"
infographicAlt: "The object that vanished from a HashSet"
thumbnail: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/thumbnail.webp"
thumbnailLight: "/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/thumbnail-light.webp"
thumbnailWidth: 1248
thumbnailHeight: 832
---

Here's a bug that looks like a JVM problem and isn't one.

You put an order into a `HashSet`. Later, the order gets filled, so you update its status. Then you ask the set whether
it contains that order.

It says no.

So you print the set, and there it is. Same object, same reference, sitting right inside a collection that claims it
has never seen it.

```java
var order = new Order("T-1", "NEW");
var set = new HashSet<Order>();
set.add(order);

order.status = "FILLED";

System.out.println(set.contains(order)); // false
System.out.println(set.size());          // 1
System.out.println(set);                 // [T-1:FILLED]
```

Interviewers love this one, because you can only explain it if you understand the `equals()` and `hashCode()` contract
*and* how a hash table uses it. Let's take both, one at a time. I ran every example here on JDK 25.

## The contract in plain words

Two methods, one promise. The full text is in the `Object` documentation
[1](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html), but it comes down to a few
rules.

**`equals()` has to behave like real equality:**

* An object equals itself.
* If A equals B, then B equals A.
* If A equals B and B equals C, then A equals C.
* Asking twice gives the same answer, as long as nothing relevant changed.
* Nothing equals `null`.

**`hashCode()` has to agree with `equals()`:**

* Equal objects must return the same hash code.
* The hash code must stay the same while the fields used by `equals()` stay the same.

There's one thing the contract does *not* say, and developers often get it backwards. Two different objects are
allowed to have the same hash code.

So the rule goes in one direction only:

| Situation              | Hash codes                           |
|------------------------|--------------------------------------|
| `a.equals(b)` is true  | must be the same                     |
| `a.equals(b)` is false | may be the same, better if different |

Think of a hash code as a postcode. Two people at the same address must have the same postcode. Two people with the
same postcode don't have to live together.

Now look again at the second rule in the `hashCode()` list above, the one about staying the same. Oracle's text has a
condition in it: the hash code must stay the same only "provided no information used in `equals` comparisons on the
object is modified" [1](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html#hashCode()).
So the contract lets the hash code change when those fields change. Our `Order` class broke no rule of `Object`.

The rule we broke is in the documentation for `Set`. If you change an element in a way that affects `equals()` while
it's in the set, the behavior of the set is "not specified"
[2](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Set.html). `Map` says the same about keys
[3](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html). In other words: you're on your own.

## Why the order disappears

"Not specified" doesn't mean random. With `HashSet` we can see exactly what happens, because it's a `HashMap` on the
inside [6](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashSet.html).

Here's the class that causes the trouble:

```java
class Order {
    String id;
    String status;

    Order(String id, String status) {
        this.id = id;
        this.status = status;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Order x
               && id.equals(x.id)
               && status.equals(x.status);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, status);
    }
    
    @Override
    public String toString() {
        return id + ":" + status;
    }
}
```

It looks fine. An IDE could have generated it. The problem is that `status` takes part in both methods, and `status`
changes.

**Step 1: add.** The set calls `hashCode()` while the status is `NEW`. It uses the result to choose a bucket, and it
also saves that number next to the element.

**Step 2: change.** You set the status to `FILLED`. From now on, `hashCode()` would return a different number. But nobody
tells the set. The element stays in its old bucket, with its old saved hash.

**Step 3: ask.** `contains(order)` calls `hashCode()` again and gets the new number. That usually points to another
bucket, which is empty or holds something else.

![Diagram: the set stores the hash of status NEW; after the status changes to FILLED, searching with the new value misses on the hash and searching with the old value misses on equals](/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/mutated-element-lookup.svg)

Here's a detail most developers skip. People say "the bucket changed". Often it did, but that isn't the whole story. With
only 16 buckets, the old and new hash codes will sometimes point to the same one.

You still won't find it. Before it ever calls `equals()`, `HashMap` compares the saved hash with the hash you're
searching for [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java#L632).
They're different, so it moves on.

I wanted to be sure, so I repeated the experiment with 10,000 different orders, each in its own set. If sharing a
bucket were enough, some of them would have been found. All 10,000 vanished.

## The old value doesn't help either

A clever developer might say: "Fine, then I'll search with the old values."

```java
set.contains(new Order("T-1", "NEW")); // false
```

Still `false`. This time the hash matches, so the set looks in the right bucket and finds our object. Then it calls
`equals()`, which compares `NEW` with `FILLED`, and says no.

So the new value fails on the hash, and the old value fails on `equals()`. No search can reach this element anymore.
It's in the set, but it's unreachable through the front door.

That has some ugly consequences:

* `set.remove(order)` returns `false` and removes nothing.
* `set.add(order)` returns `true` and adds the same object **again**. My set now printed
  `[T-1:FILLED, T-1:FILLED]`. **A set with a duplicate**.
* If the set lives a long time, the lost elements pile up. Your code tries to remove them, nothing happens, and memory
  keeps growing.

That last one is why this bug often shows up as a memory leak in production, weeks after the code was written.

## The version you'll meet in real code

Nobody writes `order.status = "FILLED"` right after `set.add(order)` in a demo-sized method. In real projects, the add
and the change are far apart. The version I'd look for first involves the database.

```java
class Entity {
    Long id; // null until the database assigns it

    @Override
    public boolean equals(Object o) {
        return this == o || o instanceof Entity e && id != null && id.equals(e.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }
}
```

This looks like good advice followed well: equality is based on the ID. But a new entity has no ID yet. If you add it
to a set first and save it afterwards, the ID goes from `null` to 42, and the hash code changes with it. I simulated
exactly that, without a real database, and `contains()` returned `false`.

There are two clean ways out. Save first and add to the set afterwards, or create the ID yourself in the constructor, for
example with `UUID.randomUUID()`, so it's never `null`.

## Do other collections have this problem?

It depends on how they search. I changed an element inside four collections and asked each one for it:

| Collection                  | Finds the changed element? | Why                                                |
|-----------------------------|----------------------------|----------------------------------------------------|
| `ArrayList`                 | yes                        | checks every element with `equals()`, no hashing   |
| `HashSet`                   | no                         | saved hash doesn't match                           |
| `ConcurrentHashMap` key set | no                         | also saves the hash                                |
| `TreeSet`                   | no, in my test             | the element is now in the wrong place in the order |

`TreeSet` is the interesting one. It doesn't use hash codes at all. It compares elements with `compareTo()`
[7](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeSet.html). When I changed the smallest of
seven elements from 10 to 99, the set printed `[99, 20, 30, 40, 50, 60, 70]`. A sorted set that isn't sorted. So the
lesson isn't really about hashing. Any collection that remembers where it put something depends on that something not
changing.

## Three more ways to break it

Mutable fields are the most common cause, but what else can go wrong?

### 1. You wrote equals() and forgot hashCode()

```java
class Trade {
    final String id;

    Trade(String id) {
        this.id = id;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Trade t && t.id.equals(id);
    }
    // no hashCode()
}
```

The two trades below are equal, but each one inherits the default `hashCode()` from `Object`, which returns different
numbers for different objects as far as it reasonably can
[1](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html).

```java
var trades = new HashSet<Trade>();

trades.add(new Trade("A"));
trades.add(new Trade("A"));

trades.size();                   // 2
trades.contains(new Trade("A")); // false
```

Nothing changed here. The contract was broken from the start: equal objects, different hash codes. The rule of thumb is
short: override both, or neither.

### 2. A subclass adds a field

Say `Point` compares `x`. Then `ColorPoint extends Point` compares `x` *and* a color.

```java
point.equals(colorPoint); // true
colorPoint.equals(point); // false
```

The point thinks they're equal, and the colored point disagrees. That breaks the "if A equals B, then B equals A" rule.
Now the result of a lookup depends on which object happens to be on the left side of the comparison.

The simple way out is not to extend classes that define equality. Make them `final`, or give `ColorPoint` a `Point`
field instead of a parent.

### 3. A record with a list inside

"I use records, so I'm safe." Almost.

A record gives you matching `equals()` and `hashCode()` for free, based on its components. But it's only *shallowly*
immutable [5](https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Record.html). You can't replace the
list, but you can change what's in it:

```java
record Tagged(String id, List<String> tags) {}

var tagged = new Tagged("T", new ArrayList<>(List.of("x")));
var records = new HashSet<Tagged>();
records.add(tagged);
tagged.tags().add("y");

records.contains(tagged); // false
```

It's the same vanishing act, with modern syntax. The fix is one line in the constructor:

```java
record Tagged(String id, List<String> tags) {
    Tagged {
        tags = List.copyOf(tags);
    }
}
```

`List.copyOf` gives the record its own list that nobody can modify. Now `tagged.tags().add("y")` throws an
exception, right where the mistake is.

## How to fix it

Ask two questions about every field before it goes into `equals()` and `hashCode()`.

![Flowchart: use a field in equals and hashCode only if it is part of the object's identity and cannot change after creation](/assets/blog/20261212-231303-java-equals-hashcode-contract-mutable-keys/choosing-key-fields.svg)

For an order, the ID is its identity. The status is just something that happens to it. An order that gets filled is
still the same order. So the fix is to compare only the ID, and to make the ID `final`:

```java
class Order {
    final String id;
    String status;

    Order(String id, String status) { this.id = id; this.status = status; }

    @Override public boolean equals(Object o) {
        return o instanceof Order x && id.equals(x.id);
    }
    @Override public int hashCode() { return id.hashCode(); }
}
```

Often there's an even simpler option: don't put the object in the set at all. Use a `Map<String, Order>` with the ID as
the key. A `String` can't change, so the key can't drift, and you can update the order as often as you like.

**What if you already have a broken set?** You can still get things out, because iteration doesn't search. It just
walks through everything. `set.removeIf(o -> o.id.equals("T-1"))` worked in my test even after `remove()` had failed. The
iterator removes the entry using the saved hash, not a freshly calculated one
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java#L1622). Copying
everything into a new `HashSet` also works, because every hash is calculated again.

Treat both as first aid. The real fix is the key.

## In case a similar question comes up during a screening...

A strong answer fits in about a minute: 

* **Contract:** equal objects must have equal hash codes. The reverse isn't required.
* **Break it without changing anything:** override `equals()` only, and a `HashSet` happily stores duplicates.
* **Break it with a mutable key:** the set saved the old hash, so `contains()` and `remove()` fail, and `add()` creates a
  duplicate.
* **Fix:** build equality from fields that identify the object and never change.

**Red flag:** "The object is removed from the set." It isn't. It's still there, still using memory, and no lookup can
reach it.

**Bonus point:** saying that the lookup fails even when the bucket stays the same, because the saved hash is compared
first.

## Key takeaways

* The hash code is read once, when you add the element. The set never checks it again.
* Change a field used by `equals()`, and both the old and the new value stop working for lookups.
* Records help, but only if everything inside them is immutable too.
* When in doubt, use a `Map` keyed by a stable ID.

---

Try this today: search your codebase for `HashSet` and `HashMap`, and check the key types. If you find one with a
setter for a field used in `equals()`, you've probably found a bug that's waiting for its moment.

**References**

- [1] Object, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Object.html
- [2] Set, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Set.html
- [3] Map, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/Map.html
- [4] HashMap.java, tag jdk-25-ga, OpenJDK: https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/util/HashMap.java
- [5] Record, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/lang/Record.html
- [6] HashSet, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/HashSet.html
- [7] TreeSet, Java SE 25 API, Oracle: https://docs.oracle.com/en/java/javase/25/docs/api/java.base/java/util/TreeSet.html
