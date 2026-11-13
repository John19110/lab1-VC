/* Curriculum registry — shared by index + every note page */
window.COURSE = {
  title: "C/C++ Fundamentals — Eng Mina Notes",
  storageKey: "cpp-fundamentals-progress-v1",
  themeKey: "cpp-fundamentals-theme",
  modules: [
    {
      id: "phase-0",
      name: "Phase 0 — Foundations",
      source: "instructor",
      topics: [
        { id: "IN-0.1a", file: "0.1-ComputingSystem-Histroy Programming.html", title: "Computing System (CPU, RAM, ROM, Disk, I/O)", tags: ["instructor"] },
        { id: "IN-0.1b", file: "0.1-ComputingSystem-Histroy Programming.html#2-chapter-2--types-of-computing-systems-general-purpose-vs-embedded-system", title: "General Purpose vs Embedded", tags: ["instructor"] },
        { id: "IN-0.1c", file: "0.1-ComputingSystem-Histroy Programming.html#chapter-3--the-boot-cycle-computer-pc-have-rom", title: "Boot Cycle", tags: ["instructor"] },
        { id: "IN-0.2", file: "0.2-Notes2026-SDCL.html", title: "Software Development Life Cycle (SDLC)", tags: ["instructor"] }
      ]
    },
    {
      id: "phase-1",
      name: "Phase 1 — Languages, Data & Toolchain",
      source: "instructor",
      topics: [
        { id: "IN-1.1", file: "1.1-Notes2026-Why Multiple Languages Exist.html", title: "Why Multiple Languages Exist", tags: ["instructor"] },
        { id: "IN-1.2", file: "1.2-Notes2026-Data and Memory.html", title: "Data & Memory Representation", tags: ["instructor"] },
        { id: "IN-1.3", file: "1.3-What is C++ - Toolchaing-MakeFile-Cmake .html", title: "C++ Toolchain, Make & CMake", tags: ["instructor"] }
      ]
    },
    {
      id: "phase-2",
      name: "Phase 2 — C++ Core Language",
      source: "instructor",
      topics: [
        { id: "IN-2.1", file: "2.1-Notes2026-DataTypes and Variables.html", title: "Data Types & Variables", tags: ["instructor"] },
        { id: "IN-2.2", file: "2.2-Notes2026-Operators.html", title: "Operators", tags: ["instructor"] },
        { id: "IN-2.3", file: "2.3-Notes2026-ControlFlow.html", title: "Control Flow", tags: ["instructor"] }
      ]
    },
    {
      id: "phase-3",
      name: "Phase 3 — Functions, Arrays & Strings",
      source: "additional",
      topics: [
        { id: "ADD-3.1", file: "3.1-Functions.html", title: "Functions & Parameter Passing", tags: ["additional"] },
        { id: "ADD-3.2", file: "3.2-Arrays.html", title: "C-Style Arrays", tags: ["additional"] },
        { id: "ADD-3.3", file: "3.3-C-Style-Strings.html", title: "C-Style Strings", tags: ["additional"] }
      ]
    },
    {
      id: "phase-4",
      name: "Phase 4 — Pointers",
      source: "additional",
      topics: [
        { id: "ADD-4.1", file: "3.4-Pointers.html", title: "Pointers (Complete Guide)", tags: ["additional"] }
      ]
    },
    {
      id: "phase-5",
      name: "Phase 5 — Memory Management",
      source: "additional",
      topics: [
        { id: "ADD-5.1", file: "3.5-Memory-Management.html", title: "Memory Layout & Dynamic Allocation", tags: ["additional"] },
        { id: "ADD-5.2", file: "3.6-Dynamic-2D-Arrays.html", title: "Dynamic 2D Arrays (4 Techniques)", tags: ["additional"] }
      ]
    },
    {
      id: "phase-6",
      name: "Phase 6 — Structures",
      source: "additional",
      topics: [
        { id: "ADD-6.1", file: "3.7-Structures.html", title: "Structures in C/C++", tags: ["additional"] }
      ]
    },
    {
      id: "phase-7",
      name: "Phase 7 — OOP Encapsulation",
      source: "instructor",
      topics: [
        { id: "IN-8", file: "1-Introduction to C++ OOP-Encapsulation.html", title: "OOP Encapsulation, Refs & Defaults", tags: ["instructor", "both"] }
      ]
    }
  ]
};

window.COURSE.flatTopics = function () {
  return this.modules.flatMap((m) => m.topics.map((t) => ({ ...t, moduleId: m.id, moduleName: m.name })));
};

window.COURSE.pageFile = function () {
  const path = decodeURIComponent(location.pathname.split("/").pop() || location.href.split("/").pop() || "");
  return path.split("#")[0];
};

window.COURSE.currentTopic = function () {
  const file = this.pageFile();
  return this.flatTopics().find((t) => t.file.split("#")[0] === file) || null;
};

window.COURSE.neighbors = function () {
  const list = this.flatTopics();
  const file = this.pageFile();
  // Prefer unique file order for prev/next (skip hash-only duplicates of same file)
  const unique = [];
  const seen = new Set();
  for (const t of list) {
    const f = t.file.split("#")[0];
    if (!seen.has(f)) {
      seen.add(f);
      unique.push(t);
    }
  }
  const idx = unique.findIndex((t) => t.file.split("#")[0] === file);
  return {
    prev: idx > 0 ? unique[idx - 1] : null,
    next: idx >= 0 && idx < unique.length - 1 ? unique[idx + 1] : null,
    index: idx,
    unique
  };
};
