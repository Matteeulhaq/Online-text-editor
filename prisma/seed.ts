import { prisma } from "../src/lib/prisma";

const users = [
  { email: "alex@ajaia.test", name: "Alex Rivera" },
  { email: "sam@ajaia.test", name: "Sam Chen" },
  { email: "jordan@ajaia.test", name: "Jordan Blake" },
  { email: "casey@ajaia.test", name: "Casey Morgan" },
];

async function main() {
  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: { name: user.name },
      create: user,
    });
  }
  console.log(`Seeded ${users.length} users.`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
