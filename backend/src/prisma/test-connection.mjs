import { db } from './db.mjs';

async function testPrismaModel() {
  try {
    const users = await db.orm.public.Users
      .select('userId')
      .limit(1)
      .all();

    console.log('PRISMA MODEL ACCESS SUCCESSFUL');
    console.log('Model:', 'Users');
    console.log('Database table:', 'users');
    console.log('Test records found:', users.length);

  } catch (error) {
    console.error('PRISMA MODEL ACCESS FAILED');
    console.error(error);
    process.exitCode = 1;

  } finally {
    await db.close();
  }
}

testPrismaModel();