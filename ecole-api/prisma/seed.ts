/**
 * Database seed script.
 * Run with: npm run db:seed
 *
 * Creates:
 * - 1 Admin user
 * - 2 sample categories (with fr/ar/en/kab translations)
 * - 3 sample courses
 * - 1 trainer profile
 * - 2 sessions
 */

import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // ─── Clean existing seed data ──────────────────────────────
  await prisma.enrollment.deleteMany();
  await prisma.application.deleteMany();
  await prisma.group.deleteMany();
  await prisma.session.deleteMany();
  await prisma.courseTranslation.deleteMany();
  await prisma.course.deleteMany();
  await prisma.categoryTranslation.deleteMany();
  await prisma.category.deleteMany();
  await prisma.trainerTranslation.deleteMany();
  await prisma.trainer.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();

  // ─── Admin user ────────────────────────────────────────────
  const adminPasswordHash = await argon2.hash('Admin@1234', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const admin = await prisma.user.create({
    data: {
      email: 'admin@ecole.dz',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      firstName: 'Admin',
      lastName: 'École',
      isActive: true,
    },
  });

  console.log(`✅ Admin user created: ${admin.email}`);

  // ─── Trainer user ──────────────────────────────────────────
  const trainerPasswordHash = await argon2.hash('Trainer@1234', {
    type: argon2.argon2id,
    memoryCost: 65536,
    timeCost: 3,
    parallelism: 4,
  });

  const trainerUser = await prisma.user.create({
    data: {
      email: 'formateur@ecole.dz',
      passwordHash: trainerPasswordHash,
      role: 'TRAINER',
      firstName: 'Mohamed',
      lastName: 'Benali',
      isActive: true,
    },
  });

  const trainer = await prisma.trainer.create({
    data: {
      userId: trainerUser.id,
      isPublished: true,
      translations: {
        create: [
          {
            locale: 'fr',
            displayName: 'Mohamed Benali',
            title: 'Expert en Développement Web',
            bio: 'Développeur web avec 10 ans d\'expérience en JavaScript et TypeScript.',
          },
          {
            locale: 'ar',
            displayName: 'محمد بن علي',
            title: 'خبير في تطوير الويب',
            bio: 'مطور ويب ذو خبرة 10 سنوات في JavaScript و TypeScript.',
          },
          {
            locale: 'en',
            displayName: 'Mohamed Benali',
            title: 'Web Development Expert',
            bio: 'Web developer with 10 years of experience in JavaScript and TypeScript.',
          },
          {
            locale: 'kab',
            displayName: 'Mohamed Benali',
            title: 'Amussnaw n Usnifel n Uẓeṭṭa',
            bio: 'Asnifel n uẓeṭṭa, 10 n yiseggasen n tulmist deg JavaScript d TypeScript.',
          },
        ],
      },
    },
  });

  console.log(`✅ Trainer created: ${trainerUser.email}`);

  // ─── Categories ────────────────────────────────────────────
  const catDev = await prisma.category.create({
    data: {
      slug: 'developpement-informatique',
      sortOrder: 1,
      translations: {
        create: [
          { locale: 'fr', name: 'Développement Informatique' },
          { locale: 'ar', name: 'تطوير المعلوماتية' },
          { locale: 'en', name: 'Computer Development' },
          { locale: 'kab', name: 'Asnifel n Telmatart' },
        ],
      },
    },
  });

  const catDesign = await prisma.category.create({
    data: {
      slug: 'design-multimedia',
      sortOrder: 2,
      translations: {
        create: [
          { locale: 'fr', name: 'Design & Multimédia' },
          { locale: 'ar', name: 'التصميم والوسائط المتعددة' },
          { locale: 'en', name: 'Design & Multimedia' },
          { locale: 'kab', name: 'Asentel d Multimedia' },
        ],
      },
    },
  });

  console.log(`✅ Categories created: ${catDev.slug}, ${catDesign.slug}`);

  // ─── Courses ──────────────────────────────────────────────
  const course1 = await prisma.course.create({
    data: {
      slug: 'developpement-web-fullstack',
      categoryId: catDev.id,
      durationHours: 120,
      level: 'BEGINNER',
      isPublished: true,
      translations: {
        create: [
          {
            locale: 'fr',
            title: 'Développement Web Full-Stack',
            description:
              'Apprenez à créer des applications web complètes avec HTML, CSS, JavaScript, React et Node.js. Cette formation couvre le développement frontend et backend.',
            objectives:
              '- Maîtriser HTML5, CSS3 et JavaScript ES6+\n- Développer des interfaces React\n- Créer des API REST avec Node.js\n- Gérer une base de données avec SQL',
            prerequisites: 'Notions de base en informatique. Aucune expérience en programmation requise.',
          },
          {
            locale: 'ar',
            title: 'تطوير الويب المتكامل',
            description:
              'تعلم كيفية إنشاء تطبيقات ويب متكاملة باستخدام HTML وCSS وJavaScript وReact وNode.js.',
            objectives: '- إتقان HTML5 وCSS3 وJavaScript\n- تطوير واجهات React\n- إنشاء APIs مع Node.js',
            prerequisites: 'معرفة أساسية بالحاسوب. لا يُشترط خبرة سابقة في البرمجة.',
          },
          {
            locale: 'en',
            title: 'Full-Stack Web Development',
            description:
              'Learn to build complete web applications with HTML, CSS, JavaScript, React and Node.js.',
            objectives:
              '- Master HTML5, CSS3 and JavaScript ES6+\n- Develop React interfaces\n- Build REST APIs with Node.js',
            prerequisites: 'Basic computer skills. No prior programming experience required.',
          },
          {
            locale: 'kab',
            title: 'Asnifel n Uẓeṭṭa Ummid',
            description:
              'Ẓer amek ara tsnifelḍ isnasen n uẓeṭṭa n timmad akked HTML, CSS, JavaScript, React d Node.js.',
            objectives: '- Ẓẓu HTML5, CSS3 d JavaScript\n- Snifel interfaces n React',
            prerequisites: 'Aɣilif amezwaru deg tɣillist n uselkim.',
          },
        ],
      },
    },
  });

  const course2 = await prisma.course.create({
    data: {
      slug: 'design-ux-ui',
      categoryId: catDesign.id,
      durationHours: 80,
      level: 'BEGINNER',
      isPublished: true,
      translations: {
        create: [
          {
            locale: 'fr',
            title: 'Design UX/UI',
            description:
              'Maîtrisez les fondamentaux du design d\'expérience utilisateur et d\'interface. Apprenez Figma, les principes de design, la typographie et les couleurs.',
            objectives: '- Comprendre les principes UX\n- Maîtriser Figma\n- Créer des prototypes interactifs',
          },
          {
            locale: 'ar',
            title: 'تصميم UX/UI',
            description: 'أتقن أسس تصميم تجربة المستخدم والواجهات. تعلم Figma ومبادئ التصميم.',
            objectives: '- فهم مبادئ UX\n- إتقان Figma\n- إنشاء نماذج أولية تفاعلية',
          },
          {
            locale: 'en',
            title: 'UX/UI Design',
            description:
              'Master the fundamentals of user experience and interface design. Learn Figma, design principles, typography and color theory.',
            objectives: '- Understand UX principles\n- Master Figma\n- Create interactive prototypes',
          },
          {
            locale: 'kab',
            title: 'Asentel n UX/UI',
            description: 'Ẓẓu tizrawin n usniflm n tirmit n useqdac d usnirel.',
            objectives: '- Ẓẓu tizrawin n UX\n- Ẓẓu Figma',
          },
        ],
      },
    },
  });

  console.log(`✅ Courses created: ${course1.slug}, ${course2.slug}`);

  // ─── Sessions ─────────────────────────────────────────────
  const now = new Date();
  const startDate1 = new Date(now.getFullYear(), now.getMonth() + 1, 15);
  const endDate1 = new Date(now.getFullYear(), now.getMonth() + 3, 15);

  const session1 = await prisma.session.create({
    data: {
      courseId: course1.id,
      trainerId: trainer.id,
      startDate: startDate1,
      endDate: endDate1,
      capacity: 20,
      location: 'Centre de Formation, Alger',
      isPublished: true,
    },
  });

  // Create groups for session 1
  await prisma.group.create({
    data: { sessionId: session1.id, name: 'Groupe A', capacity: 10 },
  });
  await prisma.group.create({
    data: { sessionId: session1.id, name: 'Groupe B', capacity: 10 },
  });

  const startDate2 = new Date(now.getFullYear(), now.getMonth() + 2, 1);
  const endDate2 = new Date(now.getFullYear(), now.getMonth() + 3, 30);

  await prisma.session.create({
    data: {
      courseId: course2.id,
      trainerId: trainer.id,
      startDate: startDate2,
      endDate: endDate2,
      capacity: 15,
      location: 'Centre de Formation, Oran',
      isPublished: true,
    },
  });

  console.log(`✅ Sessions and groups created`);

  console.log('\n✨ Seed completed successfully!');
  console.log('\nTest credentials:');
  console.log('  Admin:   admin@ecole.dz / Admin@1234');
  console.log('  Trainer: formateur@ecole.dz / Trainer@1234');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
