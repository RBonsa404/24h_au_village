import { AdminRole, PrismaClient, ProductCategory } from "../src/generated/prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import bcrypt from "bcryptjs";
import "dotenv/config";
import { CMS_PAGE_BLOCKS } from "../src/lib/cms/page-blocks";
import { BCRYPT_ROUNDS } from "../src/lib/auth/credentials";

const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
const prisma = new PrismaClient({ adapter });

const ACCUEIL_BLOCKS: Record<string, string> = {
  hero_badge: "APPART — Burkina Faso",
  hero_title: "24 heures pour revivre le village en ville",
  hero_subtitle:
    "Culture, transmission, vivre-ensemble et cohésion sociale — une expérience unique portée par l'association APPART à Ouagadougou.",
  highlights_title: "Temps forts",
  highlight_1_title: "Village symbolique",
  highlight_1_text:
    "Cases, place publique et animations traditionnelles recréées en milieu urbain pendant 24 heures.",
  highlight_2_title: "Transmission culturelle",
  highlight_2_text:
    "Musique, artisanat d'art, contes et activités communautaires pour tous les âges.",
  highlight_3_title: "Vivre-ensemble",
  highlight_3_text:
    "Un espace de rencontre pour citadins, jeunes, familles, acteurs culturels et partenaires.",
  cta_title: "Rejoignez-nous",
  cta_text: "Environ 3 000 participants attendus — réservez votre place dès maintenant.",
};

const APROPOS_BLOCKS: Record<string, string> = {
  intro:
    "**24H AU VILLAGE** est un événement qui recrée un village symbolique en plein cœur de la ville, pour célébrer la culture burkinabè et le vivre-ensemble.",
  appart:
    "L'**Association pour la Promotion de l'Art et de l'Artisanat d'art (APPART)** œuvre pour la valorisation des talents locaux, la transmission des savoir-faire et l'accès à la culture pour tous.",
  concept:
    "Pendant 24 heures, l'événement transforme un espace urbain en village : cases, place publique, animations traditionnelles, expositions et activités participatives.",
  objectifs:
    "- Promouvoir la cohésion sociale\n- Transmettre les traditions aux jeunes générations\n- Soutenir les artistes et artisans locaux\n- Créer un rendez-vous fédérateur ouvert à tous",
  presidente:
    "Le comité d'organisation est présidé par **Bonsa Mariam**. Pour toute information : (+226) 71-63-56-88 / 74-09-36-61.",
};

async function seedCmsBlocks(slug: string, contents: Record<string, string>) {
  const page = await prisma.cmsPage.upsert({
    where: { slug },
    update: { isPublished: true },
    create: {
      slug,
      title: CMS_PAGE_BLOCKS[slug]?.label ?? slug,
      isPublished: true,
    },
  });

  let order = 0;
  for (const [key, content] of Object.entries(contents)) {
    await prisma.cmsBlock.upsert({
      where: { pageId_key: { pageId: page.id, key } },
      update: { content },
      create: { pageId: page.id, key, content, sortOrder: order++ },
    });
  }
}

async function main() {
  console.log("🌱 Seed 24H AU VILLAGE...");

  const passwordHash = await bcrypt.hash("ChangeMe2026!", BCRYPT_ROUNDS);

  const admins: Array<{
    email: string;
    name: string;
    role: AdminRole;
    twoFactorEnabled?: boolean;
    twoFactorSecret?: string;
  }> = [
    {
      email: "admin@24hauvillage.bf",
      name: "Super Admin",
      role: AdminRole.SUPER_ADMIN,
    },
    { email: "finance@24hauvillage.bf", name: "Comptable Finance", role: AdminRole.FINANCE },
    { email: "com@24hauvillage.bf", name: "Communication", role: AdminRole.COMMUNICATION },
    { email: "acces@24hauvillage.bf", name: "Contrôle Accès", role: AdminRole.ACCESS_CONTROL },
  ];

  for (const admin of admins) {
    await prisma.user.upsert({
      where: { email: admin.email },
      update: {
        twoFactorEnabled: admin.twoFactorEnabled ?? false,
        twoFactorSecret: admin.twoFactorSecret ?? null,
        passwordHash,
      },
      create: {
        email: admin.email,
        name: admin.name,
        role: admin.role,
        passwordHash,
        twoFactorEnabled: admin.twoFactorEnabled ?? false,
        twoFactorSecret: admin.twoFactorSecret ?? null,
      },
    });
  }

  const ticketTypes = [
    { name: "Plein tarif", slug: "plein-tarif", price: 2000, quota: 2000, sortOrder: 1 },
    { name: "Enfant (-12 ans)", slug: "enfant", price: 1000, quota: 500, sortOrder: 2 },
    { name: "Famille (4 pers.)", slug: "famille", price: 6000, quota: 200, sortOrder: 3 },
    { name: "VIP", slug: "vip", price: 10000, quota: 100, sortOrder: 4 },
  ];

  for (const t of ticketTypes) {
    await prisma.ticketType.upsert({
      where: { slug: t.slug },
      update: t,
      create: { ...t, description: `Billet ${t.name} — 24H AU VILLAGE` },
    });
  }

  const products = [
    { name: "Casquette 24H", slug: "casquette-24h", category: ProductCategory.MERCHANDISE, price: 3000, stock: 200 },
    { name: "T-shirt événement", slug: "tshirt-evenement", category: ProductCategory.MERCHANDISE, price: 5000, stock: 150 },
    { name: "Stand exposant A", slug: "stand-exposant-a", category: ProductCategory.STAND, price: 25000, stock: 10 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: p,
      create: { ...p, description: p.name },
    });
  }

  const zones = [
    { name: "Centre-ville Ouagadougou", fee: 1000, sortOrder: 1 },
    { name: "Périphérie proche", fee: 1500, sortOrder: 2 },
    { name: "Périphérie éloignée", fee: 2000, sortOrder: 3 },
  ];

  for (const z of zones) {
    const existing = await prisma.deliveryZone.findFirst({ where: { name: z.name } });
    if (!existing) await prisma.deliveryZone.create({ data: z });
  }

  const settings = [
    { key: "contact_phone_1", value: "+22671635688" },
    { key: "contact_phone_2", value: "+22674093661" },
    { key: "contact_president", value: "Bonsa Mariam" },
    { key: "social_facebook", value: "https://facebook.com/" },
    { key: "social_tiktok", value: "https://tiktok.com/" },
    { key: "whatsapp", value: "https://wa.me/22671635688" },
    {
      key: "footer_tagline",
      value:
        "Événement porté par APPART — Association pour la Promotion de l'Art et de l'Artisanat d'art, Burkina Faso.",
    },
  ];

  for (const s of settings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  await seedCmsBlocks("accueil", ACCUEIL_BLOCKS);
  await seedCmsBlocks("a-propos", APROPOS_BLOCKS);

  await prisma.cmsPage.upsert({
    where: { slug: "programme" },
    update: { isPublished: true },
    create: { slug: "programme", title: "Programme & activités", isPublished: true },
  });

  const programmePage = await prisma.cmsPage.findUnique({ where: { slug: "programme" } });
  if (programmePage) {
    await prisma.cmsBlock.upsert({
      where: { pageId_key: { pageId: programmePage.id, key: "intro" } },
      update: {
        content:
          "Découvrez les animations, spectacles et activités du village sur 24 heures. Le programme peut être mis à jour jusqu'au jour J.",
      },
      create: {
        pageId: programmePage.id,
        key: "intro",
        content:
          "Découvrez les animations, spectacles et activités du village sur 24 heures. Le programme peut être mis à jour jusqu'au jour J.",
        sortOrder: 0,
      },
    });
  }

  await prisma.programItem.deleteMany();
  await prisma.programItem.createMany({
    data: [
      { dayLabel: "Jour J", startTime: "08:00", endTime: "09:00", title: "Ouverture du village", location: "Place centrale", sortOrder: 1 },
      { dayLabel: "Jour J", startTime: "10:00", endTime: "12:00", title: "Ateliers artisanat d'art", location: "Allée des artisans", description: "Initiation aux techniques traditionnelles.", sortOrder: 2 },
      { dayLabel: "Jour J", startTime: "14:00", endTime: "16:00", title: "Spectacle traditionnel", location: "Scène principale", sortOrder: 3 },
      { dayLabel: "Jour J", startTime: "20:00", endTime: "23:00", title: "Concert & danse", location: "Place du village", sortOrder: 4 },
    ],
  });

  await prisma.banner.deleteMany();
  await prisma.banner.create({
    data: {
      title: "24H AU VILLAGE — Édition 2026",
      subtitle: "Le village s'installe en ville",
      imagePath: "/assets/logo/og-social-share-1200x630.png",
      linkUrl: "/billetterie",
      sortOrder: 0,
      isActive: true,
    },
  });

  await prisma.announcement.deleteMany();
  await prisma.announcement.createMany({
    data: [
      {
        title: "Ouverture de la billetterie",
        excerpt: "Les billets sont disponibles en ligne.",
        content: "Réservez dès maintenant votre place pour **24H AU VILLAGE**. Places limitées.",
        isPublished: true,
        publishedAt: new Date(),
      },
      {
        title: "Appel aux exposants",
        excerpt: "Stands disponibles pour artisans et créateurs.",
        content: "Contactez l'équipe APPART pour réserver votre emplacement au village.",
        isPublished: true,
        publishedAt: new Date(),
      },
    ],
  });

  console.log("✅ Seed terminé. Comptes admin : voir docs/LOCAL_TESTING.md");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
