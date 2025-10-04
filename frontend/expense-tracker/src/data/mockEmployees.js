/**
 * Mock Employee Data for Manager Dashboard
 * 
 * This file contains sample employee data with performance metrics,
 * task assignments, and personal information for demo purposes.
 */

export const mockEmployees = [
  {
    id: 'emp-001',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1 (555) 123-4567',
    role: 'Senior Frontend Developer',
    department: 'Engineering',
    managerId: 'mgr-001',
    status: 'Active',
    joinDate: '2023-01-15',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    currentTask: 'User Authentication Module',
    projectId: 'proj-001',
    projectName: 'E-commerce Platform',
    performance: {
      productivity: 92,
      quality: 88,
      collaboration: 95,
      punctuality: 90
    },
    skills: ['React', 'TypeScript', 'Material-UI', 'Redux'],
    workload: 85, // percentage
    tasksCompleted: 24,
    tasksInProgress: 3,
    tasksPending: 1
  },
  {
    id: 'emp-002',
    name: 'Michael Chen',
    email: 'michael.chen@company.com',
    phone: '+1 (555) 234-5678',
    role: 'Backend Developer',
    department: 'Engineering',
    managerId: 'mgr-001',
    status: 'Active',
    joinDate: '2022-08-20',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michael',
    currentTask: 'API Integration',
    projectId: 'proj-001',
    projectName: 'E-commerce Platform',
    performance: {
      productivity: 88,
      quality: 92,
      collaboration: 85,
      punctuality: 88
    },
    skills: ['Node.js', 'Python', 'MongoDB', 'AWS'],
    workload: 78,
    tasksCompleted: 31,
    tasksInProgress: 2,
    tasksPending: 0
  },
  {
    id: 'emp-003',
    name: 'Emily Rodriguez',
    email: 'emily.rodriguez@company.com',
    phone: '+1 (555) 345-6789',
    role: 'UI/UX Designer',
    department: 'Design',
    managerId: 'mgr-001',
    status: 'On Leave',
    joinDate: '2023-03-10',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily',
    currentTask: 'Mobile App Redesign',
    projectId: 'proj-002',
    projectName: 'Mobile Banking App',
    performance: {
      productivity: 90,
      quality: 95,
      collaboration: 92,
      punctuality: 85
    },
    skills: ['Figma', 'Adobe XD', 'Sketch', 'Prototyping'],
    workload: 0, // on leave
    tasksCompleted: 18,
    tasksInProgress: 1,
    tasksPending: 2
  },
  {
    id: 'emp-004',
    name: 'David Kim',
    email: 'david.kim@company.com',
    phone: '+1 (555) 456-7890',
    role: 'DevOps Engineer',
    department: 'Engineering',
    managerId: 'mgr-001',
    status: 'Active',
    joinDate: '2022-11-05',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=David',
    currentTask: 'CI/CD Pipeline Setup',
    projectId: 'proj-003',
    projectName: 'Internal Tools Platform',
    performance: {
      productivity: 85,
      quality: 90,
      collaboration: 88,
      punctuality: 92
    },
    skills: ['Docker', 'Kubernetes', 'Jenkins', 'Terraform'],
    workload: 92,
    tasksCompleted: 15,
    tasksInProgress: 4,
    tasksPending: 1
  },
  {
    id: 'emp-005',
    name: 'Lisa Wang',
    email: 'lisa.wang@company.com',
    phone: '+1 (555) 567-8901',
    role: 'QA Engineer',
    department: 'Quality Assurance',
    managerId: 'mgr-001',
    status: 'Active',
    joinDate: '2023-05-18',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa',
    currentTask: 'Test Automation',
    projectId: 'proj-001',
    projectName: 'E-commerce Platform',
    performance: {
      productivity: 87,
      quality: 93,
      collaboration: 90,
      punctuality: 95
    },
    skills: ['Selenium', 'Jest', 'Cypress', 'TestRail'],
    workload: 75,
    tasksCompleted: 22,
    tasksInProgress: 2,
    tasksPending: 1
  },
  {
    id: 'emp-006',
    name: 'James Wilson',
    email: 'james.wilson@company.com',
    phone: '+1 (555) 678-9012',
    role: 'Product Manager',
    department: 'Product',
    managerId: 'mgr-001',
    status: 'Active',
    joinDate: '2022-06-12',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=James',
    currentTask: 'Product Roadmap Planning',
    projectId: 'proj-002',
    projectName: 'Mobile Banking App',
    performance: {
      productivity: 93,
      quality: 88,
      collaboration: 96,
      punctuality: 90
    },
    skills: ['Product Strategy', 'User Research', 'Analytics', 'Roadmapping'],
    workload: 88,
    tasksCompleted: 19,
    tasksInProgress: 3,
    tasksPending: 0
  }
];

// Helper functions for employee data
export const getEmployeeById = (id) => {
  return mockEmployees.find(emp => emp.id === id);
};

export const getEmployeesByProject = (projectId) => {
  return mockEmployees.filter(emp => emp.projectId === projectId);
};

export const getEmployeesByStatus = (status) => {
  return mockEmployees.filter(emp => emp.status === status);
};

export const getEmployeeStats = () => {
  const total = mockEmployees.length;
  const active = mockEmployees.filter(emp => emp.status === 'Active').length;
  const onLeave = mockEmployees.filter(emp => emp.status === 'On Leave').length;
  const avgProductivity = Math.round(
    mockEmployees.reduce((sum, emp) => sum + emp.performance.productivity, 0) / total
  );
  
  return {
    total,
    active,
    onLeave,
    avgProductivity
  };
};

export const departments = [
  'Engineering',
  'Design',
  'Product',
  'Quality Assurance',
  'Marketing',
  'Sales'
];

export const employeeRoles = [
  'Senior Frontend Developer',
  'Backend Developer',
  'UI/UX Designer',
  'DevOps Engineer',
  'QA Engineer',
  'Product Manager',
  'Technical Lead',
  'Junior Developer'
];