/**
 * C++ Inheritance & Pointers Quiz — question bank (50 items).
 * Keep this file data-only; UI lives in quiz.js.
 *
 * Schema:
 *  id, level, levelName, type ("single"|"multiple"|"truefalse"),
 *  title, prompt, code?, options[{id,text,codey?}],
 *  correct[string], hint?, concept, explanation, whyWrong{optionId:string}
 */
const QUIZ_QUESTIONS = [
  // ─── Level 1: Fundamentals (1–10) ───────────────────────────────────────
  {
    id: 1,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Public inheritance models which relationship?",
    prompt: "When class Circle publicly inherits from Shape, the intended design relationship is:",
    options: [
      { id: "a", text: "Circle HAS-A Shape" },
      { id: "b", text: "Circle IS-A Shape" },
      { id: "c", text: "Shape IS-A Circle" },
      { id: "d", text: "Circle USES-A Shape as a friend" }
    ],
    correct: ["b"],
    hint: "Think about substitutability: can a Circle be used where a Shape is expected?",
    concept: "IS-A relationship via public inheritance",
    explanation:
      "Public inheritance expresses IS-A: a Circle is a Shape and may be used wherever a Shape is required (Liskov substitutability in design terms).",
    whyWrong: {
      a: "HAS-A is composition/aggregation (a member object), not inheritance.",
      c: "The base is the more general type; Shape is not a Circle.",
      d: "Friendship is unrelated to inheritance relationships."
    }
  },
  {
    id: 2,
    level: 1,
    levelName: "Fundamentals",
    type: "truefalse",
    title: "Base vs derived naming",
    prompt: "In C++, the class being inherited from is the base class, and the class that inherits is the derived class.",
    options: [
      { id: "a", text: "True" },
      { id: "b", text: "False" }
    ],
    correct: ["a"],
    hint: "Also called superclass/subclass in other languages.",
    concept: "Base and derived class terminology",
    explanation: "Shape would be the base; Circle, Square, etc. are derived classes.",
    whyWrong: {
      b: "This statement is correct terminology in C++."
    }
  },
  {
    id: 3,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "What does the address-of operator produce?",
    prompt: "Given Shape s;, what is the type of &s?",
    options: [
      { id: "a", text: "Shape" },
      { id: "b", text: "Shape*" },
      { id: "c", text: "Shape&" },
      { id: "d", text: "Shape**" }
    ],
    correct: ["b"],
    hint: "& applied to an object yields a pointer to that object's type.",
    concept: "Address-of operator (&)",
    explanation: "&s yields a pointer to s, type Shape*.",
    whyWrong: {
      a: "Shape is the object type, not the result of &s.",
      c: "Shape& is a reference type; &s is a pointer value.",
      d: "Shape** would be a pointer to a Shape*."
    }
  },
  {
    id: 4,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Dereference recovers the object",
    prompt: "If Shape* p = &s;, what does *p refer to?",
    options: [
      { id: "a", text: "The address stored in p" },
      { id: "b", text: "The Shape object that p points to" },
      { id: "c", text: "A copy of p itself" },
      { id: "d", text: "Undefined behavior always" }
    ],
    correct: ["b"],
    hint: "* means “follow the pointer”.",
    concept: "Dereference operator (*)",
    explanation: "*p designates the Shape object pointed to by p (an lvalue of type Shape).",
    whyWrong: {
      a: "That is the value of p, not *p.",
      c: "*p is not a copy of the pointer; it names the pointee.",
      d: "Dereferencing a valid non-null pointer to a live object is well-defined."
    }
  },
  {
    id: 5,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Object versus pointer",
    prompt: "Which statement correctly contrasts an object and a pointer?",
    options: [
      { id: "a", text: "A pointer stores an object’s value; an object stores an address" },
      { id: "b", text: "An object is a region of storage with a type; a pointer is an object that holds an address" },
      { id: "c", text: "Pointers and objects are identical at runtime" },
      { id: "d", text: "Only pointers can call member functions" }
    ],
    correct: ["b"],
    hint: "Pointers are themselves objects (with pointer type) that refer to other objects.",
    concept: "Objects vs pointers",
    explanation:
      "An object occupies storage of a given type. A pointer is an object whose value is an address (or null), used to refer to another object.",
    whyWrong: {
      a: "That reverses the roles of object and pointer.",
      c: "They have different types, sizes, and semantics.",
      d: "You can call members on objects (s.f()) or through pointers (p->f())."
    }
  },
  {
    id: 6,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Access under public inheritance",
    code: `class Shape {
public:
    int x;
protected:
    int y;
private:
    int z;
};
class Circle : public Shape {};`,
    prompt: "From inside a Circle member function, which Shape members are accessible?",
    options: [
      { id: "a", text: "Only x" },
      { id: "b", text: "x and y" },
      { id: "c", text: "x, y, and z" },
      { id: "d", text: "Only z" }
    ],
    correct: ["b"],
    hint: "Public inheritance preserves public/protected accessibility to the derived class; private stays private to the base.",
    concept: "Member access with public inheritance",
    explanation:
      "Derived classes can access public and protected base members. Private base members remain inaccessible outside Shape (except friends).",
    whyWrong: {
      a: "Protected members are also accessible in derived classes.",
      c: "Private z is not accessible in Circle.",
      d: "z is private to Shape; Circle cannot access it."
    }
  },
  {
    id: 7,
    level: 1,
    levelName: "Fundamentals",
    type: "code",
    title: "Predict the call syntax",
    code: `class Shape {
public:
    void tag() const { std::cout << "Shape"; }
};
class Square : public Shape {};
int main() {
    Square s;
    Shape* p = &s;
    // call tag via p
}`,
    prompt: "Which call correctly invokes tag through the base pointer p?",
    options: [
      { id: "a", text: "p.tag();", codey: true },
      { id: "b", text: "p->tag();", codey: true },
      { id: "c", text: "*p->tag();", codey: true },
      { id: "d", text: "Square::tag(p);", codey: true }
    ],
    correct: ["b"],
    hint: "Pointers use -> ; objects/references use .",
    concept: "Member access through pointers",
    explanation: "For a pointer, use p->tag() (equivalent to (*p).tag()).",
    whyWrong: {
      a: "Dot applies to objects/references, not raw pointers.",
      c: "Precedence makes this (*p->tag) ill-formed / wrong intent.",
      d: "tag is a non-static member; that is not valid call syntax."
    }
  },
  {
    id: 8,
    level: 1,
    levelName: "Fundamentals",
    type: "multiple",
    title: "Valid base-pointer ideas",
    prompt: "Select ALL correct statements about a base-class pointer.",
    options: [
      { id: "a", text: "It can point to a base object" },
      { id: "b", text: "It can point to a publicly derived object (upcast)" },
      { id: "c", text: "Its static type is always the dynamic type of the pointee" },
      { id: "d", text: "It can be null" }
    ],
    correct: ["a", "b", "d"],
    hint: "Static type is the declared pointer type; dynamic type is the actual object type.",
    concept: "Base pointers basics",
    explanation:
      "A Shape* may point to Shape or to a publicly derived object, and may be nullptr. Static type (Shape*) need not equal the dynamic type (e.g., Circle).",
    whyWrong: {
      c: "Static type is fixed by the declaration; dynamic type depends on the actual object."
    }
  },
  {
    id: 9,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Find the error",
    code: `class Shape { public: int x = 0; };
class Circle : public Shape { public: int r = 1; };
int main() {
    Circle c;
    Shape* p = &c;
    std::cout << p->r;
}`,
    prompt: "Why does this fail to compile?",
    options: [
      { id: "a", text: "You cannot point a Shape* at a Circle" },
      { id: "b", text: "Shape* only exposes Shape’s interface; r is not a member of Shape" },
      { id: "c", text: "r is private by default inside Circle" },
      { id: "d", text: "Printing through a pointer is undefined behavior" }
    ],
    correct: ["b"],
    hint: "Name lookup uses the static type of the expression (Shape*).",
    concept: "Static interface of base pointers",
    explanation:
      "Upcasting to Shape* is fine, but member access is checked against Shape. Circle::r is not visible through Shape*.",
    whyWrong: {
      a: "Public inheritance allows Shape* to point to Circle.",
      c: "r is declared public in Circle; accessibility is not the issue—lookup is.",
      d: "Well-formed access through a valid pointer is defined; this simply does not compile."
    }
  },
  {
    id: 10,
    level: 1,
    levelName: "Fundamentals",
    type: "single",
    title: "Lab-shaped model",
    prompt: "In the Shape drawing lab, Circle, Line, Square, and Triangle share a common Shape base with a pure virtual draw. This design primarily enables:",
    options: [
      { id: "a", text: "Storing unrelated types with no shared interface" },
      { id: "b", text: "Treating heterogeneous shapes uniformly via Shape* / Shape&" },
      { id: "c", text: "Avoiding virtual functions forever" },
      { id: "d", text: "Making every shape a value member of Shape" }
    ],
    correct: ["b"],
    hint: "Recall Shape* shapes[] = {&circle, &line, ...};",
    concept: "Common base interface for heterogeneous collections",
    explanation:
      "A shared abstract Shape interface lets client code iterate Shape* and call draw polymorphically without knowing the concrete type.",
    whyWrong: {
      a: "A common base is exactly a shared interface.",
      c: "Runtime polymorphism here relies on virtual draw.",
      d: "Inheritance is IS-A, not embedding every shape inside Shape."
    }
  },

  // ─── Level 2: Base Pointers and Derived Objects (11–20) ─────────────────
  {
    id: 11,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "Upcasting assignment",
    code: `Circle c(0, 0, 5);
Shape* p = &c;`,
    prompt: "This conversion from Circle* (via &c) to Shape* is called:",
    options: [
      { id: "a", text: "Downcasting" },
      { id: "b", text: "Upcasting" },
      { id: "c", text: "Object slicing" },
      { id: "d", text: "Type erasure via void*" }
    ],
    correct: ["b"],
    hint: "Moving “up” the inheritance hierarchy toward the base.",
    concept: "Upcasting",
    explanation: "Converting a derived pointer/reference to a base pointer/reference is upcasting and is implicit for public inheritance.",
    whyWrong: {
      a: "Downcasting goes from base toward derived.",
      c: "Slicing happens when copying a derived object into a base value object.",
      d: "No void* is involved here."
    }
  },
  {
    id: 12,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "Static vs dynamic type",
    code: `Square sq;
Shape* p = &sq;`,
    prompt: "For p, which pair is correct?",
    options: [
      { id: "a", text: "Static type Square*, dynamic type Shape" },
      { id: "b", text: "Static type Shape*, dynamic type Square" },
      { id: "c", text: "Static and dynamic types are both Shape*" },
      { id: "d", text: "Static type Shape, dynamic type Square*" }
    ],
    correct: ["b"],
    hint: "Static type comes from the declaration; dynamic type from the actual object.",
    concept: "Static type vs dynamic type",
    explanation:
      "p is declared Shape* (static type). It points to a Square object, so the dynamic type of the pointee is Square.",
    whyWrong: {
      a: "Reverses static and dynamic roles.",
      c: "Dynamic type refers to the object’s type (Square), not the pointer typedef.",
      d: "Confuses object types with pointer types."
    }
  },
  {
    id: 13,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "truefalse",
    title: "Base pointer address identity",
    prompt: "True or False: After Shape* p = &derived;, the address stored in p must always be bitwise identical to the address of the complete derived object.",
    options: [
      { id: "a", text: "True — the standard requires identical addresses" },
      { id: "b", text: "False — p points to the Shape base subobject, which may be at a different offset" }
    ],
    correct: ["b"],
    hint: "Think about multiple inheritance or layout with several base subobjects.",
    concept: "Base subobject vs complete object",
    explanation:
      "A base pointer refers to the base subobject inside the complete object. With multiple inheritance (or certain layouts), that subobject’s address can differ from the complete object’s address. Compilers adjust pointers on up/down casts as needed.",
    whyWrong: {
      a: "The standard does not require the base subobject to share the same address as the most-derived object in all cases."
    }
  },
  {
    id: 14,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "What can the base pointer access?",
    code: `class Shape {
public:
    virtual void draw() const;
    int x;
};
class Triangle : public Shape {
public:
    int height;
    void draw() const override;
};`,
    prompt: "Given Shape* p = new Triangle;, which expression is valid without casting?",
    options: [
      { id: "a", text: "p->height", codey: true },
      { id: "b", text: "p->x and p->draw()", codey: true },
      { id: "c", text: "Only p->height", codey: true },
      { id: "d", text: "p.Triangle::draw()", codey: true }
    ],
    correct: ["b"],
    hint: "Compile-time access uses Shape’s members; virtual calls may dispatch to Triangle::draw.",
    concept: "Interface visible through base pointer",
    explanation:
      "Through Shape*, you may use Shape members (x, draw). height is Triangle-specific and needs a cast or Triangle*.",
    whyWrong: {
      a: "height is not part of Shape’s interface.",
      c: "height is inaccessible; x/draw are.",
      d: "p is a pointer; also that syntax is wrong."
    }
  },
  {
    id: 15,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "Array of base pointers",
    prompt: "What does Shape* arr[5]; declare?",
    options: [
      { id: "a", text: "An array of five Shape objects" },
      { id: "b", text: "An array of five pointers to Shape (each can point to Shape or derived)" },
      { id: "c", text: "A pointer to an array of five Shapes" },
      { id: "d", text: "Five Shape references" }
    ],
    correct: ["b"],
    hint: "[] binds tighter in this declarator form: array of pointers.",
    concept: "Base* arr[N] declaration",
    explanation: "Shape* arr[5] is an array of five Shape* elements—ideal for heterogeneous polymorphic collections.",
    whyWrong: {
      a: "That would be Shape arr[5];",
      c: "That would be Shape (*arr)[5];",
      d: "Arrays of references are not allowed."
    }
  },
  {
    id: 16,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "code",
    title: "Heterogeneous pointer array",
    code: `Circle c; Line L; Square s;
Shape* shapes[3] = {&c, &L, &s};
for (Shape* p : shapes) {
    p->draw(std::cout);
}`,
    prompt: "Assuming draw is a pure virtual on Shape overridden in each derived class, this loop:",
    options: [
      { id: "a", text: "Always calls Shape::draw only" },
      { id: "b", text: "Fails to compile because array elements have different dynamic types" },
      { id: "c", text: "Calls each concrete draw via virtual dispatch" },
      { id: "d", text: "Slices each object into a Shape value" }
    ],
    correct: ["c"],
    hint: "Pointers avoid slicing; virtual enables runtime choice.",
    concept: "Polymorphic arrays of base pointers",
    explanation:
      "Storing addresses in Shape* preserves complete objects. Virtual draw selects Circle/Line/Square overrides at runtime.",
    whyWrong: {
      a: "Virtual dispatch uses the dynamic type.",
      b: "Static element type is uniformly Shape*; dynamic types may differ.",
      d: "Slicing occurs with value copies into Shape, not with pointers."
    }
  },
  {
    id: 17,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "Identify the correct declaration",
    prompt: "You need a fixed-size table that can hold pointers to many different Shape-derived objects. Which declaration is appropriate?",
    options: [
      { id: "a", text: "Shape arr[10];", codey: true },
      { id: "b", text: "Shape* arr[10];", codey: true },
      { id: "c", text: "Shape& arr[10];", codey: true },
      { id: "d", text: "Circle* arr[10]; // and store Squares in it", codey: true }
    ],
    correct: ["b"],
    hint: "Prefer pointers/references to base for mixed derived types.",
    concept: "Choosing Base* arrays",
    explanation: "Shape* arr[10] can store &circle, &square, etc. Value arrays slice; reference arrays are illegal; Circle* won’t accept Square* without a wrong cast.",
    whyWrong: {
      a: "Holds Shape values → slicing / can’t hold abstract Shape if pure virtual.",
      c: "Arrays of references are not permitted.",
      d: "Circle* is too narrow for other derived types."
    }
  },
  {
    id: 18,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "code",
    title: "Non-virtual call through base",
    code: `#include <iostream>
struct Base {
    void who() const { std::cout << "Base"; }
};
struct Derived : Base {
    void who() const { std::cout << "Derived"; }
};
int main() {
    Derived d;
    Base* p = &d;
    p->who();
}`,
    prompt: "What is printed?",
    options: [
      { id: "a", text: "Derived" },
      { id: "b", text: "Base" },
      { id: "c", text: "BaseDerived" },
      { id: "d", text: "The program is ill-formed" }
    ],
    correct: ["b"],
    hint: "who is not virtual — binding uses the static type.",
    concept: "Static binding without virtual",
    explanation: "Non-virtual member calls are resolved by the static type (Base*), so Base::who runs.",
    whyWrong: {
      a: "Would require virtual who and override.",
      c: "Only one call occurs.",
      d: "This is valid C++."
    }
  },
  {
    id: 19,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "multiple",
    title: "Legal upcasts",
    prompt: "Assuming public inheritance, select ALL that are valid without an explicit cast:",
    options: [
      { id: "a", text: "Shape* p = new Circle;" },
      { id: "b", text: "Circle* p = new Shape;" },
      { id: "c", text: "Shape& r = someCircle;" },
      { id: "d", text: "void f(Shape); f(someCircle); // pass by value" }
    ],
    correct: ["a", "c", "d"],
    hint: "Pass-by-value upcasts but slices; still converts. Derived* ← Base* is not an implicit upcast.",
    concept: "Implicit derived-to-base conversions",
    explanation:
      "Derived→Base pointer/reference conversions are implicit. Passing Circle to Shape by value also converts (and slices). Shape*→Circle* is a downcast and is not implicit.",
    whyWrong: {
      b: "That is a downcast / wrong direction; requires an explicit cast and is often unsafe."
    }
  },
  {
    id: 20,
    level: 2,
    levelName: "Base Pointers & Derived Objects",
    type: "single",
    title: "Find the declaration bug",
    code: `Shape* p1[3];
Shape (*p2)[3];
Shape** p3;`,
    prompt: "Which best describes these three declarators?",
    options: [
      { id: "a", text: "All three mean array of three Shape*" },
      { id: "b", text: "p1: array of 3 Shape*; p2: pointer to array of 3 Shape; p3: pointer to Shape*" },
      { id: "c", text: "p1 and p2 are identical; p3 is a Shape object" },
      { id: "d", text: "Only p3 can store addresses of derived objects" }
    ],
    correct: ["b"],
    hint: "Parentheses change binding between * and [].",
    concept: "Pointer/array declarator reading",
    explanation:
      "Shape* p1[3] → array of pointers. Shape (*p2)[3] → pointer to array. Shape** p3 → pointer to pointer. Derived addresses can be stored in Shape* elements / pointees of p1/p3 after proper assignment.",
    whyWrong: {
      a: "p2 and p3 differ.",
      c: "p1 and p2 are not identical.",
      d: "p1’s elements are Shape* and can also point to derived objects."
    }
  },

  // ─── Level 3: Polymorphism (21–30) ───────────────────────────────────────
  {
    id: 21,
    level: 3,
    levelName: "Polymorphism",
    type: "single",
    title: "Compile-time vs runtime polymorphism",
    prompt: "Which mechanism is primarily runtime polymorphism in C++?",
    options: [
      { id: "a", text: "Function overloading" },
      { id: "b", text: "Templates" },
      { id: "c", text: "Virtual function calls" },
      { id: "d", text: "Macros" }
    ],
    correct: ["c"],
    hint: "Which one can depend on the dynamic type unknown until execution?",
    concept: "Runtime vs compile-time polymorphism",
    explanation:
      "Virtual dispatch selects an override based on the dynamic type at runtime. Overloading and templates are resolved at compile time.",
    whyWrong: {
      a: "Overload resolution is compile-time.",
      b: "Template instantiation is compile-time.",
      d: "Macros are preprocessor text substitution."
    }
  },
  {
    id: 22,
    level: 3,
    levelName: "Polymorphism",
    type: "code",
    title: "Virtual call through base pointer",
    code: `#include <iostream>
struct Shape {
    virtual void draw() const { std::cout << "Shape"; }
};
struct Circle : Shape {
    void draw() const override { std::cout << "Circle"; }
};
int main() {
    Circle c;
    Shape* p = &c;
    p->draw();
}`,
    prompt: "Output?",
    options: [
      { id: "a", text: "Shape" },
      { id: "b", text: "Circle" },
      { id: "c", text: "ShapeCircle" },
      { id: "d", text: "Compilation error" }
    ],
    correct: ["b"],
    hint: "draw is virtual and overridden.",
    concept: "Virtual dispatch through base pointer",
    explanation: "The call uses the dynamic type Circle, so Circle::draw runs.",
    whyWrong: {
      a: "That would happen if draw were non-virtual.",
      c: "Only one function runs.",
      d: "The code is valid C++17."
    }
  },
  {
    id: 23,
    level: 3,
    levelName: "Polymorphism",
    type: "code",
    title: "Virtual call through base reference",
    code: `#include <iostream>
struct Shape {
    virtual void draw() const { std::cout << "S"; }
};
struct Line : Shape {
    void draw() const override { std::cout << "L"; }
};
void render(const Shape& s) { s.draw(); }
int main() {
    Line line;
    render(line);
}`,
    prompt: "Output?",
    options: [
      { id: "a", text: "S" },
      { id: "b", text: "L" },
      { id: "c", text: "SL" },
      { id: "d", text: "Undefined behavior" }
    ],
    correct: ["b"],
    hint: "References support virtual dispatch the same way pointers do.",
    concept: "Polymorphism via references",
    explanation: "s binds to a Line; virtual draw dispatches to Line::draw.",
    whyWrong: {
      a: "Static type Shape& does not freeze a non-final virtual call to Shape::draw.",
      c: "Single call.",
      d: "Defined behavior."
    }
  },
  {
    id: 24,
    level: 3,
    levelName: "Polymorphism",
    type: "single",
    title: "Role of override",
    prompt: "What is the main benefit of marking a function override?",
    options: [
      { id: "a", text: "It makes the function virtual if the base was not" },
      { id: "b", text: "It asks the compiler to verify you are overriding a virtual base function" },
      { id: "c", text: "It disables virtual dispatch" },
      { id: "d", text: "It is required by the standard for any overridden function" }
    ],
    correct: ["b"],
    hint: "It’s a compile-time safety annotation (C++11+).",
    concept: "override keyword",
    explanation:
      "override makes signature mismatches a hard error (typos, missing virtual in base, const mismatch, etc.). It does not itself create virtuality.",
    whyWrong: {
      a: "The base function must already be virtual (or overriding fails).",
      c: "Dispatch remains virtual.",
      d: "Recommended, not mandatory."
    }
  },
  {
    id: 25,
    level: 3,
    levelName: "Polymorphism",
    type: "single",
    title: "How selection works",
    prompt: "When p->draw() is virtual, how does a typical implementation choose the function?",
    options: [
      { id: "a", text: "Only by the static type of p at compile time" },
      { id: "b", text: "By consulting the dynamic type (commonly via a vtable pointed to by a vptr — an implementation technique)" },
      { id: "c", text: "By sorting all translation units at link time and picking randomly" },
      { id: "d", text: "The C++ standard requires every compiler to store a vptr as a language rule" }
    ],
    correct: ["b"],
    hint: "vptr/vtable are widespread QoI techniques, not ISO mandates.",
    concept: "Virtual dispatch mechanism (implementation)",
    explanation:
      "The call is resolved from the object’s dynamic type. Many ABIs use a per-object vptr into a vtable; the standard specifies behavior, not that exact data structure.",
    whyWrong: {
      a: "That describes non-virtual calls.",
      c: "Nonsense.",
      d: "vptr/vtable are common implementations, not required wording of the abstract machine."
    }
  },
  {
    id: 26,
    level: 3,
    levelName: "Polymorphism",
    type: "code",
    title: "Missing virtual destructor",
    code: `struct Shape {
    ~Shape() { std::cout << "~S"; }
};
struct Circle : Shape {
    ~Circle() { std::cout << "~C"; }
};
int main() {
    Shape* p = new Circle;
    delete p;
}`,
    prompt: "What is true about this program?",
    options: [
      { id: "a", text: "It must print ~C~S" },
      { id: "b", text: "It must print ~S only, and that is fully defined" },
      { id: "c", text: "Deleting a derived object via a non-virtual base destructor is undefined behavior" },
      { id: "d", text: "It fails to compile" }
    ],
    correct: ["c"],
    hint: "Polymorphic deletion requires a virtual base destructor.",
    concept: "Virtual destructors & safe deletion",
    explanation:
      "If a base pointer deletes a derived object and the base destructor is not virtual, the behavior is undefined. Make ~Shape() virtual.",
    whyWrong: {
      a: "You cannot rely on that when the base destructor is non-virtual.",
      b: "Not fully defined — UB applies.",
      d: "It compiles; the bug is semantic/UB."
    }
  },
  {
    id: 27,
    level: 3,
    levelName: "Polymorphism",
    type: "code",
    title: "Virtual destructor order",
    code: `#include <iostream>
struct Shape {
    virtual ~Shape() { std::cout << "~S"; }
};
struct Square : Shape {
    ~Square() override { std::cout << "~Q"; }
};
int main() {
    Shape* p = new Square;
    delete p;
}`,
    prompt: "Output?",
    options: [
      { id: "a", text: "~S~Q" },
      { id: "b", text: "~Q~S" },
      { id: "c", text: "~S" },
      { id: "d", text: "~Q" }
    ],
    correct: ["b"],
    hint: "Most-derived destructor runs first, then bases.",
    concept: "Destructor order with virtual ~Base",
    explanation:
      "Virtual dispatch runs ~Square first, then ~Shape automatically — print ~Q~S.",
    whyWrong: {
      a: "Base destructor runs after derived.",
      c: "Derived destructor also runs.",
      d: "Base destructor also runs."
    }
  },
  {
    id: 28,
    level: 3,
    levelName: "Polymorphism",
    type: "single",
    title: "Abstract class",
    code: `class Shape {
public:
    virtual void draw() const = 0;
    virtual ~Shape() = default;
};`,
    prompt: "Which statement is correct?",
    options: [
      { id: "a", text: "You can create Shape objects freely: Shape s;" },
      { id: "b", text: "Shape is abstract; you cannot instantiate Shape directly" },
      { id: "c", text: "= 0 means draw is deleted and cannot be overridden" },
      { id: "d", text: "Abstract classes cannot have destructors" }
    ],
    correct: ["b"],
    hint: "A pure virtual function makes a class abstract.",
    concept: "Abstract classes & pure virtual functions",
    explanation:
      "Pure virtual draw (= 0) makes Shape abstract. Derived classes must override draw (unless they too are abstract). Shape* is fine; Shape objects are not.",
    whyWrong: {
      a: "Ill-formed to instantiate an abstract class.",
      c: "= 0 marks pure virtual; overrides are expected.",
      d: "Virtual destructors on abstract bases are idiomatic."
    }
  },
  {
    id: 29,
    level: 3,
    levelName: "Polymorphism",
    type: "finderror",
    title: "Override signature mismatch",
    code: `struct Base {
    virtual void f(int) {}
};
struct Derived : Base {
    void f(double) override {}
};`,
    prompt: "What happens?",
    options: [
      { id: "a", text: "Compiles; f(double) overrides f(int)" },
      { id: "b", text: "Ill-formed: override fails because signatures differ" },
      { id: "c", text: "Compiles and both are the same virtual function" },
      { id: "d", text: "Runtime undefined behavior only" }
    ],
    correct: ["b"],
    hint: "override requires an exact match to a virtual base function.",
    concept: "Overriding vs overloading",
    explanation:
      "f(double) does not override f(int); with override the program is ill-formed. Without override it would hide/overload by name differently—still not an override.",
    whyWrong: {
      a: "Parameter types must match for overriding.",
      c: "They are different functions.",
      d: "This fails at compile time due to override."
    }
  },
  {
    id: 30,
    level: 3,
    levelName: "Polymorphism",
    type: "multiple",
    title: "Valid polymorphism facts",
    prompt: "Select ALL correct statements.",
    options: [
      { id: "a", text: "Overriding replaces the virtual function for the derived dynamic type" },
      { id: "b", text: "You can call virtual functions via base pointers or base references" },
      { id: "c", text: "A final virtual function cannot be overridden further" },
      { id: "d", text: "Templates are a form of runtime polymorphism via vtables" }
    ],
    correct: ["a", "b", "c"],
    hint: "Templates are compile-time.",
    concept: "Polymorphism checklist",
    explanation:
      "Overrides customize virtual behavior; pointers/references enable dispatch; final prevents further overriding. Templates are compile-time polymorphism.",
    whyWrong: {
      d: "Templates don’t use runtime vtable dispatch as their model."
    }
  },

  // ─── Level 4: Advanced Pointers and Memory (31–40) ──────────────────────
  {
    id: 31,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "single",
    title: "Pointer-to-pointer",
    prompt: "What is Shape**?",
    options: [
      { id: "a", text: "An array of Shapes" },
      { id: "b", text: "A pointer to a Shape*" },
      { id: "c", text: "A reference to Shape" },
      { id: "d", text: "Two Shape objects" }
    ],
    correct: ["b"],
    hint: "Read declarators from the inside out.",
    concept: "Base** meaning",
    explanation: "Shape** is a pointer whose pointee has type Shape* (pointer to pointer).",
    whyWrong: {
      a: "That would involve array types.",
      c: "References use &.",
      d: "Not an object pair."
    }
  },
  {
    id: 32,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "Array-to-pointer decay",
    code: `Shape* table[4];
Shape** p = table;`,
    prompt: "Why does this compile?",
    options: [
      { id: "a", text: "Because table is already a Shape** object with the same type as p" },
      { id: "b", text: "Because an array decays to a pointer to its first element (Shape**)" },
      { id: "c", text: "Because C++ implicitly converts any array to void**" },
      { id: "d", text: "It does not compile" }
    ],
    correct: ["b"],
    hint: "table decays to &table[0], which has type Shape**.",
    concept: "Array-to-pointer decay",
    explanation:
      "In most expression contexts, Shape* table[4] decays to Shape**, a pointer to the first Shape*. Note: decayed pointer ≠ array type; sizeof differs.",
    whyWrong: {
      a: "table’s type is array-of-4-Shape*, not Shape**.",
      c: "No general conversion to void**.",
      d: "It is valid."
    }
  },
  {
    id: 33,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "Pointer arithmetic on base pointers",
    code: `Circle a, b, c;
Shape* arr[3] = {&a, &b, &c};
Shape* p = arr[0];
p = p + 1;`,
    prompt: "What is the safest accurate description?",
    options: [
      { id: "a", text: "p+1 reliably advances to the next Circle object in memory" },
      { id: "b", text: "p+1 advances as if p pointed into a contiguous array of Shape objects — here p points at one Circle, so arithmetic is not meaningful for “next shape”" },
      { id: "c", text: "Pointer arithmetic is illegal in C++" },
      { id: "d", text: "p+1 becomes a Circle**" }
    ],
    correct: ["b"],
    hint: "Arithmetic uses the static pointee type’s size and assumes an array of that type.",
    concept: "Pointer arithmetic pitfalls with polymorphism",
    explanation:
      "p points to a single Circle (viewed as Shape), not into an array of Shape. Prefer indexing the pointer array: arr[i]. Arithmetic on a lone object pointer is undefined if you pretent it is an array of Shape.",
    whyWrong: {
      a: "Derived objects aren’t an array of Shape elements just because you upcast.",
      c: "Arithmetic is legal on array elements of the pointed-to type.",
      d: "Type remains Shape*."
    }
  },
  {
    id: 34,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "single",
    title: "Upcast vs downcast",
    prompt: "Which statement is correct?",
    options: [
      { id: "a", text: "Upcast: Base* → Derived*; Downcast: Derived* → Base*" },
      { id: "b", text: "Upcast: Derived* → Base*; Downcast: Base* → Derived*" },
      { id: "c", text: "Both directions are always implicit and always safe" },
      { id: "d", text: "Downcasts are performed automatically by delete" }
    ],
    correct: ["b"],
    hint: "“Up” means toward the base of the hierarchy diagram.",
    concept: "Upcasting vs downcasting",
    explanation: "Derived→Base is upcasting (usually implicit). Base→Derived is downcasting (explicit; use dynamic_cast when polymorphic and uncertain).",
    whyWrong: {
      a: "Directions are reversed.",
      c: "Downcasts are neither implicit nor always safe.",
      d: "delete does not downcast for you."
    }
  },
  {
    id: 35,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "dynamic_cast failure (pointers)",
    code: `struct Shape { virtual ~Shape() = default; };
struct Circle : Shape {};
struct Square : Shape {};
Shape* p = new Square;
Circle* c = dynamic_cast<Circle*>(p);`,
    prompt: "What is the value of c?",
    options: [
      { id: "a", text: "A valid Circle* into the Square object" },
      { id: "b", text: "nullptr" },
      { id: "c", text: "It throws std::bad_cast" },
      { id: "d", text: "Compilation error because dynamic_cast never applies to pointers" }
    ],
    correct: ["b"],
    hint: "Pointer dynamic_cast returns null on failure; reference form throws.",
    concept: "dynamic_cast pointer failure",
    explanation:
      "Square is not a Circle, so dynamic_cast<Circle*>(p) yields nullptr. dynamic_cast to a reference would throw std::bad_cast on failure.",
    whyWrong: {
      a: "Types are unrelated siblings.",
      c: "Throwing is for reference dynamic_cast failures.",
      d: "Pointers are supported."
    }
  },
  {
    id: 36,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "single",
    title: "static_cast vs dynamic_cast",
    prompt: "Choose the best comparison:",
    options: [
      { id: "a", text: "static_cast downcasts are checked at runtime; dynamic_cast is compile-time only" },
      { id: "b", text: "static_cast is unchecked (no runtime RTTI check); dynamic_cast can check polymorphic types at runtime" },
      { id: "c", text: "They are identical for all inheritance casts" },
      { id: "d", text: "dynamic_cast works only on non-polymorphic types" }
    ],
    correct: ["b"],
    hint: "RTTI / polymorphic requirement matters for dynamic_cast.",
    concept: "static_cast vs dynamic_cast",
    explanation:
      "static_cast trusts the programmer (wrong downcast → UB). dynamic_cast uses runtime checks when casting polymorphic types and can fail safely (nullptr / bad_cast).",
    whyWrong: {
      a: "Roles reversed.",
      c: "Semantics differ sharply for downcasts.",
      d: "dynamic_cast to related class pointers/references requires polymorphic types for cross-casts / safety checks."
    }
  },
  {
    id: 37,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "Object slicing",
    code: `#include <iostream>
struct Shape {
    virtual void id() const { std::cout << "S"; }
};
struct Circle : Shape {
    void id() const override { std::cout << "C"; }
    int r = 7;
};
int main() {
    Circle c;
    Shape s = c; // copy
    s.id();
}`,
    prompt: "What happens?",
    options: [
      { id: "a", text: "Prints C; r is preserved in s" },
      { id: "b", text: "Prints S; Circle-specific data is sliced away in the Shape copy" },
      { id: "c", text: "Undefined behavior due to virtual call" },
      { id: "d", text: "Does not compile" }
    ],
    correct: ["b"],
    hint: "Value assignment to Shape keeps only the base subobject.",
    concept: "Object slicing vs pointer upcasting",
    explanation:
      "Shape s = c; copies only the Shape subobject. Dynamic type of s is Shape, so Shape::id runs. Use Shape& / Shape* to avoid slicing.",
    whyWrong: {
      a: "Slicing discards derived parts; virtuality won’t revive them on a Shape value.",
      c: "Defined; simply not polymorphic on the value.",
      d: "Valid code."
    }
  },
  {
    id: 38,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "Constructor / destructor order",
    code: `#include <iostream>
struct Shape {
    Shape() { std::cout << "S"; }
    virtual ~Shape() { std::cout << "~S"; }
};
struct Circle : Shape {
    Circle() { std::cout << "C"; }
    ~Circle() override { std::cout << "~C"; }
};
int main() {
    Circle c;
}`,
    prompt: "Output?",
    options: [
      { id: "a", text: "CS~C~S" },
      { id: "b", text: "SC~S~C" },
      { id: "c", text: "SC~C~S" },
      { id: "d", text: "CS~S~C" }
    ],
    correct: ["c"],
    hint: "Bases construct before derived; destructors run reverse order.",
    concept: "Ctor/dtor order in inheritance",
    explanation: "Construction: Shape then Circle → SC. Destruction: ~Circle then ~Shape → ~C~S. Combined: SC~C~S.",
    whyWrong: {
      a: "Base constructs first.",
      b: "Destructors are reverse of construction.",
      d: "Wrong both ends."
    }
  },
  {
    id: 39,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "single",
    title: "Ownership and lifetime",
    prompt: "Shape* p = new Circle; … delete p; (with virtual ~Shape). Who owns the object, and what must be true?",
    options: [
      { id: "a", text: "Nobody owns it; delete is optional if the program ends soon" },
      { id: "b", text: "The pointer holder owns it; lifetime ends at delete; virtual ~Shape ensures derived cleanup" },
      { id: "c", text: "Stack owns all new objects automatically" },
      { id: "d", text: "delete p only frees the Shape subobject bytes" }
    ],
    correct: ["b"],
    hint: "Match allocation with deletion; prefer RAII in modern code.",
    concept: "Ownership & polymorphic deletion",
    explanation:
      "new transfers ownership to the code managing p. delete ends lifetime; a virtual base destructor ensures the complete derived destructor chain runs.",
    whyWrong: {
      a: "Leaks / lifetime rules still matter; relying on process exit is poor engineering.",
      c: "new allocates on the free store, not automatic storage.",
      d: "With virtual destructor, the complete object is destroyed."
    }
  },
  {
    id: 40,
    level: 4,
    levelName: "Advanced Pointers & Memory",
    type: "code",
    title: "unique_ptr polymorphic collection",
    code: `#include <memory>
#include <vector>
struct Shape {
    virtual ~Shape() = default;
    virtual void draw() const = 0;
};
struct Circle : Shape {
    void draw() const override {}
};
int main() {
    std::vector<std::unique_ptr<Shape>> shapes;
    shapes.push_back(std::make_unique<Circle>());
}`,
    prompt: "Why is this preferred over a raw Shape* array with new?",
    options: [
      { id: "a", text: "unique_ptr disables virtual calls" },
      { id: "b", text: "RAII ownership: destructors run automatically; virtual ~Shape cleans derived objects" },
      { id: "c", text: "vector cannot store polymorphic types any other way" },
      { id: "d", text: "make_unique slices Circle into Shape" }
    ],
    correct: ["b"],
    hint: "Think exception safety and leaks.",
    concept: "std::unique_ptr for polymorphic ownership",
    explanation:
      "unique_ptr manages lifetime automatically. With virtual ~Shape, deleting through unique_ptr<Shape> destroys the Circle properly. No slicing because the pointer, not a value, is stored.",
    whyWrong: {
      a: "Virtual calls still work via get()/operator->.",
      c: "You could store raw pointers—but then you own cleanup manually.",
      d: "make_unique<Circle> allocates a Circle; unique_ptr<Shape> only upcasts the pointer."
    }
  },

  // ─── Level 5: Practical Engineering and UML (41–50) ─────────────────────
  {
    id: 41,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "single",
    title: "UML generalization",
    prompt: "In UML, a solid line with a hollow triangle from Circle to Shape denotes:",
    options: [
      { id: "a", text: "Dependency" },
      { id: "b", text: "Association / HAS-A" },
      { id: "c", text: "Generalization (inheritance / IS-A)" },
      { id: "d", text: "Package import" }
    ],
    correct: ["c"],
    hint: "The triangle points at the more general classifier.",
    concept: "UML generalization",
    explanation: "Generalization is UML’s inheritance relationship: Circle specializes Shape.",
    whyWrong: {
      a: "Dependency uses a dashed arrow.",
      b: "Associations are structural links without the generalization triangle.",
      d: "Unrelated notation."
    }
  },
  {
    id: 42,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "single",
    title: "Reading an inheritance diagram",
    prompt: "Shape ◄── Circle and Shape ◄── Square means:",
    options: [
      { id: "a", text: "Shape inherits from both Circle and Square" },
      { id: "b", text: "Circle and Square both inherit from Shape" },
      { id: "c", text: "Circle and Square are friends of Shape" },
      { id: "d", text: "Shape contains Circle and Square by value" }
    ],
    correct: ["b"],
    hint: "Arrow/triangle points to the base.",
    concept: "Interpreting inheritance diagrams",
    explanation: "Both concrete shapes generalize from Shape—classic shared base.",
    whyWrong: {
      a: "Direction reversed.",
      c: "Friendship isn’t shown that way.",
      d: "That would be composition, not generalization."
    }
  },
  {
    id: 43,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "single",
    title: "Designing the base interface",
    prompt: "For a drawable shape hierarchy, which belongs on the Shape base as a polymorphic operation?",
    options: [
      { id: "a", text: "Only Circle-specific radius setters" },
      { id: "b", text: "virtual void draw(std::ostream&) const — common to all shapes" },
      { id: "c", text: "Hardware GPU driver handles private to one OS" },
      { id: "d", text: "Everything every derived class might ever need, including unrelated utilities" }
    ],
    correct: ["b"],
    hint: "Put shared behavior/contract in the base; keep specifics derived.",
    concept: "Common base-class interface design",
    explanation:
      "draw is meaningful for every shape and enables uniform clients. Type-specific APIs stay in derived classes (or separate interfaces).",
    whyWrong: {
      a: "Not applicable to all shapes.",
      c: "Too concrete/platform-specific for the abstract interface.",
      d: "Bloated bases violate ISP / good design."
    }
  },
  {
    id: 44,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "code",
    title: "Managing mixed shapes",
    code: `// Lab-style sketch
Shape* shapes[] = {&circle, &line, &square, &triangle};
for (Shape* s : shapes) s->draw(std::cout);`,
    prompt: "This pattern is best described as:",
    options: [
      { id: "a", text: "Compile-time polymorphism via templates" },
      { id: "b", text: "Runtime polymorphism over a homogeneous pointer array" },
      { id: "c", text: "Object slicing into an array of Shape values" },
      { id: "d", text: "Undefined behavior because dynamic types differ" }
    ],
    correct: ["b"],
    hint: "Element type is Shape*; objects remain complete.",
    concept: "Base pointer arrays in real code",
    explanation:
      "A Shape* array is homogeneous in static type while referring to heterogeneous dynamic types—the classic runtime polymorphism pattern from the lab.",
    whyWrong: {
      a: "No templates here.",
      c: "Pointers avoid slicing.",
      d: "Differing dynamic types is the point, and is defined with virtuals."
    }
  },
  {
    id: 45,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "single",
    title: "Real-world analogy",
    prompt: "Which real-world design mirrors Shape*/virtual draw?",
    options: [
      { id: "a", text: "A GUI toolkit calling widget->render() on Button, TextBox, Slider via Widget*" },
      { id: "b", text: "Three unrelated structs processed by entirely separate functions with no shared type" },
      { id: "c", text: "A single macro that pastes code for each type" },
      { id: "d", text: "Parsing JSON with only free functions and no types" }
    ],
    correct: ["a"],
    hint: "Shared interface + multiple implementations.",
    concept: "Real-world runtime polymorphism",
    explanation:
      "UI widgets commonly share a base interface and override render/onClick—same structure as Shape::draw.",
    whyWrong: {
      b: "No polymorphic interface.",
      c: "Preprocessor duplication isn’t OOP polymorphism.",
      d: "Doesn’t illustrate inheritance/virtuals."
    }
  },
  {
    id: 46,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "code",
    title: "Debug the output",
    code: `#include <iostream>
struct Shape {
    virtual void draw() const { std::cout << "S"; }
    void tag() const { std::cout << "T"; }
};
struct Triangle : Shape {
    void draw() const override { std::cout << "Δ"; }
    void tag() const { std::cout << "t"; }
};
int main() {
    Triangle tr;
    Shape* p = &tr;
    p->draw();
    p->tag();
}`,
    prompt: "Output?",
    options: [
      { id: "a", text: "Δt" },
      { id: "b", text: "ΔT" },
      { id: "c", text: "ST" },
      { id: "d", text: "St" }
    ],
    correct: ["b"],
    hint: "Only virtual functions use dynamic dispatch.",
    concept: "Virtual vs non-virtual mixed calls",
    explanation: "draw is virtual → Δ. tag is non-virtual → resolved as Shape::tag → T. Output ΔT.",
    whyWrong: {
      a: "tag does not dispatch dynamically.",
      c: "draw dispatches to Triangle.",
      d: "tag uses static type Shape*."
    }
  },
  {
    id: 47,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "finderror",
    title: "Common mistake: slicing in APIs",
    code: `void drawAll(std::vector<Shape> shapes) {
    for (Shape& s : shapes) s.draw();
}`,
    prompt: "What is the core design defect (assume Shape is concrete with virtual draw)?",
    options: [
      { id: "a", text: "Range-for cannot bind Shape&" },
      { id: "b", text: "Pass-by-value vector<Shape> slices derived objects; polymorphism is lost" },
      { id: "c", text: "Virtual functions cannot be called inside loops" },
      { id: "d", text: "vector cannot hold Shape" }
    ],
    correct: ["b"],
    hint: "Compare with vector<Shape*> or vector<unique_ptr<Shape>>.",
    concept: "API slicing mistake",
    explanation:
      "Storing Shape by value forces slicing when inserting Circles etc. Prefer pointers/smart pointers/references_wrapper to preserve dynamic types. (If Shape were abstract, vector<Shape> wouldn’t compile.)",
    whyWrong: {
      a: "Shape& to vector elements is fine.",
      c: "Loops are fine.",
      d: "Concrete Shape can be in a vector—but shouldn’t for polymorphism."
    }
  },
  {
    id: 48,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "multiple",
    title: "Common inheritance/pointer mistakes",
    prompt: "Select ALL that are genuine pitfalls.",
    options: [
      { id: "a", text: "Deleting derived objects via non-virtual base destructors" },
      { id: "b", text: "Using public inheritance for pure implementation reuse when IS-A does not hold" },
      { id: "c", text: "Preferring Shape& parameters to avoid slicing when you need polymorphism" },
      { id: "d", text: "Unchecked static_cast downcasts to the wrong type" }
    ],
    correct: ["a", "b", "d"],
    hint: "One option is actually a best practice.",
    concept: "Pitfalls checklist",
    explanation:
      "Non-virtual deletion is UB; inheritance for mere reuse without IS-A harms design; bad static_cast downcasts are UB. Passing Shape& is a good way to avoid slicing.",
    whyWrong: {
      c: "This is recommended, not a mistake."
    }
  },
  {
    id: 49,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "single",
    title: "Inheritance vs pointer vs reference",
    prompt: "You need a function that draws any shape without taking ownership and without allowing null. Best parameter type?",
    options: [
      { id: "a", text: "void draw(Shape s);" },
      { id: "b", text: "void draw(Shape* s);" },
      { id: "c", text: "void draw(Shape& s);" },
      { id: "d", text: "void draw(Circle s);" }
    ],
    correct: ["c"],
    hint: "References aren’t nullable and don’t slice when bound to derived objects.",
    concept: "Choosing inheritance usage with refs/pointers",
    explanation:
      "Shape& provides polymorphism, non-null intent, and no ownership transfer. Shape by value slices; Shape* allows null and implies possible ownership ambiguity; Circle alone is too narrow.",
    whyWrong: {
      a: "Slicing / no dynamic type.",
      b: "Works but permits null and weaker ownership clarity.",
      d: "Doesn’t accept other shapes."
    }
  },
  {
    id: 50,
    level: 5,
    levelName: "Practical Engineering & UML",
    type: "code",
    title: "End-to-end analysis",
    code: `#include <iostream>
#include <memory>
#include <vector>
struct Shape {
    virtual ~Shape() = default;
    virtual void draw() const = 0;
};
struct Line : Shape {
    void draw() const override { std::cout << "-"; }
};
struct Square : Shape {
    void draw() const override { std::cout << "#"; }
};
int main() {
    std::vector<std::unique_ptr<Shape>> v;
    v.push_back(std::make_unique<Line>());
    v.push_back(std::make_unique<Square>());
    for (const auto& s : v) s->draw();
}`,
    prompt: "Output and rationale?",
    options: [
      { id: "a", text: "#- because vector sorts by type name" },
      { id: "b", text: "-# via virtual calls; unique_ptr<Shape> owns Line then Square" },
      { id: "c", text: "Empty output because Shape is abstract" },
      { id: "d", text: "Undefined behavior: unique_ptr cannot hold derived objects" }
    ],
    correct: ["b"],
    hint: "Order follows push_back sequence.",
    concept: "Polymorphic ownership collection (practical)",
    explanation:
      "First Line::draw then Square::draw prints -#. Abstract Shape is never instantiated; unique_ptr<Shape> stores derived objects safely with virtual destruction.",
    whyWrong: {
      a: "No sorting by type.",
      c: "Derived objects exist and draw.",
      d: "This is the idiomatic supported pattern."
    }
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { QUIZ_QUESTIONS };
}
