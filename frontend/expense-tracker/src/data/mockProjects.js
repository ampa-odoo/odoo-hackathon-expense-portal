/**
 * Mock Project Data for Manager Dashboard
 * 
 * This file contains sample project data with timelines, progress,
 * team assignments, and milestones for demo purposes.
 */

export const mockProjects = [
  {
    id: 'proj-001',
    name: 'E-commerce Platform',
    description: 'Complete overhaul of the existing e-commerce platform with modern technologies and improved user experience.',
    status: 'In Progress',
    priority: 'High',
    startDate: '2024-01-15',
    endDate: '2024-06-30',
    progress: 65,
    budget: 250000,
    spentBudget: 162500,
    managerId: 'mgr-001',
    teamMembers: ['emp-001', 'emp-002', 'emp-005'],
    teamCount: 3,
    client: 'Internal Project',
    technologies: ['React', 'Node.js', 'MongoDB', 'AWS'],
    milestones: [
      {
        id: 'mile-001',
        name: 'UI/UX Design Completion',
        dueDate: '2024-02-28',
        status: 'Completed',
        completedDate: '2024-02-25'
      },
      {
        id: 'mile-002',
        name: 'Backend API Development',
        dueDate: '2024-04-15',
        status: 'Completed',
        completedDate: '2024-04-12'
      },
      {
        id: 'mile-003',
        name: 'Frontend Integration',
        dueDate: '2024-05-20',
        status: 'In Progress',
        completedDate: null
      },
      {
        id: 'mile-004',
        name: 'Testing & Deployment',
        dueDate: '2024-06-30',
        status: 'Pending',
        completedDate: null
      }
    ],
    riskLevel: 'Medium',
    lastUpdated: '2024-10-02'
  },
  {
    id: 'proj-002',
    name: 'Mobile Banking App',
    description: 'Development of a secure and user-friendly mobile banking application with advanced features.',
    status: 'In Progress',
    priority: 'High',
    startDate: '2024-02-01',
    endDate: '2024-08-15',
    progress: 45,
    budget: 180000,
    spentBudget: 81000,
    managerId: 'mgr-001',
    teamMembers: ['emp-003', 'emp-006'],
    teamCount: 2,
    client: 'ABC Bank',
    technologies: ['React Native', 'Firebase', 'Stripe API'],
    milestones: [
      {
        id: 'mile-005',
        name: 'User Research & Analysis',
        dueDate: '2024-03-01',
        status: 'Completed',
        completedDate: '2024-02-28'
      },
      {
        id: 'mile-006',
        name: 'Design System Creation',
        dueDate: '2024-04-01',
        status: 'In Progress',
        completedDate: null
      },
      {
        id: 'mile-007',
        name: 'Core Features Development',
        dueDate: '2024-06-15',
        status: 'Pending',
        completedDate: null
      },
      {
        id: 'mile-008',
        name: 'Security Testing',
        dueDate: '2024-08-01',
        status: 'Pending',
        completedDate: null
      }
    ],
    riskLevel: 'Low',
    lastUpdated: '2024-10-01'
  },
  {
    id: 'proj-003',
    name: 'Internal Tools Platform',
    description: 'Development of internal tools and dashboards to improve team productivity and workflow management.',
    status: 'Planning',
    priority: 'Medium',
    startDate: '2024-03-01',
    endDate: '2024-09-30',
    progress: 25,
    budget: 120000,
    spentBudget: 30000,
    managerId: 'mgr-001',
    teamMembers: ['emp-004'],
    teamCount: 1,
    client: 'Internal Project',
    technologies: ['Vue.js', 'FastAPI', 'PostgreSQL', 'Docker'],
    milestones: [
      {
        id: 'mile-009',
        name: 'Requirements Gathering',
        dueDate: '2024-03-15',
        status: 'Completed',
        completedDate: '2024-03-14'
      },
      {
        id: 'mile-010',
        name: 'Architecture Design',
        dueDate: '2024-04-01',
        status: 'In Progress',
        completedDate: null
      },
      {
        id: 'mile-011',
        name: 'MVP Development',
        dueDate: '2024-06-30',
        status: 'Pending',
        completedDate: null
      },
      {
        id: 'mile-012',
        name: 'Full Feature Release',
        dueDate: '2024-09-30',
        status: 'Pending',
        completedDate: null
      }
    ],
    riskLevel: 'Low',
    lastUpdated: '2024-09-30'
  },
  {
    id: 'proj-004',
    name: 'Data Analytics Dashboard',
    description: 'Create comprehensive analytics dashboard for business intelligence and reporting.',
    status: 'Completed',
    priority: 'Medium',
    startDate: '2023-10-01',
    endDate: '2024-02-29',
    progress: 100,
    budget: 95000,
    spentBudget: 92000,
    managerId: 'mgr-001',
    teamMembers: ['emp-001', 'emp-004'],
    teamCount: 2,
    client: 'XYZ Corporation',
    technologies: ['D3.js', 'Python', 'Pandas', 'Tableau'],
    milestones: [
      {
        id: 'mile-013',
        name: 'Data Source Integration',
        dueDate: '2023-11-15',
        status: 'Completed',
        completedDate: '2023-11-12'
      },
      {
        id: 'mile-014',
        name: 'Dashboard UI Development',
        dueDate: '2023-12-31',
        status: 'Completed',
        completedDate: '2023-12-28'
      },
      {
        id: 'mile-015',
        name: 'Testing & Optimization',
        dueDate: '2024-02-15',
        status: 'Completed',
        completedDate: '2024-02-14'
      },
      {
        id: 'mile-016',
        name: 'Client Training & Handover',
        dueDate: '2024-02-29',
        status: 'Completed',
        completedDate: '2024-02-29'
      }
    ],
    riskLevel: 'Low',
    lastUpdated: '2024-02-29'
  }
];

// Helper functions for project data
export const getProjectById = (id) => {
  return mockProjects.find(project => project.id === id);
};

export const getProjectsByStatus = (status) => {
  return mockProjects.filter(project => project.status === status);
};

export const getActiveProjects = () => {
  return mockProjects.filter(project => project.status === 'In Progress');
};

export const getProjectStats = () => {
  const total = mockProjects.length;
  const inProgress = mockProjects.filter(p => p.status === 'In Progress').length;
  const completed = mockProjects.filter(p => p.status === 'Completed').length;
  const planning = mockProjects.filter(p => p.status === 'Planning').length;
  const avgProgress = Math.round(
    mockProjects.reduce((sum, project) => sum + project.progress, 0) / total
  );
  
  return {
    total,
    inProgress,
    completed,
    planning,
    avgProgress
  };
};

export const getUpcomingDeadlines = () => {
  const now = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(now.getDate() + 30);
  
  return mockProjects
    .filter(project => {
      const endDate = new Date(project.endDate);
      return endDate >= now && endDate <= thirtyDaysFromNow && project.status !== 'Completed';
    })
    .sort((a, b) => new Date(a.endDate) - new Date(b.endDate));
};

export const projectStatuses = ['Planning', 'In Progress', 'On Hold', 'Completed', 'Cancelled'];
export const projectPriorities = ['Low', 'Medium', 'High', 'Critical'];
export const riskLevels = ['Low', 'Medium', 'High', 'Critical'];