const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Quick Script: Create/Promote a Manager User
 */

async function createManager() {
  try {
    console.log('👤 Manager Creation Script\n');

    // Get all users
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    console.log('Current Users:');
    users.forEach((u, index) => {
      console.log(`  ${index + 1}. ${u.name} (${u.email}) - Role: ${u.role}`);
    });
    console.log('');

    // Find if there's already a manager
    const existingManager = users.find(u => u.role === 'MANAGER');
    
    if (existingManager) {
      console.log(`✅ Manager already exists: ${existingManager.name}`);
      return existingManager;
    }

    // Find an admin or create new user
    const adminUser = users.find(u => u.role === 'ADMIN');
    
    if (adminUser) {
      console.log(`📝 Promoting ${adminUser.name} to MANAGER role...`);
      
      const manager = await prisma.user.update({
        where: { id: adminUser.id },
        data: { role: 'MANAGER' },
      });

      console.log(`✅ ${manager.name} is now a MANAGER!\n`);
      return manager;
    }

    // No admin found, create a new manager
    console.log('📝 Creating new manager user...');
    
    // Get first company
    let company = await prisma.company.findFirst();
    
    if (!company) {
      console.log('📦 Creating default company...');
      company = await prisma.company.create({
        data: {
          name: 'Default Company',
          domain: 'company.com',
          currency: 'INR',
        },
      });
    }

    const manager = await prisma.user.create({
      data: {
        name: 'Manager User',
        email: 'manager@company.com',
        password: '$2b$10$YourHashedPasswordHere', // Change this
        role: 'MANAGER',
        companyId: company.id,
      },
    });

    console.log(`✅ Created new manager: ${manager.name}`);
    console.log(`   Email: ${manager.email}`);
    console.log(`   Password: (use set-password flow)\n`);

    return manager;

  } catch (error) {
    console.error('❌ Error:', error.message);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createManager()
  .then(() => {
    console.log('✅ Done! Now run: node setup-approval-workflow.js');
    process.exit(0);
  })
  .catch(() => {
    process.exit(1);
  });
