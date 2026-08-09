import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clean existing data
  await prisma.documentChunk.deleteMany({});
  await prisma.resource.deleteMany({});
  await prisma.tag.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.major.deleteMany({});
  await prisma.university.deleteMany({});

  // 2. Create Universities
  const kfupm = await prisma.university.create({
    data: {
      name: 'King Fahd University of Petroleum & Minerals',
      code: 'KFUPM',
      location: 'Dhahran, Saudi Arabia',
      logoUrl: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=80',
    },
  });

  const ksu = await prisma.university.create({
    data: {
      name: 'King Saud University',
      code: 'KSU',
      location: 'Riyadh, Saudi Arabia',
      logoUrl: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?auto=format&fit=crop&w=400&q=80',
    },
  });

  const kau = await prisma.university.create({
    data: {
      name: 'King Abdulaziz University',
      code: 'KAU',
      location: 'Jeddah, Saudi Arabia',
      logoUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=400&q=80',
    },
  });

  // 3. Create Majors
  const csKfupm = await prisma.major.create({
    data: {
      name: 'Computer Science',
      code: 'CS',
      universityId: kfupm.id,
    },
  });

  const sweKfupm = await prisma.major.create({
    data: {
      name: 'Software Engineering',
      code: 'SWE',
      universityId: kfupm.id,
    },
  });

  const csKsu = await prisma.major.create({
    data: {
      name: 'Computer Science',
      code: 'CS',
      universityId: ksu.id,
    },
  });

  // 4. Create Courses
  const c102 = await prisma.course.create({
    data: {
      code: 'ICS 104',
      name: 'Introduction to Computer Programming with Python',
      description: 'Fundamentals of programming, data structures, control flow, functions, and OOP in Python.',
      majorId: csKfupm.id,
    },
  });

  const c202 = await prisma.course.create({
    data: {
      code: 'ICS 202',
      name: 'Data Structures and Algorithms',
      description: 'Analysis of algorithms, recursion, lists, stacks, queues, trees, graphs, sorting, and hashing.',
      majorId: csKfupm.id,
    },
  });

  const c381 = await prisma.course.create({
    data: {
      code: 'SWE 381',
      name: 'Web Application Development',
      description: 'Modern web architectures, frontend frameworks, Node.js backend development, REST APIs, and database integration.',
      majorId: sweKfupm.id,
    },
  });

  // 5. Create Tags
  const tagExam = await prisma.tag.create({ data: { name: 'Exam Material' } });
  const tagPython = await prisma.tag.create({ data: { name: 'Python' } });
  const tagAlg = await prisma.tag.create({ data: { name: 'Algorithms' } });
  const tagWeb = await prisma.tag.create({ data: { name: 'Fullstack' } });

  // 6. Create Resources
  const res1 = await prisma.resource.create({
    data: {
      title: 'ICS 104 Complete Python Cheat Sheet & Midterm Prep',
      type: 'Exam',
      url: 'https://example.com/ics104_midterm.pdf',
      text: 'Python data structures summary: Lists are mutable sequences [], Tuples are immutable (), Dictionaries store key-value pairs {}. Control flow includes if/elif/else statements, for loops over iterables, and while loops with boolean conditions. Functions are defined with def keyword and return values.',
      rating: 4.9,
      downloads: 342,
      courseId: c102.id,
      tags: { connect: [{ id: tagExam.id }, { id: tagPython.id }] },
    },
  });

  const res2 = await prisma.resource.create({
    data: {
      title: 'ICS 202 Data Structures Master Guide - Binary Trees & Graph Traversal',
      type: 'Lecture Notes',
      url: 'https://example.com/ics202_trees.pdf',
      text: 'A Binary Search Tree (BST) maintains the property that for every node, values in the left subtree are smaller, and values in the right subtree are larger. Traversal algorithms: In-order (Left, Root, Right) yields sorted elements. BFS uses a Queue data structure, while DFS uses a Stack (or recursion). Time complexity for search in balanced BST is O(log n), but degrades to O(n) in worst case unbalanced trees.',
      rating: 4.8,
      downloads: 512,
      courseId: c202.id,
      tags: { connect: [{ id: tagAlg.id }] },
    },
  });

  const res3 = await prisma.resource.create({
    data: {
      title: 'SWE 381 Modern REST API & Express.js Architecture Notes',
      type: 'Summary',
      url: 'https://example.com/swe381_express.pdf',
      text: 'Model-View-Controller (MVC) decouples data representation (Model), business logic/routes (Controller), and user interface presentation (View). Express.js middleware handles JSON parsing, request authentication, CORS headers, and error catching.',
      rating: 5.0,
      downloads: 289,
      courseId: c381.id,
      tags: { connect: [{ id: tagWeb.id }] },
    },
  });

  // 7. Create Document Chunks for RAG
  await prisma.documentChunk.create({
    data: {
      resourceId: res1.id,
      content: 'ICS 104 Python Core: Lists are created with brackets []. Mutable objects allow in-place modification. Dictionaries use hash tables for O(1) average lookup key time.',
    },
  });

  await prisma.documentChunk.create({
    data: {
      resourceId: res2.id,
      content: 'ICS 202 BST Property: Left child < Node < Right child. Inorder traversal of BST gives sorted keys. AVL trees and Red-Black trees self-balance to ensure O(log n) performance.',
    },
  });

  await prisma.documentChunk.create({
    data: {
      resourceId: res3.id,
      content: 'SWE 381 MVC Pattern: Controllers accept HTTP requests, invoke service or Prisma database methods, and return JSON responses to mobile clients.',
    },
  });

  console.log('✅ Database successfully seeded!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
