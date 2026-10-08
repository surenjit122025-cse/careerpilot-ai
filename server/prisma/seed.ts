import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // 1. Create a Career Role
  const role = await prisma.careerRole.upsert({
    where: { title: 'AI/ML Engineer' },
    update: {},
    create: {
      title: 'AI/ML Engineer',
      description: 'Builds and deploys machine learning models.',
      demandLevel: 'High'
    }
  });

  // 2. Create Skills
  const python = await prisma.skill.upsert({
    where: { name: 'Python' },
    update: {},
    create: { name: 'Python', category: 'Technical' }
  });

  const ml = await prisma.skill.upsert({
    where: { name: 'Machine Learning' },
    update: {},
    create: { name: 'Machine Learning', category: 'Technical' }
  });

  const sql = await prisma.skill.upsert({
    where: { name: 'SQL' },
    update: {},
    create: { name: 'SQL', category: 'Technical' }
  });
  const react = await prisma.skill.upsert({
    where: { name: 'React' },
    update: {},
    create: { name: 'React', category: 'Technical' }
  });

  const nodejs = await prisma.skill.upsert({
    where: { name: 'Node.js' },
    update: {},
    create: { name: 'Node.js', category: 'Technical' }
  });

  const sysDesign = await prisma.skill.upsert({
    where: { name: 'System Design' },
    update: {},
    create: { name: 'System Design', category: 'Technical' }
  });

  const allSkills = [python, ml, sql, react, nodejs, sysDesign];
  const targetRoles = [role, 
    await prisma.careerRole.upsert({ where: { title: 'Frontend Developer' }, update: {}, create: { title: 'Frontend Developer' } }),
    await prisma.careerRole.upsert({ where: { title: 'Data Scientist' }, update: {}, create: { title: 'Data Scientist' } }),
    await prisma.careerRole.upsert({ where: { title: 'Backend Engineer' }, update: {}, create: { title: 'Backend Engineer' } })
  ];
  // 3. Create a User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      name: 'Demo Student',
      email: 'demo@example.com',
      passwordHash,
      role: 'STUDENT',
      studentProfile: {
        create: {
          college: 'Tech University',
          degree: 'B.S. Computer Science',
          branch: 'CSE',
          gradYear: 2025,
          targetRoleId: role.id,
          githubUsername: 'demo-student'
        }
      }
    }
  });

  // 4. Associate User with Skills
  await prisma.userSkill.upsert({
    where: { userId_skillId: { userId: user.id, skillId: python.id } },
    update: { proficiency: 85 },
    create: { userId: user.id, skillId: python.id, proficiency: 85, isVerified: true }
  });

  await prisma.userSkill.upsert({
    where: { userId_skillId: { userId: user.id, skillId: ml.id } },
    update: { proficiency: 60 },
    create: { userId: user.id, skillId: ml.id, proficiency: 60, isVerified: false }
  });

  await prisma.userSkill.upsert({
    where: { userId_skillId: { userId: user.id, skillId: sql.id } },
    update: { proficiency: 75 },
    create: { userId: user.id, skillId: sql.id, proficiency: 75, isVerified: true }
  });

  // 5. Create a Project
  await prisma.project.create({
    data: {
      userId: user.id,
      title: 'AI Resume Analyzer',
      description: 'Used NLP to parse resumes.',
      techStack: 'Python, NLP',
    }
  });

  // 6. Generate 40 random students
  console.log('Generating 40 random students...');
  const firstNames = ['James', 'Mary', 'John', 'Patricia', 'Robert', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Alice', 'Marcus', 'Elena', 'David', 'Sarah'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Chen', 'Kim'];

  for (let i = 0; i < 40; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    const email = `student${i}@example.com`;
    const score = Math.floor(Math.random() * 60) + 40; // 40 to 100
    const randRole = targetRoles[Math.floor(Math.random() * targetRoles.length)];

    const newStudent = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        name,
        email,
        passwordHash,
        role: 'STUDENT',
        studentProfile: {
          create: {
            college: 'Tech University',
            degree: 'B.S. Computer Science',
            branch: 'CSE',
            gradYear: 2026,
            careerReadinessScore: score,
            targetRoleId: randRole.id,
            githubUsername: `github-${firstName.toLowerCase()}`
          }
        }
      }
    });

    // Random skills
    const numSkills = Math.floor(Math.random() * 4) + 2; // 2 to 5 skills
    const shuffledSkills = [...allSkills].sort(() => 0.5 - Math.random()).slice(0, numSkills);
    
    for (const s of shuffledSkills) {
      await prisma.userSkill.upsert({
        where: { userId_skillId: { userId: newStudent.id, skillId: s.id } },
        update: {},
        create: {
          userId: newStudent.id,
          skillId: s.id,
          proficiency: Math.floor(Math.random() * 80) + 20, // 20 to 100
          isVerified: Math.random() > 0.5
        }
      });
    }
  }

  console.log('Database seeded successfully!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
