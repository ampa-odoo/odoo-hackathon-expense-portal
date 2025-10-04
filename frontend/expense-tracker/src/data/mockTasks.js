/**
 * Mock Task Data for Manager Dashboard
 * 
 * This file contains sample task data with assignments, priorities,
 * status tracking, and deadlines for demo purposes.
 */

export const mockTasks = [
  {
    id: 'task-001',
    title: 'Implement User Authentication',
    description: 'Create secure login/logout functionality with JWT tokens and role-based access control.',
    status: 'In Progress',
    priority: 'High',
    assignedTo: 'emp-001',
    assignedBy: 'mgr-001',
    projectId: 'proj-001',
    createdDate: '2024-09-15',
    dueDate: '2024-10-15',
    estimatedHours: 40,
    actualHours: 28,
    tags: ['frontend', 'security', 'authentication'],
    comments: [
      {
        id: 'comment-001',
        author: 'emp-001',
        content: 'Starting with the login form component implementation.',
        timestamp: '2024-09-16T10:30:00Z'
      },
      {
        id: 'comment-002',
        author: 'mgr-001',
        content: 'Please ensure to follow the security guidelines document.',
        timestamp: '2024-09-16T14:20:00Z'
      }
    ],
    attachments: ['auth-spec.pdf', 'security-guidelines.md'],
    completionPercentage: 70
  },
  {
    id: 'task-002',
    title: 'API Integration for Product Catalog',
    description: 'Integrate backend APIs for product listing, search, and filtering functionality.',
    status: 'To Do',
    priority: 'Medium',
    assignedTo: 'emp-002',
    assignedBy: 'mgr-001',
    projectId: 'proj-001',
    createdDate: '2024-09-20',
    dueDate: '2024-10-25',
    estimatedHours: 32,
    actualHours: 0,
    tags: ['backend', 'api', 'integration'],
    comments: [],
    attachments: ['api-documentation.pdf'],
    completionPercentage: 0
  },
  {
    id: 'task-003',
    title: 'Mobile App UI Wireframes',
    description: 'Create detailed wireframes for all mobile app screens including user flows.',
    status: 'Completed',
    priority: 'High',
    assignedTo: 'emp-003',
    assignedBy: 'mgr-001',
    projectId: 'proj-002',
    createdDate: '2024-08-01',
    dueDate: '2024-09-01',
    estimatedHours: 60,
    actualHours: 58,
    tags: ['design', 'wireframes', 'mobile'],
    comments: [
      {
        id: 'comment-003',
        author: 'emp-003',
        content: 'Wireframes completed and uploaded to Figma.',
        timestamp: '2024-08-30T16:45:00Z'
      },
      {
        id: 'comment-004',
        author: 'emp-006',
        content: 'Great work! The user flow is very intuitive.',
        timestamp: '2024-09-01T09:15:00Z'
      }
    ],
    attachments: ['wireframes-v1.fig', 'user-flow.pdf'],
    completionPercentage: 100
  },
  {
    id: 'task-004',
    title: 'Set up CI/CD Pipeline',
    description: 'Configure automated testing, building, and deployment pipeline using Jenkins.',
    status: 'In Progress',
    priority: 'Medium',
    assignedTo: 'emp-004',
    assignedBy: 'mgr-001',
    projectId: 'proj-003',
    createdDate: '2024-09-10',
    dueDate: '2024-10-10',
    estimatedHours: 24,
    actualHours: 16,
    tags: ['devops', 'automation', 'deployment'],
    comments: [
      {
        id: 'comment-005',
        author: 'emp-004',
        content: 'Jenkins server is configured, working on build scripts.',
        timestamp: '2024-09-25T11:20:00Z'
      }
    ],
    attachments: ['pipeline-config.yml'],
    completionPercentage: 65
  },
  {
    id: 'task-005',
    title: 'Automated Testing Suite',
    description: 'Develop comprehensive test cases and automated testing for the e-commerce platform.',
    status: 'To Do',
    priority: 'Medium',
    assignedTo: 'emp-005',
    assignedBy: 'mgr-001',
    projectId: 'proj-001',
    createdDate: '2024-09-25',
    dueDate: '2024-11-15',
    estimatedHours: 80,
    actualHours: 0,
    tags: ['testing', 'automation', 'quality'],
    comments: [],
    attachments: ['test-plan.docx'],
    completionPercentage: 0
  },
  {
    id: 'task-006',
    title: 'Product Roadmap Planning',
    description: 'Define product roadmap for Q1 2025 including feature prioritization and timeline.',
    status: 'In Progress',
    priority: 'High',
    assignedTo: 'emp-006',
    assignedBy: 'mgr-001',
    projectId: 'proj-002',
    createdDate: '2024-09-18',
    dueDate: '2024-10-20',
    estimatedHours: 35,
    actualHours: 22,
    tags: ['product', 'planning', 'roadmap'],
    comments: [
      {
        id: 'comment-006',
        author: 'emp-006',
        content: 'Gathering feedback from stakeholders before finalizing roadmap.',
        timestamp: '2024-09-28T14:30:00Z'
      }
    ],
    attachments: ['roadmap-draft.pptx', 'stakeholder-feedback.xlsx'],
    completionPercentage: 60
  },
  {
    id: 'task-007',
    title: 'Database Schema Design',
    description: 'Design and implement database schema for the internal tools platform.',
    status: 'Completed',
    priority: 'High',
    assignedTo: 'emp-002',
    assignedBy: 'mgr-001',
    projectId: 'proj-003',
    createdDate: '2024-08-15',
    dueDate: '2024-09-15',
    estimatedHours: 28,
    actualHours: 26,
    tags: ['database', 'design', 'backend'],
    comments: [
      {
        id: 'comment-007',
        author: 'emp-002',
        content: 'Schema design completed with all necessary indexes.',
        timestamp: '2024-09-14T17:00:00Z'
      }
    ],
    attachments: ['schema-design.sql', 'erd-diagram.png'],
    completionPercentage: 100
  },
  {
    id: 'task-008',
    title: 'Security Audit Review',
    description: 'Conduct comprehensive security audit of the banking app before launch.',
    status: 'To Do',
    priority: 'Critical',
    assignedTo: 'emp-005',
    assignedBy: 'mgr-001',
    projectId: 'proj-002',
    createdDate: '2024-10-01',
    dueDate: '2024-10-30',
    estimatedHours: 45,
    actualHours: 0,
    tags: ['security', 'audit', 'critical'],
    comments: [],
    attachments: ['security-checklist.pdf'],
    completionPercentage: 0
  }
];

// Helper functions for task data
export const getTaskById = (id) => {
  return mockTasks.find(task => task.id === id);
};

export const getTasksByStatus = (status) => {
  return mockTasks.filter(task => task.status === status);
};

export const getTasksByEmployee = (employeeId) => {
  return mockTasks.filter(task => task.assignedTo === employeeId);
};

export const getTasksByProject = (projectId) => {
  return mockTasks.filter(task => task.projectId === projectId);
};

export const getOverdueTasks = () => {
  const today = new Date();
  return mockTasks.filter(task => {
    const dueDate = new Date(task.dueDate);
    return dueDate < today && task.status !== 'Completed';
  });
};

export const getTaskStats = () => {
  const total = mockTasks.length;
  const toDo = mockTasks.filter(t => t.status === 'To Do').length;
  const inProgress = mockTasks.filter(t => t.status === 'In Progress').length;
  const completed = mockTasks.filter(t => t.status === 'Completed').length;
  const overdue = getOverdueTasks().length;
  
  return {
    total,
    toDo,
    inProgress,
    completed,
    overdue
  };
};

export const getUpcomingTaskDeadlines = () => {
  const now = new Date();
  const sevenDaysFromNow = new Date();
  sevenDaysFromNow.setDate(now.getDate() + 7);
  
  return mockTasks
    .filter(task => {
      const dueDate = new Date(task.dueDate);
      return dueDate >= now && dueDate <= sevenDaysFromNow && task.status !== 'Completed';
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
};

export const taskStatuses = ['To Do', 'In Progress', 'In Review', 'Completed', 'Cancelled'];
export const taskPriorities = ['Low', 'Medium', 'High', 'Critical'];
export const taskTags = [
  'frontend', 'backend', 'design', 'testing', 'devops', 'security',
  'api', 'database', 'mobile', 'web', 'automation', 'planning',
  'documentation', 'research', 'integration', 'optimization'
];