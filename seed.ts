import { PrismaClient } from '@prisma/client';
import { aiCompetencyCodes, digitalCompetencyCodes } from '../src/server/data/seedData';

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'local@chemistry-ai.local' },
    update: {},
    create: {
      email: 'local@chemistry-ai.local',
      name: 'Hồng Thủy Đặng',
      school: 'THPT Nguyễn Du',
      subject: 'Hóa học',
      role: 'teacher'
    }
  });

  await prisma.setting.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      userId: user.id,
      aiProvider: 'gemini',
      modelName: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
      teacherName: 'Hồng Thủy Đặng',
      schoolName: 'THPT Nguyễn Du'
    }
  });

  for (const item of [...aiCompetencyCodes, ...digitalCompetencyCodes]) {
    await prisma.competencyCode.upsert({
      where: { code: item.code },
      update: item,
      create: item
    });
  }

  console.log('Seed completed.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
