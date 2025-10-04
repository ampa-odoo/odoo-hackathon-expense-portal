// Mock expense data for employee dashboard
// This will be replaced with actual API calls later

export const mockExpenses = [
  {
    id: 1,
    title: "Travel to client site",
    category: "Travel",
    amount: 4200,
    date: "2025-10-01",
    status: "Approved",
    description: "Business travel for client meeting and project discussion"
  },
  {
    id: 2,
    title: "Office Supplies",
    category: "Stationery", 
    amount: 800,
    date: "2025-10-02",
    status: "Waiting Approval",
    description: "Notebooks, pens, and other office supplies for the quarter"
  },
  {
    id: 3,
    title: "Team Lunch",
    category: "Food",
    amount: 1200,
    date: "2025-10-03",
    status: "Draft",
    description: "Team lunch for celebrating project milestone"
  },
  {
    id: 4,
    title: "Software License",
    category: "Software",
    amount: 15000,
    date: "2025-09-28",
    status: "Waiting Approval",
    description: "Annual subscription for design software tools"
  },
  {
    id: 5,
    title: "Conference Registration",
    category: "Training",
    amount: 8500,
    date: "2025-09-25",
    status: "Rejected",
    description: "Registration fee for tech conference - budget exceeded"
  },
  {
    id: 6,
    title: "Taxi Fare",
    category: "Travel",
    amount: 350,
    date: "2025-10-04",
    status: "Approved",
    description: "Taxi from airport to office after business trip"
  }
];

// Expense categories for dropdown
export const expenseCategories = [
  "Travel",
  "Food", 
  "Stationery",
  "Software",
  "Training",
  "Equipment",
  "Marketing",
  "Utilities",
  "Other"
];

// Expense status options
export const expenseStatuses = [
  "Draft",
  "Waiting Approval", 
  "Approved",
  "Rejected"
];

// Auto-approval logic simulation
export const determineStatus = (amount) => {
  if (amount <= 5000) {
    return "Approved";
  } else {
    return "Waiting Approval";
  }
};

// Generate unique ID for new expenses
export const generateExpenseId = () => {
  return Date.now() + Math.floor(Math.random() * 1000);
};