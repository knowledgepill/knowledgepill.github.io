---
title: "A Five-Step Memory Footprint Audit for Java Services"
excerpt: "The heap is only one line of the bill. Measure the whole process, split it by JVM area, look inside the biggest one, and rank the fixes by what they really save."
preview: false
coverImage: "/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/diagram-light.webp"
coverImageDark: "/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/diagram-dark.webp"
ogImage:
  url: "/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/og.png"
date: "2026-12-16T00:00:00.000Z"
author:
  name: Maciej Leśniak
  picture: "/assets/blog/authors/maciek3.jpg"
tags:
  - JVM
  - Memory
  - Overviews
thumbnail: "/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/thumbnail.webp"
thumbnailLight: "/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/thumbnail-light.webp"
thumbnailWidth: 1248
thumbnailHeight: 832
---

In a container, the memory limit covers your Java memory footprint as a whole, not just the heap. The JVM (Java Virtual Machine, the program that runs your Java code), though, spreads that memory over several
areas, and each area has its own tool. That's what makes footprint work confusing: the number you can tune easily
(`-Xmx`) is not the number that gets your pod killed.

I ran a small JVM memory analysis on a test service to show the order that works. The service was started with `-Xmx512m`. The JVM
had committed 688 MB (megabytes), the OS (operating system) counted 523 MB, and only 147 MB of the heap held live data. Two changes later, the live
data was down to 71 MB.

Here are the five steps, the tool for each, and what each number told me.

![The five steps of a memory footprint audit](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/audit-flow.svg)

## The test service

The audit target is `OrderService`, a small Java 25 program that keeps memory where real services do:

* a `HashMap<Long, Order>` cache with one million orders,
* a pool of 200 worker threads that wait for work,
* a 64 MB direct buffer (memory outside the heap, like a network buffer),
* a loop that builds short-lived report strings.

```java
record Order(long id, String customer, int quantity) { }

static final Map<Long, Order> cache = new HashMap<>();
static final ByteBuffer networkBuffer = ByteBuffer.allocateDirect(64 * 1024 * 1024);
```

I started it with Native Memory Tracking (NMT) and a GC (garbage collection) log switched on:

```bash
java -Xmx512m -XX:NativeMemoryTracking=summary -Xlog:gc:file=gc.log -cp target/classes lab.OrderService
```

NMT must be enabled at startup. It costs "a 5% -10% performance overhead"
[1](https://docs.oracle.com/en/java/javase/25/vm/native-memory-tracking.html#GUID-98C3E4BD-6DBC-4BE8-9369-B3EEB858F851),
so in production you switch it on for the audit, not forever.

## The numbers, and how they overlap

Footprint work uses several numbers, each from a different tool, and they overlap. Here's how they fit together
before the steps use them.

![How the memory numbers overlap: the container limit around everything, RSS and NMT committed overlapping inside it, NMT reserved reaching past the limit, and the heap's committed, used and live data nested below](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/memory-terms-overlap.svg)

From the outside in:

* **Container limit** (`memory.max`). The most memory the container may use. It counts everything charged to the
  container, page cache from files included. Reach it, and the kernel kills a process: an OOM (out of memory) kill.
* **RSS** (resident set size). The pages of your process that are in RAM right now, as the OS counts them.
* **NMT committed.** NMT (Native Memory Tracking) is the JVM's own bookkeeping, split by area: heap, GC, threads,
  metaspace, code and Other (direct buffers). *Committed* is what the JVM has asked the OS for.
* **NMT reserved.** Address space the JVM has set aside. It isn't memory yet, and it can be bigger than the container.
* **Heap: committed, used, live data.** *Used* is live data plus garbage. *Live data* is what survives a full GC, and
  it's the number you size the heap with. A class histogram shows what it is; a heap dump in MAT (Eclipse Memory
  Analyzer) shows who keeps it.
* **Allocation, or churn.** How fast new objects arrive. JFR (JDK Flight Recorder) measures it. It's a rate, not a
  size, so it costs GC work, not footprint.

RSS and NMT committed overlap, but neither contains the other. JVM memory that hasn't been touched yet is in NMT but
not in RSS. Native libraries that the JVM doesn't manage are in RSS but not in NMT. That's why the two numbers rarely
match, and why the gap between them tells you something.

## Step 1: Measure what the OS sees

Start with the number that matters to the machine: RSS, the memory the OS has really given the process.

```bash
ps -o rss= -p <pid>
```

![ps reports 535,472 KB of RSS, and GC.heap_info shows a 512 MB committed heap](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-os-and-heap.png)

After a 20-second warm-up, RSS was 535,472 KB (kilobytes), about 523 MB. The heap alone was 512 MB committed.

In a container there is a second number: the limit. On Linux the JVM detects it by itself. Container support is on by
default and lets the JVM "determine the amount of memory and number of processors that are available"
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L1032-L1045). Without `-Xmx`, the
maximum heap is 25% of that memory
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L2589-L2598).

The limit applies to the whole cgroup (control group, the Linux feature that limits a container's resources), not to
the heap. When usage reaches `memory.max` and can't be reduced, "the
OOM killer is invoked in the cgroup" [13](https://docs.kernel.org/admin-guide/cgroup-v2.html#memory-interface-files).
Kubernetes then shows the container as `OOMKilled` and restarts it
[12](https://kubernetes.io/docs/tasks/configure-pod-container/assign-memory-resource/#exceed-a-container-s-memory-limit).

I checked what that looks like. In a 512 MB Docker container, the JVM chose a 123 MB heap. Then the test program grew
memory outside the heap in two ways:

![In a 512 MB container: direct buffers end with a catchable OutOfMemoryError, native memory ends with OOMKilled=true and exit code 137](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-container-oomkill.png)

* Direct buffers hit a JVM limit first: `OutOfMemoryError: Cannot reserve 16777216 bytes of direct buffer memory`
  [16](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/nio/Bits.java#L174-L177). The
  program caught the error and carried on.
* Native memory has no JVM limit. The output stopped at 480 MB, with no error, no stack trace and no heap dump. Docker
  reported `OOMKilled=true`, exit code 137.

So a calm heap graph and clean logs don't prove the memory is fine. Step 1 tells you how big the problem is. Step 2
tells you where it is.

### How to measure RSS

`ps` works on Linux and macOS. It prints RSS in kibibytes (1 KiB = 1,024 bytes): "the non-swapped physical memory
that a task has used" [19](https://man7.org/linux/man-pages/man1/ps.1.html#STANDARD_FORMAT_SPECIFIERS).

On Linux, the kernel's own file has the same number, split into parts
[18](https://docs.kernel.org/filesystems/proc.html#process-specific-subdirectories):

```bash
grep -E "VmRSS|RssAnon|RssFile" /proc/<pid>/status
```

`VmRSS` is the total. `RssAnon` is memory that doesn't belong to a file (heap, stacks, buffers), and `RssFile` is
mapped files, such as the JVM's own libraries.

A container adds a third view: the memory charged to the container. Read it inside the container from the cgroup
file, in bytes, or from outside with Docker:

```bash
cat /sys/fs/cgroup/memory.current
```

```bash
docker stats --no-stream <container>
```

`docker stats` first subtracts the inactive file cache
[20](https://docs.docker.com/reference/cli/docker/container/stats/#description). In Kubernetes, `kubectl top pod`
shows the "working set", which "typically also includes some cached (file-backed) memory"
[21](https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/#memory).

To compare them, I ran the same service in a Linux container with a 2 GB limit. `ps` and `VmRSS` both said
427,328 KiB, about 417 MB. The container's `memory.current` was 408 MB, and `docker stats` showed 402 MiB. Close, but
not equal, because the kernel charges memory to the cgroup "which instantiated it", and shared pages, such as the
JVM's library files, can be charged to another cgroup
[13](https://docs.kernel.org/admin-guide/cgroup-v2.html#memory-ownership). In a service that reads and writes many
files, the container's number can be higher than RSS instead, because of the page cache.

So compare RSS with NMT in step 2, and compare the container's number with its limit.

## Step 2: Split it by JVM area

NMT reports memory "by JVM subsystems, such as Java heap, class, code, and thread"
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L1213-L1226).

### How to measure NMT

NMT takes three moves.

1. **Switch it on at startup.** Add `-XX:NativeMemoryTracking=summary` to the `java` command. `detail` adds the call
   sites, at a higher cost. `jcmd` can stop NMT, but it can't start it, so a running JVM without the flag can't be
   measured this way
   [1](https://docs.oracle.com/en/java/javase/25/vm/native-memory-tracking.html#GUID-39676837-DA61-4F8D-9C5B-9DB1F5147D80).
2. **Ask for a summary.** `scale=MB` prints megabytes instead of kilobytes
   [3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd):

   ```bash
   jcmd <pid> VM.native_memory summary scale=MB
   ```

3. **Watch it change.** Take a baseline, wait, then ask for the difference "against previous baseline"
   [3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd):

   ```bash
   jcmd <pid> VM.native_memory baseline
   ```

   ```bash
   jcmd <pid> VM.native_memory summary.diff scale=MB
   ```

   Each number is followed by its change since the baseline, for example `committed=446MB -3MB`.

In a container, run `jcmd` inside it: `docker exec <container> jcmd 1 VM.native_memory summary scale=MB`. When `java`
is the container's main command, its PID (process ID) is 1.

Here is the summary of the test service on macOS:

![NMT summary: Java Heap 524,288 KB committed, GC 70,752 KB, Other 65,536 KB, Thread 17,310 KB committed of 471,822 KB reserved](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-nmt-summary.png)

Each row has the two numbers from the overlap diagram: *reserved* address space and *committed* memory. The summary
"includes total reserved and committed memory"
[3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd).

![Breakdown of the test service: 688 MB committed, 523 MB RSS, 147 MB live data in a 512 MB heap](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/footprint-breakdown.svg)

What the audit showed:

* **Java Heap: 512 MB.** The largest row, but only 74% of the total.
* **GC: 69 MB.** The garbage collector's own data structures.
* **Other: 64 MB.** That's the direct buffer.
* **Thread: 461 MB reserved, 17 MB committed.** Each thread reserves a full stack, 1024 KB on Linux/x64 and 2048 KB on
  Aarch64 by default [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L911-L925),
  but only the pages it touches are committed.
* **Code, class data and metaspace: about 35 MB together.** Small here. In a framework-heavy service they're bigger. Metaspace has
  no default limit [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L2555-L2560), and
  the code cache can grow to 240 MB
  [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L1984-L1992).

Two cautions.

First, RSS isn't NMT's total. Here RSS (523 MB) was *below* the committed total (688 MB), because committed memory
counts as resident only once it's touched. The Linux container showed the same pattern: 446 MB committed, 417 MB
RSS. That's why you measure after a warm-up.

Second, NMT has a blind spot. It "tracks only the memory that the JVM or HotSpot VM uses, not the user's native memory"
(HotSpot is the name of the JVM, and VM means virtual machine)
[1](https://docs.oracle.com/en/java/javase/25/vm/native-memory-tracking.html#GUID-39676837-DA61-4F8D-9C5B-9DB1F5147D80).
If RSS climbs well above NMT's total, look at native libraries.

## Step 3: Look inside the biggest area

Now you know which area to open. In this service it's the heap.

### The heap: histogram first

A class histogram is the cheapest first look. Oracle's guide says you "can try to quickly narrow down a memory leak by
examining the heap histogram" [2](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html),
and the same works for footprint.

```bash
jcmd <pid> GC.class_histogram | head -9
```

![Class histogram: byte[], HashMap$Node, lab.OrderService$Order, String and Long, about one million instances each](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-class-histogram.png)

Five rows with about a million instances each: that's the cache. `byte[]` and `String` are the customer names,
`HashMap$Node` and `Long` are the map's entries and boxed keys, and `Order` is the record. Together they add up to
144,645,528 bytes, about 145 bytes per entry, to store a `long`, an `int` and a short name.

The histogram isn't free. `jcmd` lists its impact as "High --- depends on Java heap size and content"
[3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd), because it walks the heap.

### The heap: then a heap dump

A histogram tells you *what* is there. A heap dump tells you *who keeps it*. Heap dumps are "the most important data"
for memory leaks [2](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html).
`GC.heap_dump` runs a full GC first, unless you pass `-all`
[3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd).

```bash
jcmd <pid> GC.heap_dump /tmp/orders.hprof
```

For heap dump analysis, open the file in Eclipse Memory Analyzer (MAT). Two terms matter. *Shallow heap* is "the memory consumed by one object".
*Retained heap* is the "memory kept alive by" an object: what the GC could free if that object went away
[7](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/shallowretainedheap.html). The dominator
tree shows "the biggest chunks of retained memory"
[8](https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/dominatortree.html).

![MAT leak suspects report: the OrderService class retains 152,387,480 bytes, 97.97% of the heap](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-mat-leak-suspects.png)

MAT's report points at one owner: the `OrderService` class retains 152,387,480 bytes, 97.97% of the heap, through
the cache's `HashMap$Node[]` table. Retained size is the number to plan with, because it's what a fix would free.

![MAT top consumers by package: OrderService retains 97.97% of the heap](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-mat-dominator-packages.png)

<!-- MISSING SCREENSHOT (optional): Eclipse MAT dominator tree window, OrderService > HashMap > HashMap$Node[] expanded, Shallow and Retained Heap columns visible. Planned file: visuals/screen-mat-dominator-tree.png. How to take it: "Missing screenshots" in the run's output/index.md. -->

### Other areas

If step 2 pointed elsewhere, open that area instead:

* **Thread** grows with the number of threads. Count them with `jcmd <pid> Thread.print`.
* **Class and Metaspace** grow with loaded classes. `jcmd <pid> VM.metaspace` shows the details
  [3](https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd).
* **Other** holds direct buffers. `-XX:MaxDirectMemorySize` caps them; if it isn't set, the JVM chooses the limit
  [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L1190-L1195). In my container test,
  it chose the same value as the max heap.

## Step 4: Separate "keeps too much" from "churns too much"

Two different problems look the same on a memory graph:

* **Too much live data.** Objects that stay reachable. They set the minimum heap you need.
* **Too much allocation.** Short-lived objects. They cost GC work, not footprint.

### Live data: the GC log after a full GC

`-Xlog:gc` logs GC events [4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L3564).
Trigger a full collection with `jcmd <pid> GC.run` and read the last line:

![GC log: the full GC takes the heap from 150M to 147M; 500M stays committed](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-live-data.png)

`150M->147M(500M)`: 147 MB is live. The number in brackets is the heap still committed after the collection, 500 MB
here, out of the 512 MB maximum. Oracle's sizing rule is to keep the old generation large
enough for "all the live data", "plus some amount of slack space (10 to 20% or more)"
[6](https://docs.oracle.com/en/java/javase/25/gctuning/factors-affecting-garbage-collection-performance.html#GUID-4ADBEDE9-5D52-4FBF-ADB2-431C3EB089C5).
So this heap has a lot of room. Whether you can give it back depends on your pauses and throughput, because a throughput
goal "competes with the goals for a maximum pause-time and a minimum footprint"
[5](https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html#GUID-034BAF7C-2F2E-483D-8606-0BF2B8710BC9).

### Churn: JDK Flight Recorder

JDK Flight Recorder (JFR) is the event recorder built into the JDK (Java Development Kit). Its overhead is "very
low, less than 1%"
[2](https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html). One catch: the default
template "doesn't gather heap statistics or allocation profiling"
[9](https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html#GUID-D38849B6-61C7-4ED6-A395-EA4BC32A9FD6).
Use `settings=profile` for an audit:

```bash
jcmd <pid> JFR.start settings=profile duration=20s filename=audit.jfr
jfr view allocation-by-class audit.jfr
```

![JFR allocation by class: byte[] 85.94%, java.lang.Long 13.21%](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/screen-jfr-allocation.png)

<!-- MISSING SCREENSHOT: JDK Mission Control, allocations of the same recording, byte[] row selected with OrderService.main in the stack trace. Planned file: visuals/screen-jmc-allocations.png. How to take it: "Missing screenshots" in the run's output/index.md. -->

The report strings show up as `byte[]` (86%), and the boxed `Long` keys from `cache.get(...)` as 13%. That's churn.
It's worth fixing for GC time, but it won't shrink the footprint.

## Step 5: Rank the fixes, then measure again

Now the numbers tell you which JVM memory optimization is worth doing. Oracle's tuning guide starts in the same place: "First decide on the
maximum heap size that you can afford to give the virtual machine"
[6](https://docs.oracle.com/en/java/javase/25/gctuning/factors-affecting-garbage-collection-performance.html#GUID-4ADBEDE9-5D52-4FBF-ADB2-431C3EB089C5).

The plan for the test service:

| Fix | Kind | What the audit says | Risk |
|---|---|---|---|
| Compact object headers | JVM flag | Five classes, five million objects | Low; test performance |
| One `String` per customer | Code | 1M strings, 1000 distinct names | Low |
| Primitive-keyed map | Code | `HashMap$Node` + `Long`: 2M objects | Medium; new library |
| Smaller heap | JVM flag | 147 MB live in 512 MB | Check GC pauses first |
| Fewer threads or smaller `-Xss` | Config | 461 MB reserved, 17 MB committed | Small win here |

On JDK 25, `-XX:+UseCompactObjectHeaders` "reduces memory footprint in the Java heap by 4 bytes per object (on
average)". It's still off by default
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L1518-L1525).

The average hides a detail. In a small test, a `Long` went from 24 to 16 bytes, but an `Integer` stayed at 16, because
objects are padded to multiples of 8 bytes. So measure your own shapes.

Then measure after each change:

![Live data after a full GC: 147 MB before, 117 MB with compact headers, 71 MB with shared customer strings too](/assets/blog/20261216-111804-java-memory-footprint-analysis-plan/plan-results.svg)

* **Compact object headers:** 147 MB → 117 MB (−20%), no code change.
* **Plus one `String` per customer:** 117 MB → 71 MB. The 999,000 duplicate strings and their byte arrays are gone.

There is also a flag for this: with G1 (Garbage-First, the default garbage collector), `-XX:+UseStringDeduplication` makes identical strings "share the same character array"
[4](https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md#L2762-L2771). It shares the array,
not the `String` object, so the code fix saves more.

## Map of the topic, and where to go next

* **What footprint means:** the memory the OS gives the process, not `-Xmx`. Heap, GC, metaspace, code, threads and
  buffers all count.
* **Measuring the whole process:** RSS and the container limit first, then NMT (`VM.native_memory summary`, baseline
  and diff).
* **What is on the heap:** class histogram for a quick look, heap dump and MAT for owners and retained size.
* **Allocation and GC:** the GC log after a full GC gives the live data; JFR with `settings=profile` gives allocation.
* **Cost of objects:** headers, boxing, duplicate strings. Compact object headers on JDK 25.
* **From numbers to a plan:** rank by retained size, risk and effort; change one thing; measure again.

Next steps:

1. Run steps 1 and 2 on one of your services: one `ps`, one NMT summary. Write down the three biggest rows.
2. If the heap is the biggest row, take a class histogram and compare the top rows with what your code should hold.
3. If you run in containers, compare the limit with NMT's total, not with `-Xmx`.

## Key takeaways

* The heap was 74% of what NMT counted. In a container, the limit covers everything.
* Out-of-heap growth can end in `OOMKilled` with no `OutOfMemoryError` at all.
* Plan with live data and retained size, not with heap size or shallow size.
* Allocation churn and live data are different problems with different fixes.
* A flag cut the live data by 20%; a one-line code fix cut it to half. Measure each change.

---

Which step gives you the most trouble in your services? Tell me, and I'll go deeper on it.

**References**

- [1] Native Memory Tracking, Java SE 25 HotSpot VM Guide, Oracle: https://docs.oracle.com/en/java/javase/25/vm/native-memory-tracking.html
- [2] Troubleshoot Memory Leaks, Java SE 25 Troubleshooting Guide, Oracle: https://docs.oracle.com/en/java/javase/25/troubleshoot/troubleshooting-memory-leaks.html
- [3] The jcmd Command, JDK 25, Oracle: https://docs.oracle.com/en/java/javase/25/docs/specs/man/jcmd.html#commands-for-jcmd
- [4] The java Command, JDK 25 (source java.md, jdk-25-ga), OpenJDK: https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/man/java.md
- [5] Ergonomics, Java SE 25 GC Tuning Guide, Oracle: https://docs.oracle.com/en/java/javase/25/gctuning/ergonomics.html
- [6] Factors Affecting Garbage Collection Performance, Java SE 25 GC Tuning Guide, Oracle: https://docs.oracle.com/en/java/javase/25/gctuning/factors-affecting-garbage-collection-performance.html
- [7] Shallow vs. Retained Heap, Eclipse Memory Analyzer: https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/shallowretainedheap.html
- [8] Dominator Tree, Eclipse Memory Analyzer: https://help.eclipse.org/latest/topic/org.eclipse.mat.ui.help/concepts/dominatortree.html
- [9] Diagnostic Tools, Java SE 25 Troubleshooting Guide, Oracle: https://docs.oracle.com/en/java/javase/25/troubleshoot/diagnostic-tools.html
- [12] Assign Memory Resources to Containers and Pods, Kubernetes: https://kubernetes.io/docs/tasks/configure-pod-container/assign-memory-resource/
- [13] Control Group v2, Linux kernel documentation: https://docs.kernel.org/admin-guide/cgroup-v2.html
- [16] Bits.java, JDK 25, OpenJDK: https://github.com/openjdk/jdk/blob/jdk-25-ga/src/java.base/share/classes/java/nio/Bits.java#L174-L177
- [18] The /proc Filesystem, Linux kernel documentation: https://docs.kernel.org/filesystems/proc.html
- [19] ps(1), Linux man-pages: https://man7.org/linux/man-pages/man1/ps.1.html
- [20] docker container stats, Docker docs: https://docs.docker.com/reference/cli/docker/container/stats/
- [21] Resource metrics pipeline, Kubernetes: https://kubernetes.io/docs/tasks/debug/debug-cluster/resource-metrics-pipeline/
