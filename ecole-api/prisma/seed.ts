/**
 * Database seed script — Lady Academy Bejaia.
 * Run with: npm run db:seed
 *
 * Creates:
 * - 1 Admin user
 * - 6 feminine training categories (with fr/ar/en/kab translations)
 * - 7 sample courses with prices
 * - 1 trainer profile
 */

import { PrismaClient } from '@prisma/client';
import argon2 from 'argon2';
import { Decimal } from '@prisma/client/runtime/library';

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
      email: 'admin@ladyacademy.dz',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      firstName: 'Admin',
      lastName: 'Lady Academy',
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
      email: 'celine@ladyacademy.dz',
      passwordHash: trainerPasswordHash,
      role: 'TRAINER',
      firstName: 'Céline',
      lastName: 'Boualia',
      isActive: true,
    },
  });

  await prisma.trainer.create({
    data: {
      userId: trainerUser.id,
      isPublished: true,
      translations: {
        create: [
          { locale: 'fr', displayName: 'Céline Boualia', title: 'Directrice & Formatrice', bio: 'Fondatrice de Lady Academy Bejaia, passionnée par la formation féminine et le développement des compétences.' },
          { locale: 'ar', displayName: 'سيلين بوعليا', title: 'مديرة ومدربة', bio: 'مؤسسة ليدي أكاديمي بجاية، شغوفة بالتكوين النسائي وتطوير المهارات.' },
          { locale: 'en', displayName: 'Céline Boualia', title: 'Director & Trainer', bio: 'Founder of Lady Academy Bejaia, passionate about women\'s training and skills development.' },
          { locale: 'kab', displayName: 'Céline Boualia', title: 'Tamḍebbert & Taselmedt', bio: 'D tamezwarut n Lady Academy Bgayet, tḥemmel aselmed n tlawin d usnerni n tmusniwin.' },
        ],
      },
    },
  });

  console.log(`✅ Trainer created: ${trainerUser.email}`);

  // ─── Categories ────────────────────────────────────────────
  const catCoiffure = await prisma.category.create({
    data: {
      slug: 'coiffure-et-esthetique', sortOrder: 1,
      translations: { create: [
        { locale: 'fr', name: 'Coiffure & Esthétique' },
        { locale: 'ar', name: 'تصفيف الشعر والتجميل' },
        { locale: 'en', name: 'Hairdressing & Beauty' },
        { locale: 'kab', name: 'Taẓẓugt d Ujegnen' },
      ] },
    },
  });

  const catCouture = await prisma.category.create({
    data: {
      slug: 'couture-et-modelisme', sortOrder: 2,
      translations: { create: [
        { locale: 'fr', name: 'Couture & Modélisme' },
        { locale: 'ar', name: 'الخياطة والتفصيل' },
        { locale: 'en', name: 'Sewing & Pattern Making' },
        { locale: 'kab', name: 'Tixeyyaḍin d Ufessal' },
      ] },
    },
  });

  const catPatisserie = await prisma.category.create({
    data: {
      slug: 'patisserie-et-gateaux', sortOrder: 3,
      translations: { create: [
        { locale: 'fr', name: 'Pâtisserie & Gâteaux' },
        { locale: 'ar', name: 'الحلويات والكعك' },
        { locale: 'en', name: 'Pastry & Cakes' },
        { locale: 'kab', name: 'Taḥlawt d Igato' },
      ] },
    },
  });

  await prisma.category.create({
    data: {
      slug: 'sante-et-bien-etre', sortOrder: 4,
      translations: { create: [
        { locale: 'fr', name: 'Santé & Bien-être' },
        { locale: 'ar', name: 'الصحة والعافية' },
        { locale: 'en', name: 'Health & Wellness' },
        { locale: 'kab', name: 'Tazmert d Lɛafya' },
      ] },
    },
  });

  const catLangues = await prisma.category.create({
    data: {
      slug: 'langues-etrangeres', sortOrder: 5,
      translations: { create: [
        { locale: 'fr', name: 'Langues Étrangères' },
        { locale: 'ar', name: 'اللغات الأجنبية' },
        { locale: 'en', name: 'Foreign Languages' },
        { locale: 'kab', name: 'Tutlayin Tibeṛṛaniyin' },
      ] },
    },
  });

  const catMarketing = await prisma.category.create({
    data: {
      slug: 'marketing-et-digital', sortOrder: 6,
      translations: { create: [
        { locale: 'fr', name: 'Marketing & Digital' },
        { locale: 'ar', name: 'التسويق الرقمي' },
        { locale: 'en', name: 'Marketing & Digital' },
        { locale: 'kab', name: 'Azenzi d Umḍan' },
      ] },
    },
  });

  console.log('✅ 6 categories created');

  // ─── Courses ──────────────────────────────────────────────
  await prisma.course.create({
    data: {
      slug: 'pack-coiffure-dame', categoryId: catCoiffure.id, durationHours: 40, price: new Decimal(19000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Pack Coiffure Dame', description: 'Formation complète en coiffure dame : lavage professionnel, brushing & mise en forme, coupe, coloration, mèches & balayage, soins capillaires, lissages et coiffures mariées. Produits et matériels inclus.', objectives: '- Maîtriser le lavage professionnel\n- Techniques de brushing et mise en forme\n- Coupe de cheveux femme\n- Coloration et mèches\n- Soins capillaires avancés\n- Lissages (brésilien, tanin)\n- Coiffures mariées' },
        { locale: 'ar', title: 'باك تصفيف شعر السيدات', description: 'تكوين شامل في تصفيف شعر السيدات: غسل احترافي، تجفيف وتشكيل، قص، صبغ، خصلات وبالاياج، عناية بالشعر، تمليس وتسريحات عرائس. المنتجات والمعدات مشمولة.' },
        { locale: 'en', title: 'Ladies Hairdressing Pack', description: 'Complete ladies hairdressing course: professional washing, blow-drying & styling, cutting, coloring, highlights & balayage, hair care, straightening and bridal hairstyles. Products and materials included.' },
        { locale: 'kab', title: 'Apak n Tẓugt n Tlawin', description: 'Aselmed ummid deg tẓugt n tlawin: asired amusnan, asfufel, agzam, aṣebbiɣ, tiqessisin d balayage, asgenfi n wacciwen, alisaj d tẓugt n tisliyin.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'maquillage-professionnel', categoryId: catCoiffure.id, durationHours: 30, price: new Decimal(15000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Maquillage Professionnel', description: 'Apprenez les techniques de maquillage professionnel : maquillage jour, soirée, mariée, contouring et maquillage correctif. Produits et matériels inclus.' },
        { locale: 'ar', title: 'مكياج احترافي', description: 'تعلمي تقنيات المكياج الاحترافي: مكياج نهاري، سهرة، عرائس، كونتوريغ ومكياج تصحيحي. المنتجات والمعدات مشمولة.' },
        { locale: 'en', title: 'Professional Makeup', description: 'Learn professional makeup techniques: daytime, evening, bridal, contouring and corrective makeup. Products and materials included.' },
        { locale: 'kab', title: 'Amakiyaj Amusnan', description: 'Lmed titicniyin n umakiyaj amusnan: amakiyaj n wass, n tmeddit, n tisliyin, contouring d umakiyaj aṣeḥḥan.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'couture-traditionnelle-et-moderne', categoryId: catCouture.id, durationHours: 60, price: new Decimal(20000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Couture Traditionnelle & Moderne', description: 'Formation complète en couture : prise de mesures, patronage, coupe, assemblage et finitions. Robes traditionnelles algériennes et créations modernes.' },
        { locale: 'ar', title: 'الخياطة التقليدية والحديثة', description: 'تكوين شامل في الخياطة: أخذ المقاسات، التفصيل، القص، التركيب والتشطيبات. ألبسة تقليدية جزائرية وإبداعات حديثة.' },
        { locale: 'en', title: 'Traditional & Modern Sewing', description: 'Complete sewing course: measurements, pattern making, cutting, assembly and finishing. Traditional Algerian dresses and modern designs.' },
        { locale: 'kab', title: 'Tixeyyaḍin Tiqdimin d Timaynuṭin', description: 'Aselmed ummid deg txeyyaḍin: aktay n lqis, afeṣṣel, agzam, asdukel d tefranin. Iqendyar iqbayliyen d txelqin timaynuṭin.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'cake-design', categoryId: catPatisserie.id, durationHours: 20, price: new Decimal(14000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Cake Design', description: 'Formation débutante en cake design : atelier 100% pratique. Apprenez à réaliser des gâteaux décorés professionnels. Attestation de formation à la fin.' },
        { locale: 'ar', title: 'كيك ديزاين', description: 'تكوين للمبتدئات في كيك ديزاين: ورشة عملية 100%. تعلمي تحضير كعك مزين باحترافية. شهادة تكوين في النهاية.' },
        { locale: 'en', title: 'Cake Design', description: 'Beginner cake design course: 100% hands-on workshop. Learn to create professionally decorated cakes. Training certificate provided.' },
        { locale: 'kab', title: 'Cake Design', description: 'Aselmed i yimezwura deg cake design: atelier 100% amallan. Lmed amek ara txedmeḍ igato yettwaṣebḥen s wudem amusnan.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'patisserie-orientale', categoryId: catPatisserie.id, durationHours: 30, price: new Decimal(5000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Pâtisserie Orientale', description: 'Formation 100% pratique en pâtisserie orientale : 6 goûts différents. Accessible aux débutantes et à celles qui souhaitent lancer leur projet. Carnet de recettes inclus.' },
        { locale: 'ar', title: 'حلويات شرقية', description: 'تكوين عملي 100% في الحلويات الشرقية: 6 أذواق مختلفة. متاح للمبتدئات ولمن ترغب في إطلاق مشروعها. دفتر وصفات مرفق.' },
        { locale: 'en', title: 'Oriental Pastry', description: '100% hands-on oriental pastry course: 6 different flavors. Open to beginners and those wanting to start their own business. Recipe booklet included.' },
        { locale: 'kab', title: 'Taḥlawt Tacarqit', description: 'Aselmed 100% amallan deg teḥlawt tacarqit: 6 n yiɣmisen yemgaraden. I yimezwura d tid yebɣan ad bdunt asenfar-nsent.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'business-feminin-et-digital', categoryId: catMarketing.id, durationHours: 40, price: new Decimal(15000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Business Féminin & Digital', description: 'Une formation unique pour les femmes ambitieuses qui souhaitent créer leur propre entreprise, développer leurs compétences digitales et réussir dans le monde du business moderne.' },
        { locale: 'ar', title: 'بيزنس نسائي ورقمي', description: 'تكوين فريد للنساء الطموحات اللواتي يرغبن في إنشاء مشروعهن الخاص وتطوير مهاراتهن الرقمية والنجاح في عالم الأعمال الحديث.' },
        { locale: 'en', title: 'Women\'s Business & Digital', description: 'A unique training for ambitious women who want to create their own business, develop digital skills and succeed in the modern business world.' },
        { locale: 'kab', title: 'Business n Tlawin & Digital', description: 'Aselmed asuf i tlawin yebɣan ad sxedment tamdint-nsent, ad snernint timusniwin-nsent tidijitalin, ad rnunt deg umaḍal n business atraran.' },
      ] },
    },
  });

  await prisma.course.create({
    data: {
      slug: 'anglais-professionnel', categoryId: catLangues.id, durationHours: 80, price: new Decimal(12000), level: 'BEGINNER', isPublished: true,
      translations: { create: [
        { locale: 'fr', title: 'Anglais Professionnel', description: 'Cours d\'anglais professionnel adapté aux besoins des femmes entrepreneures et salariées. Communication, rédaction et anglais des affaires.' },
        { locale: 'ar', title: 'الإنجليزية المهنية', description: 'دروس إنجليزية مهنية مكيفة لاحتياجات النساء الرائدات والموظفات. تواصل، تحرير وإنجليزية الأعمال.' },
        { locale: 'en', title: 'Professional English', description: 'Professional English course adapted to the needs of women entrepreneurs and employees. Communication, writing and business English.' },
        { locale: 'kab', title: 'Taglizit Tamesnilt', description: 'Aselmed n teglizit tamesnilt yettwasɣen i yiḥtiǧen n tlawin tinebbaḍin d tixeddamin. Taywalt, tira d teglizit n umahil.' },
      ] },
    },
  });

  console.log('✅ 7 courses created');

  console.log('\n✨ Seed completed successfully!');
  console.log('\nTest credentials:');
  console.log('  Admin:   admin@ladyacademy.dz / Admin@1234');
  console.log('  Trainer: celine@ladyacademy.dz / Trainer@1234');
}

main()
  .catch((err) => {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  })
  .finally(() => {
    prisma.$disconnect();
  });
