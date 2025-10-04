// Mock expense data for testing the application
export const mockExpenses = [
  {
    id: 1,
    employeeId: 1,
    employee: "John Doe",
    title: "Business Lunch with Client",
    category: "Food & Dining",
    amount: 1250,
    currency: "USD",
    companyCurrency: "INR",
    convertedAmount: 103125, // 1250 * 82.5 USD to INR
    date: "2025-10-01",
    description: "Lunch meeting with potential client to discuss project requirements",
    status: "Approved",
    submittedAt: "2025-10-01T10:30:00Z",
    approvedAt: "2025-10-02T14:20:00Z",
    receiptUrl: "/receipts/lunch-receipt-001.jpg",
    approvers: [
      { name: "Manager Smith", role: "Manager", status: "Approved", approvedAt: "2025-10-01T16:45:00Z" },
      { name: "Finance Head", role: "Finance", status: "Approved", approvedAt: "2025-10-02T14:20:00Z" }
    ],
    comments: [
      {
        id: 1,
        author: "Manager Smith",
        text: "Approved. Valid business expense.",
        timestamp: "2025-10-01T16:45:00Z"
      }
    ]
  },
  {
    id: 2,
    employeeId: 2,
    employee: "Sarah Wilson",
    title: "Conference Registration",
    category: "Training & Development",
    amount: 8900,
    currency: "USD",
    companyCurrency: "INR",
    convertedAmount: 734250,
    date: "2025-09-28",
    description: "Annual Tech Conference 2025 registration fee",
    status: "Waiting Approval",
    submittedAt: "2025-09-28T09:15:00Z",
    receiptUrl: "/receipts/conference-receipt-002.pdf",
    approvers: [
      { name: "Manager Smith", role: "Manager", status: "Approved", approvedAt: "2025-09-28T15:30:00Z" },
      { name: "Finance Head", role: "Finance", status: "Pending" },
      { name: "Director", role: "Director", status: "Pending" }
    ],
    comments: [
      {
        id: 2,
        author: "Manager Smith",
        text: "Good investment for skill development. Approved from my end.",
        timestamp: "2025-09-28T15:30:00Z"
      }
    ]
  },
  {
    id: 3,
    employeeId: 1,
    employee: "John Doe",
    title: "Taxi to Airport",
    category: "Transportation",
    amount: 450,
    currency: "USD",
    companyCurrency: "INR",
    convertedAmount: 37125,
    date: "2025-09-25",
    description: "Airport transportation for business trip",
    status: "Rejected",
    submittedAt: "2025-09-25T06:45:00Z",
    rejectedAt: "2025-09-26T10:15:00Z",
    rejectedBy: "Finance Head",
    rejectionReason: "Personal vehicle was available for this trip",
    receiptUrl: "/receipts/taxi-receipt-003.jpg",
    approvers: [
      { name: "Manager Smith", role: "Manager", status: "Approved", approvedAt: "2025-09-25T14:20:00Z" },
      { name: "Finance Head", role: "Finance", status: "Rejected", rejectedAt: "2025-09-26T10:15:00Z" }
    ],
    comments: [
      {
        id: 3,
        author: "Finance Head",
        text: "Company vehicle was available. Please use company resources when possible.",
        timestamp: "2025-09-26T10:15:00Z"
      }
    ]
  },
  {
    id: 4,
    employeeId: 3,
    employee: "Mike Johnson",
    title: "Office Supplies",
    category: "Office Supplies",
    amount: 2850,
    currency: "USD",
    companyCurrency: "INR",
    convertedAmount: 235125,
    date: "2025-10-03",
    description: "Printer cartridges and paper for office use",
    status: "Waiting Approval",
    submittedAt: "2025-10-03T11:20:00Z",
    receiptUrl: "/receipts/supplies-receipt-004.jpg",
    approvers: [
      { name: "Manager Smith", role: "Manager", status: "Pending" }
    ],
    comments: []
  },
  {
    id: 5,
    employeeId: 4,
    employee: "Lisa Chen",
    title: "Hotel Accommodation",
    category: "Accommodation",
    amount: 12500,
    currency: "USD",
    companyCurrency: "INR",
    convertedAmount: 1031250,
    date: "2025-09-30",
    description: "3-night stay for client meetings in Chicago",
    status: "Approved",
    submittedAt: "2025-09-30T16:30:00Z",
    approvedAt: "2025-10-01T12:45:00Z",
    receiptUrl: "/receipts/hotel-receipt-005.pdf",
    approvers: [
      { name: "Manager Smith", role: "Manager", status: "Approved", approvedAt: "2025-09-30T18:15:00Z" },
      { name: "Finance Head", role: "Finance", status: "Approved", approvedAt: "2025-10-01T12:45:00Z" }
    ],
    comments: [
      {
        id: 4,
        author: "Manager Smith",
        text: "Essential for client relationship building. Approved.",
        timestamp: "2025-09-30T18:15:00Z"
      }
    ]
  }
];

// Mock currencies data (simplified version of real currency API response)
export const mockCurrencies = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' }
];

// Mock exchange rates (base currency: USD)
export const mockExchangeRates = {
  USD: 1.0,
  EUR: 0.85,
  GBP: 0.73,
  INR: 82.50,
  JPY: 110.0,
  CAD: 1.25,
  AUD: 1.35,
  CHF: 0.92,
  CNY: 6.45,
  SEK: 8.85
};

// Mock expense categories
export const expenseCategories = [
  'Food & Dining',
  'Transportation',
  'Accommodation',
  'Office Supplies',
  'Training & Development',
  'Entertainment',
  'Fuel',
  'Utilities',
  'Equipment',
  'Software & Subscriptions',
  'Marketing',
  'Travel',
  'Healthcare',
  'Communication',
  'Other'
];

// Mock users data
export const mockUsers = [
  {
    id: 1,
    name: "John Doe",
    email: "john.doe@company.com",
    role: "Employee",
    department: "Engineering",
    managerId: 5
  },
  {
    id: 2,
    name: "Sarah Wilson",
    email: "sarah.wilson@company.com",
    role: "Employee",
    department: "Marketing",
    managerId: 5
  },
  {
    id: 3,
    name: "Mike Johnson",
    email: "mike.johnson@company.com",
    role: "Employee",
    department: "Sales",
    managerId: 6
  },
  {
    id: 4,
    name: "Lisa Chen",
    email: "lisa.chen@company.com",
    role: "Employee",
    department: "Design",
    managerId: 5
  },
  {
    id: 5,
    name: "Manager Smith",
    email: "manager.smith@company.com",
    role: "Manager",
    department: "Engineering"
  },
  {
    id: 6,
    name: "Finance Head",
    email: "finance.head@company.com",
    role: "Finance",
    department: "Finance"
  },
  {
    id: 7,
    name: "Director",
    email: "director@company.com",
    role: "Director",
    department: "Executive"
  }
];

// Mock approval rules
export const mockApprovalRules = [
  {
    id: 1,
    name: "Standard Approval",
    conditions: {
      amountRange: { min: 0, max: 1000 },
      categories: ["Food & Dining", "Transportation", "Office Supplies"]
    },
    approvers: ["Manager"],
    sequence: ["Manager"]
  },
  {
    id: 2,
    name: "Medium Amount Approval",
    conditions: {
      amountRange: { min: 1001, max: 5000 },
      categories: ["Training & Development", "Equipment", "Accommodation"]
    },
    approvers: ["Manager", "Finance"],
    sequence: ["Manager", "Finance"]
  },
  {
    id: 3,
    name: "High Amount Approval",
    conditions: {
      amountRange: { min: 5001, max: 999999 },
      categories: ["All"]
    },
    approvers: ["Manager", "Finance", "Director"],
    sequence: ["Manager", "Finance", "Director"]
  }
];

// Helper functions for mock data
export const getMockExpenseById = (id) => {
  return mockExpenses.find(expense => expense.id === parseInt(id));
};

export const getMockExpensesByUser = (userId) => {
  return mockExpenses.filter(expense => expense.employeeId === parseInt(userId));
};

export const getMockExpensesByStatus = (status) => {
  return mockExpenses.filter(expense => expense.status === status);
};

export const getMockUserById = (id) => {
  return mockUsers.find(user => user.id === parseInt(id));
};

export const getMockExpenseStats = () => {
  const total = mockExpenses.length;
  const approved = mockExpenses.filter(e => e.status === 'Approved').length;
  const pending = mockExpenses.filter(e => e.status === 'Waiting Approval').length;
  const rejected = mockExpenses.filter(e => e.status === 'Rejected').length;
  
  const totalAmount = mockExpenses.reduce((sum, expense) => sum + expense.convertedAmount, 0);
  const approvedAmount = mockExpenses
    .filter(e => e.status === 'Approved')
    .reduce((sum, expense) => sum + expense.convertedAmount, 0);
  
  return {
    total,
    approved,
    pending,
    rejected,
    totalAmount,
    approvedAmount
  };
};

export default {
  mockExpenses,
  mockCurrencies,
  mockExchangeRates,
  expenseCategories,
  mockUsers,
  mockApprovalRules,
  getMockExpenseById,
  getMockExpensesByUser,
  getMockExpensesByStatus,
  getMockUserById,
  getMockExpenseStats
};