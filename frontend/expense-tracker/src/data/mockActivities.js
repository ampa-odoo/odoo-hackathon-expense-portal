/**
 * Mock Activity Data for Manager Dashboard
 * 
 * This file contains sample activity/notification data for
 * recent updates, system events, and team activities.
 */

export const mockActivities = [
  {
    id: 'activity-001',
    type: 'task_completed',
    title: 'Task Completed',
    description: 'Sarah Johnson completed "User Authentication Module"',
    actor: 'emp-001',
    actorName: 'Sarah Johnson',
    targetId: 'task-001',
    targetType: 'task',
    timestamp: '2024-10-02T14:30:00Z',
    priority: 'normal',
    icon: 'check_circle',
    color: 'success'
  },
  {
    id: 'activity-002',
    type: 'leave_request',
    title: 'Leave Request Submitted',
    description: 'David Kim submitted a personal leave request for Nov 10-12',
    actor: 'emp-004',
    actorName: 'David Kim',
    targetId: 'leave-003',
    targetType: 'leave_request',
    timestamp: '2024-10-01T16:45:00Z',
    priority: 'normal',
    icon: 'event_busy',
    color: 'warning'
  },
  {
    id: 'activity-003',
    type: 'project_milestone',
    title: 'Milestone Reached',
    description: 'E-commerce Platform reached 65% completion',
    actor: 'system',
    actorName: 'System',
    targetId: 'proj-001',
    targetType: 'project',
    timestamp: '2024-10-01T12:00:00Z',
    priority: 'high',
    icon: 'flag',
    color: 'primary'
  },
  {
    id: 'activity-004',
    type: 'task_assigned',
    title: 'New Task Assigned',
    description: 'Security Audit Review assigned to Lisa Wang',
    actor: 'mgr-001',
    actorName: 'Manager',
    targetId: 'task-008',
    targetType: 'task',
    timestamp: '2024-10-01T10:15:00Z',
    priority: 'high',
    icon: 'assignment',
    color: 'info'
  },
  {
    id: 'activity-005',
    type: 'project_status',
    title: 'Project Status Update',
    description: 'Mobile Banking App progress updated to 45%',
    actor: 'emp-006',
    actorName: 'James Wilson',
    targetId: 'proj-002',
    targetType: 'project',
    timestamp: '2024-09-30T17:20:00Z',
    priority: 'normal',
    icon: 'trending_up',
    color: 'success'
  },
  {
    id: 'activity-006',
    type: 'deadline_reminder',
    title: 'Upcoming Deadline',
    description: 'User Authentication task due in 3 days',
    actor: 'system',
    actorName: 'System',
    targetId: 'task-001',
    targetType: 'task',
    timestamp: '2024-09-30T09:00:00Z',
    priority: 'high',
    icon: 'schedule',
    color: 'warning'
  },
  {
    id: 'activity-007',
    type: 'employee_joined',
    title: 'Team Update',
    description: 'New team member added to Internal Tools Platform',
    actor: 'mgr-001',
    actorName: 'Manager',
    targetId: 'proj-003',
    targetType: 'project',
    timestamp: '2024-09-29T14:30:00Z',
    priority: 'normal',
    icon: 'person_add',
    color: 'info'
  },
  {
    id: 'activity-008',
    type: 'leave_approved',
    title: 'Leave Request Approved',
    description: 'Emily Rodriguez\'s sick leave has been approved',
    actor: 'mgr-001',
    actorName: 'Manager',
    targetId: 'leave-002',
    targetType: 'leave_request',
    timestamp: '2024-09-29T11:45:00Z',
    priority: 'normal',
    icon: 'check',
    color: 'success'
  },
  {
    id: 'activity-009',
    type: 'task_overdue',
    title: 'Task Overdue',
    description: 'API Integration task is now overdue',
    actor: 'system',
    actorName: 'System',
    targetId: 'task-002',
    targetType: 'task',
    timestamp: '2024-09-28T18:00:00Z',
    priority: 'critical',
    icon: 'warning',
    color: 'error'
  },
  {
    id: 'activity-010',
    type: 'comment_added',
    title: 'New Comment',
    description: 'David Kim added a comment to CI/CD Pipeline task',
    actor: 'emp-004',
    actorName: 'David Kim',
    targetId: 'task-004',
    targetType: 'task',
    timestamp: '2024-09-25T11:20:00Z',
    priority: 'low',
    icon: 'comment',
    color: 'info'
  }
];

// Helper functions for activity data
export const getRecentActivities = (limit = 10) => {
  return mockActivities
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    .slice(0, limit);
};

export const getActivitiesByType = (type) => {
  return mockActivities.filter(activity => activity.type === type);
};

export const getActivitiesByPriority = (priority) => {
  return mockActivities.filter(activity => activity.priority === priority);
};

export const getActivitiesForTimeRange = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  return mockActivities.filter(activity => {
    const activityDate = new Date(activity.timestamp);
    return activityDate >= start && activityDate <= end;
  });
};

export const getTodaysActivities = () => {
  const today = new Date();
  const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const endOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  
  return getActivitiesForTimeRange(startOfDay, endOfDay);
};

export const getActivityStats = () => {
  const total = mockActivities.length;
  const today = getTodaysActivities().length;
  const critical = mockActivities.filter(a => a.priority === 'critical').length;
  const high = mockActivities.filter(a => a.priority === 'high').length;
  
  const typeDistribution = mockActivities.reduce((acc, activity) => {
    acc[activity.type] = (acc[activity.type] || 0) + 1;
    return acc;
  }, {});
  
  return {
    total,
    today,
    critical,
    high,
    typeDistribution
  };
};

export const activityTypes = [
  'task_completed',
  'task_assigned',
  'task_overdue',
  'project_milestone',
  'project_status',
  'leave_request',
  'leave_approved',
  'leave_rejected',
  'employee_joined',
  'deadline_reminder',
  'comment_added',
  'file_uploaded',
  'meeting_scheduled'
];

export const activityPriorities = ['low', 'normal', 'high', 'critical'];

// Utility function to format activity timestamp
export const formatActivityTime = (timestamp) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diffInMs = now - date;
  const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMinutes / 60);
  const diffInDays = Math.floor(diffInHours / 24);
  
  if (diffInMinutes < 1) {
    return 'Just now';
  } else if (diffInMinutes < 60) {
    return `${diffInMinutes} minute${diffInMinutes > 1 ? 's' : ''} ago`;
  } else if (diffInHours < 24) {
    return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
  } else if (diffInDays === 1) {
    return 'Yesterday';
  } else if (diffInDays < 7) {
    return `${diffInDays} days ago`;
  } else {
    return date.toLocaleDateString();
  }
};