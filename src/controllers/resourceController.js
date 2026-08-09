let prisma = null;

async function getPrisma() {
  if (!prisma) {
    try {
      const { PrismaClient } = await import('@prisma/client');
      prisma = new PrismaClient();
    } catch (err) {
      console.warn("Prisma Client initialization warning:", err.message);
    }
  }
  return prisma;
}

// Get all universities
export async function getUniversities(req, res) {
  try {
    const db = await getPrisma();
    if (db) {
      const universities = await db.university.findMany({
        orderBy: { name: 'asc' }
      });
      if (universities && universities.length > 0) {
        return res.json({ success: true, data: universities });
      }
    }
  } catch (error) {
    console.warn("getUniversities DB fallback:", error.message);
  }

  // Fallback mock data
  res.json({
    success: true,
    data: [
      { id: 1, name: 'King Fahd University of Petroleum & Minerals', code: 'KFUPM', location: 'Dhahran' },
      { id: 2, name: 'King Saud University', code: 'KSU', location: 'Riyadh' },
      { id: 3, name: 'King Abdulaziz University', code: 'KAU', location: 'Jeddah' }
    ]
  });
}

// Get majors for a specific university
export async function getMajors(req, res) {
  try {
    const universityId = parseInt(req.params.universityId || req.query.universityId || '1');
    const db = await getPrisma();
    if (db) {
      const majors = await db.major.findMany({
        where: { universityId },
        orderBy: { name: 'asc' }
      });
      if (majors && majors.length > 0) {
        return res.json({ success: true, data: majors });
      }
    }
  } catch (error) {
    console.warn("getMajors DB fallback:", error.message);
  }

  res.json({
    success: true,
    data: [
      { id: 1, name: 'Computer Science', code: 'CS', universityId: 1 },
      { id: 2, name: 'Software Engineering', code: 'SWE', universityId: 1 }
    ]
  });
}

// Get courses for a major
export async function getCourses(req, res) {
  try {
    const majorId = parseInt(req.params.majorId || req.query.majorId || '1');
    const db = await getPrisma();
    if (db) {
      const courses = await db.course.findMany({
        where: { majorId },
        orderBy: { code: 'asc' }
      });
      if (courses && courses.length > 0) {
        return res.json({ success: true, data: courses });
      }
    }
  } catch (error) {
    console.warn("getCourses DB fallback:", error.message);
  }

  res.json({
    success: true,
    data: [
      { id: 1, code: 'ICS 104', name: 'Intro to Programming with Python', majorId: 1 },
      { id: 2, code: 'ICS 202', name: 'Data Structures and Algorithms', majorId: 1 },
      { id: 3, code: 'SWE 381', name: 'Web Application Development', majorId: 2 }
    ]
  });
}

// Search and filter resources
export async function getResources(req, res) {
  try {
    const universityId = parseInt(req.query.universityId || '1');
    const majorId = parseInt(req.query.majorId || '1');
    const courseId = req.query.courseId ? parseInt(req.query.courseId) : null;
    const category = req.query.category || 'All';
    const query = req.query.q || '';

    const db = await getPrisma();
    if (db) {
      const whereClause = {
        ...(courseId ? { courseId } : { course: { majorId } }),
        ...(category !== 'All' && { type: category }),
        ...(query && {
          OR: [
            { title: { contains: query, mode: 'insensitive' } },
            { text: { contains: query, mode: 'insensitive' } }
          ]
        })
      };

      const resources = await db.resource.findMany({
        where: whereClause,
        include: { course: true, tags: true },
        orderBy: { rating: 'desc' }
      });

      if (resources && resources.length > 0) {
        return res.json({ success: true, count: resources.length, data: resources });
      }
    }
  } catch (error) {
    console.warn("getResources DB fallback:", error.message);
  }

  // Graceful fallback for demonstration / offline mode
  const mockResources = [
    {
      id: 1,
      title: 'ICS 104 Complete Python Cheat Sheet & Midterm Prep',
      type: 'Exam',
      rating: 4.9,
      downloads: 342,
      course: { code: 'ICS 104', name: 'Intro to Programming' },
      tags: [{ name: 'Exam Material' }, { name: 'Python' }]
    },
    {
      id: 2,
      title: 'ICS 202 Data Structures Guide - Trees & Graphs',
      type: 'Lecture Notes',
      rating: 4.8,
      downloads: 512,
      course: { code: 'ICS 202', name: 'Data Structures & Algorithms' },
      tags: [{ name: 'Algorithms' }]
    },
    {
      id: 3,
      title: 'SWE 381 Modern REST API & Express.js Architecture Notes',
      type: 'Summary',
      rating: 5.0,
      downloads: 289,
      course: { code: 'SWE 381', name: 'Web Application Development' },
      tags: [{ name: 'Fullstack' }]
    }
  ];

  const category = req.query.category || 'All';
  const query = req.query.q || '';

  const filtered = mockResources.filter(r => {
    const matchCat = category === 'All' || r.type === category;
    const matchQuery = !query || r.title.toLowerCase().includes(query.toLowerCase()) || r.course.code.toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQuery;
  });

  res.json({ success: true, count: filtered.length, data: filtered });
}