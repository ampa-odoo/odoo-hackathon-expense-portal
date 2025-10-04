/**
 * Mock Leave Request Data for Manager Dashboard
 * 
 * This file contains sample leave request data with approvals,
 * employee information, and leave types for demo purposes.
 */

export const mockLeaveRequests = [
  {
    id: 'leave-001',
    employeeId: 'emp-001',
    employeeName: 'Sarah Johnson',
    leaveType: 'Annual Leave',
    startDate: '2024-10-15',
    endDate: '2024-10-20',
    days: 6, // including weekends
    workingDays: 4,
    reason: 'Family vacation to Europe. Pre-planned trip for wedding anniversary celebration.',
    status: 'Pending',
    appliedDate: '2024-09-20',
    managerId: 'mgr-001',
    managerRemarks: '',
    emergencyContact: {
      name: 'John Johnson',
      phone: '+1 (555) 987-6543',
      relationship: 'Spouse'
    },
    coveringEmployee: 'emp-002',
    documents: ['flight-tickets.pdf'],
    priority: 'Normal'
  },
  {
    id: 'leave-002',
    employeeId: 'emp-003',
    employeeName: 'Emily Rodriguez',
    leaveType: 'Sick Leave',
    startDate: '2024-10-01',
    endDate: '2024-10-03',
    days: 3,
    workingDays: 3,
    reason: 'Medical procedure and recovery time as recommended by doctor.',
    status: 'Approved',
    appliedDate: '2024-09-28',
    managerId: 'mgr-001',
    managerRemarks: 'Approved. Hope you have a speedy recovery.',
    emergencyContact: {
      name: 'Maria Rodriguez',
      phone: '+1 (555) 234-5678',
      relationship: 'Mother'
    },
    coveringEmployee: 'emp-001',
    documents: ['medical-certificate.pdf'],
    priority: 'High',
    approvedDate: '2024-09-29'
  },
  {
    id: 'leave-003',
    employeeId: 'emp-004',
    employeeName: 'David Kim',
    leaveType: 'Personal Leave',
    startDate: '2024-11-10',
    endDate: '2024-11-12',
    days: 3,
    workingDays: 3,
    reason: 'House relocation and setup. Need time to organize the move.',
    status: 'Pending',
    appliedDate: '2024-10-01',
    managerId: 'mgr-001',
    managerRemarks: '',
    emergencyContact: {
      name: 'Susan Kim',
      phone: '+1 (555) 345-6789',
      relationship: 'Wife'
    },
    coveringEmployee: 'emp-002',
    documents: [],
    priority: 'Normal'
  },
  {
    id: 'leave-004',
    employeeId: 'emp-005',
    employeeName: 'Lisa Wang',
    leaveType: 'Maternity Leave',
    startDate: '2024-12-01',
    endDate: '2025-03-01',
    days: 90,
    workingDays: 65,
    reason: 'Maternity leave for childbirth and newborn care.',
    status: 'Approved',
    appliedDate: '2024-09-15',
    managerId: 'mgr-001',
    managerRemarks: 'Congratulations! Approved as per company policy.',
    emergencyContact: {
      name: 'Michael Wang',
      phone: '+1 (555) 456-7890',
      relationship: 'Husband'
    },
    coveringEmployee: 'emp-001',
    documents: ['maternity-certificate.pdf', 'due-date-confirmation.pdf'],
    priority: 'High',
    approvedDate: '2024-09-16'
  },
  {
    id: 'leave-005',
    employeeId: 'emp-006',
    employeeName: 'James Wilson',
    leaveType: 'Conference Leave',
    startDate: '2024-10-25',
    endDate: '2024-10-27',
    days: 3,
    workingDays: 3,
    reason: 'Attending Product Management Conference in San Francisco.',
    status: 'Rejected',
    appliedDate: '2024-10-10',
    managerId: 'mgr-001',
    managerRemarks: 'Project deadline conflicts. Please reschedule for next quarter.',
    emergencyContact: {
      name: 'Jennifer Wilson',
      phone: '+1 (555) 567-8901',
      relationship: 'Wife'
    },
    coveringEmployee: '',
    documents: ['conference-invitation.pdf'],
    priority: 'Low',
    rejectedDate: '2024-10-12'
  },
  {
    id: 'leave-006',
    employeeId: 'emp-002',
    employeeName: 'Michael Chen',
    leaveType: 'Annual Leave',
    startDate: '2024-12-23',
    endDate: '2025-01-02',
    days: 11,
    workingDays: 7,
    reason: 'Christmas and New Year holidays with family.',
    status: 'Pending',
    appliedDate: '2024-10-01',
    managerId: 'mgr-001',
    managerRemarks: '',
    emergencyContact: {
      name: 'Linda Chen',
      phone: '+1 (555) 678-9012',
      relationship: 'Mother'
    },
    coveringEmployee: 'emp-004',
    documents: [],
    priority: 'Normal'
  },
  {
    id: 'leave-007',
    employeeId: 'emp-001',
    employeeName: 'Sarah Johnson',
    leaveType: 'Sick Leave',
    startDate: '2024-09-15',
    endDate: '2024-09-16',
    days: 2,
    workingDays: 2,
    reason: 'Flu symptoms and fever. Need rest to recover.',
    status: 'Approved',
    appliedDate: '2024-09-15',
    managerId: 'mgr-001',
    managerRemarks: 'Get well soon. Take care of yourself.',
    emergencyContact: {
      name: 'John Johnson',
      phone: '+1 (555) 987-6543',
      relationship: 'Spouse'
    },
    coveringEmployee: 'emp-005',
    documents: [],
    priority: 'High',
    approvedDate: '2024-09-15'
  }
];

// Helper functions for leave request data
export const getLeaveRequestById = (id) => {
  return mockLeaveRequests.find(leave => leave.id === id);
};

export const getLeaveRequestsByStatus = (status) => {
  return mockLeaveRequests.filter(leave => leave.status === status);
};

export const getLeaveRequestsByEmployee = (employeeId) => {
  return mockLeaveRequests.filter(leave => leave.employeeId === employeeId);
};

export const getPendingLeaveRequests = () => {
  return mockLeaveRequests.filter(leave => leave.status === 'Pending');
};

export const getUpcomingLeaves = () => {
  const today = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(today.getDate() + 30);
  
  return mockLeaveRequests
    .filter(leave => {
      const startDate = new Date(leave.startDate);
      return startDate >= today && startDate <= thirtyDaysFromNow && leave.status === 'Approved';
    })
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
};

export const getLeaveStats = () => {
  const total = mockLeaveRequests.length;
  const pending = mockLeaveRequests.filter(l => l.status === 'Pending').length;
  const approved = mockLeaveRequests.filter(l => l.status === 'Approved').length;
  const rejected = mockLeaveRequests.filter(l => l.status === 'Rejected').length;
  
  const totalDaysRequested = mockLeaveRequests.reduce((sum, leave) => sum + leave.workingDays, 0);
  const approvedDays = mockLeaveRequests
    .filter(l => l.status === 'Approved')
    .reduce((sum, leave) => sum + leave.workingDays, 0);
  
  return {
    total,
    pending,
    approved,
    rejected,
    totalDaysRequested,
    approvedDays
  };
};

export const getEmployeeLeaveBalance = (employeeId) => {
  // Mock leave balance calculation
  const usedDays = mockLeaveRequests
    .filter(leave => leave.employeeId === employeeId && leave.status === 'Approved')
    .reduce((sum, leave) => sum + leave.workingDays, 0);
  
  const totalEntitlement = 25; // Annual leave entitlement
  const remaining = totalEntitlement - usedDays;
  
  return {
    total: totalEntitlement,
    used: usedDays,
    remaining: Math.max(0, remaining)
  };
};

export const leaveTypes = [
  'Annual Leave',
  'Sick Leave',
  'Personal Leave',
  'Maternity Leave',
  'Paternity Leave',
  'Conference Leave',
  'Study Leave',
  'Emergency Leave',
  'Bereavement Leave',
  'Compensatory Leave'
];

export const leaveStatuses = ['Pending', 'Approved', 'Rejected', 'Cancelled'];
export const leavePriorities = ['Low', 'Normal', 'High', 'Urgent'];