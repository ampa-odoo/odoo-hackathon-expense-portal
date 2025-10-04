const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

/**
 * Setup Script: Configure Approval Workflow
 * 
 * This script:
 * 1. Creates manager-employee relationships
 * 2. Sets up approval rules
 * 3. Links users to companies
 */

async function setupApprovalWorkflow() {
  try {
    console.log('🚀 Starting approval workflow setup...\n');

    // Step 1: Get all users
    console.log('📋 Fetching users...');
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        companyId: true,
      },
    });

    console.log(`Found ${users.length} users:`);
    users.forEach(u => {
      console.log(`  - ${u.name} (${u.role}) - Company: ${u.companyId || 'None'}`);
    });
    console.log('');

    // Find managers and employees
    const managers = users.filter(u => u.role === 'MANAGER');
    const employees = users.filter(u => u.role === 'EMPLOYEE');

    if (managers.length === 0) {
      console.log('❌ No managers found! Please create a manager user first.');
      return;
    }

    if (employees.length === 0) {
      console.log('❌ No employees found! Please create an employee user first.');
      return;
    }

    console.log(`✅ Found ${managers.length} manager(s) and ${employees.length} employee(s)\n`);

    // Step 2: Get or create company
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
      console.log(`✅ Company created: ${company.name} (${company.id})\n`);
    } else {
      console.log(`✅ Using existing company: ${company.name} (${company.id})\n`);
    }

    // Step 3: Link all users to company if not already linked
    console.log('🔗 Linking users to company...');
    for (const user of users) {
      if (!user.companyId) {
        await prisma.user.update({
          where: { id: user.id },
          data: { companyId: company.id },
        });
        console.log(`  ✓ Linked ${user.name} to company`);
      }
    }
    console.log('');

    // Step 4: Create manager-employee relationships
    console.log('👥 Creating manager-employee relationships...');
    
    for (const employee of employees) {
      // Check if relationship already exists
      const existingRelation = await prisma.managerRelationship.findFirst({
        where: { employeeId: employee.id },
      });

      if (existingRelation) {
        console.log(`  ⏭️  ${employee.name} already has a manager assigned`);
        continue;
      }

      // Assign first manager to this employee
      const manager = managers[0];
      
      await prisma.managerRelationship.create({
        data: {
          managerId: manager.id,
          employeeId: employee.id,
        },
      });

      console.log(`  ✓ Assigned ${manager.name} as manager for ${employee.name}`);
    }
    console.log('');

    // Step 5: Create approval rule for the company
    console.log('📜 Setting up approval rules...');
    
    try {
      const existingRule = await prisma.approvalRule.findFirst({
        where: { companyId: company.id },
      });

      if (existingRule) {
        console.log(`  ⏭️  Approval rule already exists for company`);
      } else {
        const approvalRule = await prisma.approvalRule.create({
          data: {
            name: 'Default Approval Rule',
            companyId: company.id,
            isManagerApprover: true, // Require manager approval
            isActive: true,
            minAmount: 0,
            maxAmount: 1000000,
            description: 'All expenses require manager approval',
          },
        });

        console.log(`  ✓ Created approval rule: ${approvalRule.name}`);
        console.log(`    - Manager approval: ${approvalRule.isManagerApprover ? 'Required' : 'Not required'}`);
        console.log(`    - Amount range: ${approvalRule.minAmount} - ${approvalRule.maxAmount}`);
      }
    } catch (ruleError) {
      console.log(`  ⚠️  Could not create approval rule: ${ruleError.message}`);
      console.log(`  ℹ️  You may need to create approval rules manually`);
    }
    console.log('');

    // Step 6: Summary
    console.log('✅ SETUP COMPLETE!\n');
    console.log('═══════════════════════════════════════════');
    console.log('Summary:');
    console.log('═══════════════════════════════════════════');
    console.log(`Company: ${company.name}`);
    console.log(`Managers: ${managers.length}`);
    managers.forEach(m => console.log(`  - ${m.name} (${m.email})`));
    console.log(`Employees: ${employees.length}`);
    employees.forEach(e => console.log(`  - ${e.name} (${e.email})`));
    console.log('');
    console.log('Approval Workflow:');
    console.log('  1. Employee creates expense (DRAFT)');
    console.log('  2. Employee submits expense (SUBMITTED)');
    console.log('  3. Manager receives approval request');
    console.log('  4. Manager approves/rejects');
    console.log('  5. Status changes to APPROVED/REJECTED');
    console.log('═══════════════════════════════════════════\n');
    
    console.log('🎉 You can now test the approval workflow!\n');
    console.log('Next Steps:');
    console.log('1. Login as employee → Create expense → Submit');
    console.log('2. Login as manager → See expense in approvals page');
    console.log('3. Manager can approve or reject\n');

  } catch (error) {
    console.error('❌ Error setting up approval workflow:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the setup
setupApprovalWorkflow()
  .then(() => {
    console.log('✅ Setup completed successfully!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  });
