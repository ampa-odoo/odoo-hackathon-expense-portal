// import React, { useState, useMemo } from 'react';
// import {
//   Typography,
//   Grid,
//   TextField,
//   MenuItem,
//   Avatar,
//   Table,
//   TableHead,
//   TableBody,
//   TableRow,
//   TableCell,
//   TableContainer,
//   LinearProgress,
// } from '@mui/material';
// import {
//   TrendingUp as TrendingUpIcon,
//   TrendingDown as TrendingDownIcon,
//   AttachMoney as MoneyIcon,
//   Receipt as ReceiptIcon,
//   Person as PersonIcon,
//   Category as CategoryIcon,
// } from '@mui/icons-material';
// import { useExpense } from '../../hooks/useExpense';
// import { formatCurrency } from '../../utils/currencyUtils';
// import ExpenseLayout from '../../components/ExpenseLayout';

// // Color palette for charts
// const COLORS = ['#4f46e5', '#16a34a', '#f59e0b', '#dc2626', '#7c3aed', '#0288d1', '#d97706', '#991b1b'];

// /**
//  * ReportsDashboard Component
//  * Analytics dashboard with comprehensive expense reporting and visualizations
//  */
// const ReportsDashboard = () => {
//   const { expenses, loading } = useExpense();
//   const [dateRange, setDateRange] = useState('30'); // days
//   const [selectedEmployee, setSelectedEmployee] = useState('all');
//   const [selectedCategory, setSelectedCategory] = useState('all');

//   // Filter expenses based on selected criteria
//   const filteredExpenses = useMemo(() => {
//     let filtered = [...expenses];
//     const now = new Date();
//     const daysAgo = new Date(now - parseInt(dateRange) * 24 * 60 * 60 * 1000);

//     filtered = filtered.filter((expense) => new Date(expense.date) >= daysAgo);
//     if (selectedEmployee !== 'all') {
//       filtered = filtered.filter((expense) => expense.employee === selectedEmployee);
//     }
//     if (selectedCategory !== 'all') {
//       filtered = filtered.filter((expense) => expense.category === selectedCategory);
//     }
//     return filtered;
//   }, [expenses, dateRange, selectedEmployee, selectedCategory]);

//   // Calculate comprehensive statistics
//   const stats = useMemo(() => {
//     const total = filteredExpenses.length;
//     const totalAmount = filteredExpenses.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0);
//     const approved = filteredExpenses.filter((e) => e.status === 'Approved');
//     const pending = filteredExpenses.filter((e) => e.status === 'Waiting Approval');
//     const rejected = filteredExpenses.filter((e) => e.status === 'Rejected');
//     const approvedAmount = approved.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0);
//     const pendingAmount = pending.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0);
//     const rejectedAmount = rejected.reduce((sum, e) => sum + (e.convertedAmount || e.amount), 0);
//     const avgAmount = total > 0 ? totalAmount / total : 0;
//     const avgProcessingTime = 3.2; // Mock average processing time in days
//     return {
//       total,
//       totalAmount,
//       approved: approved.length,
//       pending: pending.length,
//       rejected: rejected.length,
//       approvedAmount,
//       pendingAmount,
//       rejectedAmount,
//       avgAmount,
//       avgProcessingTime,
//       approvalRate: total > 0 ? (approved.length / total * 100).toFixed(1) : 0,
//     };
//   }, [filteredExpenses]);

//   // Prepare chart data
//   const chartData = useMemo(() => {
//     const monthlyData = {};
//     filteredExpenses.forEach((expense) => {
//       const month = new Date(expense.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
//       if (!monthlyData[month]) {
//         monthlyData[month] = { month, amount: 0, count: 0, approved: 0, rejected: 0 };
//       }
//       monthlyData[month].amount += expense.convertedAmount || expense.amount;
//       monthlyData[month].count += 1;
//       if (expense.status === 'Approved') monthlyData[month].approved += 1;
//       if (expense.status === 'Rejected') monthlyData[month].rejected += 1;
//     });
//     const monthlyTrend = Object.values(monthlyData).sort(
//       (a, b) => new Date(a.month) - new Date(b.month)
//     );

//     const categoryData = {};
//     filteredExpenses.forEach((expense) => {
//       if (!categoryData[expense.category]) {
//         categoryData[expense.category] = {
//           name: expense.category,
//           value: 0,
//           count: 0,
//           approved: 0,
//           pending: 0,
//           rejected: 0,
//         };
//       }
//       categoryData[expense.category].value += expense.convertedAmount || expense.amount;
//       categoryData[expense.category].count += 1;
//       if (expense.status === 'Approved') categoryData[expense.category].approved += 1;
//       if (expense.status === 'Waiting Approval') categoryData[expense.category].pending += 1;
//       if (expense.status === 'Rejected') categoryData[expense.category].rejected += 1;
//     });
//     const categoryBreakdown = Object.values(categoryData).sort((a, b) => b.value - a.value);

//     const statusData = [
//       { name: 'Approved', value: stats.approved, amount: stats.approvedAmount },
//       { name: 'Pending', value: stats.pending, amount: stats.pendingAmount },
//       { name: 'Rejected', value: stats.rejected, amount: stats.rejectedAmount },
//     ].filter((item) => item.value > 0);

//     const employeeData = {};
//     filteredExpenses.forEach((expense) => {
//       if (!employeeData[expense.employee]) {
//         employeeData[expense.employee] = {
//           name: expense.employee,
//           total: 0,
//           amount: 0,
//           approved: 0,
//           rejected: 0,
//         };
//       }
//       employeeData[expense.employee].total += 1;
//       employeeData[expense.employee].amount += expense.convertedAmount || expense.amount;
//       if (expense.status === 'Approved') employeeData[expense.employee].approved += 1;
//       if (expense.status === 'Rejected') employeeData[expense.employee].rejected += 1;
//     });
//     const employeePerformance = Object.values(employeeData)
//       .map((emp) => ({
//         ...emp,
//         approvalRate: emp.total > 0 ? (emp.approved / emp.total * 100).toFixed(1) : 0,
//       }))
//       .sort((a, b) => b.amount - a.amount);

//     return {
//       monthlyTrend,
//       categoryBreakdown,
//       statusData,
//       employeePerformance,
//     };
//   }, [filteredExpenses, stats]);

//   // Precompute chart data for JSON compatibility
//   const monthlyTrendLabels = chartData.monthlyTrend.map((item) => item.month);
//   const monthlyTrendAmounts = chartData.monthlyTrend.map((item) => item.amount);
//   const monthlyTrendCounts = chartData.monthlyTrend.map((item) => item.count);

//   const statusDataLabels = chartData.statusData.map((item) => item.name);
//   const statusDataValues = chartData.statusData.map((item) => item.value);
//   const statusDataColors = COLORS.slice(0, chartData.statusData.length);

//   const categoryBreakdownLabels = chartData.categoryBreakdown.map((item) => item.name);
//   const categoryBreakdownValues = chartData.categoryBreakdown.map((item) => item.value);

//   const employeePerformanceLabels = chartData.employeePerformance
//     .slice(0, 5)
//     .map((item) => item.name);
//   const employeePerformanceAmounts = chartData.employeePerformance
//     .slice(0, 5)
//     .map((item) => item.amount);
//   const employeePerformanceTotals = chartData.employeePerformance
//     .slice(0, 5)
//     .map((item) => item.total);

//   // Get unique values for filters
//   const employees = ['all', ...new Set(expenses.map((e) => e.employee))];
//   const categories = ['all', ...new Set(expenses.map((e) => e.category))];

//   if (loading) {
//     return (
//       <div className="min-h-screen bg-gray-100 flex items-center justify-center">
//         <div className="text-center">
//           <LinearProgress sx={{ '& .MuiLinearProgress-bar': { backgroundColor: '#4f46e5' } }} />
//           <p className="mt-4 text-lg text-gray-900">Loading analytics data...</p>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <ExpenseLayout>
//       <div className="min-h-screen bg-gray-100">
//         <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
//           {/* Header */}
//           <div className="mb-8">
//             <h1 className="text-3xl font-bold text-gray-900">Expense Analytics</h1>
//             <p className="mt-2 text-sm text-gray-500">
//               Comprehensive insights and reporting for expense management
//             </p>
//           </div>

//           {/* Filters */}
//           <div className="bg-white rounded-xl shadow-md p-6 mb-8">
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <TextField
//                 fullWidth
//                 select
//                 label="Date Range"
//                 value={dateRange}
//                 onChange={(e) => setDateRange(e.target.value)}
//                 className="bg-gray-50 rounded-lg"
//                 sx={{
//                   '& .MuiOutlinedInput-root': {
//                     '& fieldset': { borderColor: 'gray.300' },
//                     '&:hover fieldset': { borderColor: 'gray.500' },
//                     '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
//                   },
//                 }}
//               >
//                 <MenuItem value="7">Last 7 days</MenuItem>
//                 <MenuItem value="30">Last 30 days</MenuItem>
//                 <MenuItem value="90">Last 3 months</MenuItem>
//                 <MenuItem value="180">Last 6 months</MenuItem>
//                 <MenuItem value="365">Last year</MenuItem>
//               </TextField>
//               <TextField
//                 fullWidth
//                 select
//                 label="Employee"
//                 value={selectedEmployee}
//                 onChange={(e) => setSelectedEmployee(e.target.value)}
//                 className="bg-gray-50 rounded-lg"
//                 sx={{
//                   '& .MuiOutlinedInput-root': {
//                     '& fieldset': { borderColor: 'gray.300' },
//                     '&:hover fieldset': { borderColor: 'gray.500' },
//                     '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
//                   },
//                 }}
//               >
//                 {employees.map((employee) => (
//                   <MenuItem key={employee} value={employee}>
//                     {employee === 'all' ? 'All Employees' : employee}
//                   </MenuItem>
//                 ))}
//               </TextField>
//               <TextField
//                 fullWidth
//                 select
//                 label="Category"
//                 value={selectedCategory}
//                 onChange={(e) => setSelectedCategory(e.target.value)}
//                 className="bg-gray-50 rounded-lg"
//                 sx={{
//                   '& .MuiOutlinedInput-root': {
//                     '& fieldset': { borderColor: 'gray.300' },
//                     '&:hover fieldset': { borderColor: 'gray.500' },
//                     '&.Mui-focused fieldset': { borderColor: 'indigo.600' },
//                   },
//                 }}
//               >
//                 {categories.map((category) => (
//                   <MenuItem key={category} value={category}>
//                     {category === 'all' ? 'All Categories' : category}
//                   </MenuItem>
//                 ))}
//               </TextField>
//             </div>
//           </div>

//           {/* Key Metrics */}
//           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
//             <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
//               <Avatar className="bg-indigo-100 text-indigo-600 mr-4 w-12 h-12">
//                 <ReceiptIcon />
//               </Avatar>
//               <div>
//                 <p className="text-sm text-gray-500">Total Expenses</p>
//                 <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
//               </div>
//             </div>
//             <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
//               <Avatar className="bg-blue-100 text-blue-600 mr-4 w-12 h-12">
//                 <MoneyIcon />
//               </Avatar>
//               <div>
//                 <p className="text-sm text-gray-500">Total Amount</p>
//                 <p className="text-2xl font-bold text-gray-900">
//                   {formatCurrency(stats.totalAmount, 'INR')}
//                 </p>
//               </div>
//             </div>
//             <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
//               <Avatar className="bg-green-100 text-green-600 mr-4 w-12 h-12">
//                 <TrendingUpIcon />
//               </Avatar>
//               <div>
//                 <p className="text-sm text-gray-500">Approval Rate</p>
//                 <p className="text-2xl font-bold text-green-600">{stats.approvalRate}%</p>
//               </div>
//             </div>
//             <div className="bg-white rounded-xl shadow-md p-6 flex items-center">
//               <Avatar className="bg-yellow-100 text-yellow-600 mr-4 w-12 h-12">
//                 <TrendingDownIcon />
//               </Avatar>
//               <div>
//                 <p className="text-sm text-gray-500">Avg Processing Time</p>
//                 <p className="text-2xl font-bold text-gray-900">{stats.avgProcessingTime} days</p>
//               </div>
//             </div>
//           </div>

//           {/* Charts Row 1 */}
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
//             {/* Monthly Trend */}
//             <div className="bg-white rounded-xl shadow-md p-6 lg:col-span-2">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Expense Trend</h3>
//               <div className="h-[300px]">

//                 {
//                   "type": "line",
//                   "data": {
//                     "labels": ${JSON.stringify(monthlyTrendLabels)},
//                     "datasets": [
//                       {
//                         "label": "Amount (INR)",
//                         "data": ${JSON.stringify(monthlyTrendAmounts)},
//                         "borderColor": "#4f46e5",
//                         "backgroundColor": "#4f46e5",
//                         "fill": true,
//                         "tension": 0.4
//                       },
//                       {
//                         "label": "Count",
//                         "data": ${JSON.stringify(monthlyTrendCounts)},
//                         "borderColor": "#16a34a",
//                         "backgroundColor": "#16a34a",
//                         "fill": true,
//                         "tension": 0.4
//                       }
//                     ]
//                   },
//                   "options": {
//                     "responsive": true,
//                     "maintainAspectRatio": false,
//                     "scales": {
//                       "x": {
//                         "grid": { "display": false }
//                       },
//                       "y": {
//                         "beginAtZero": true,
//                         "grid": { "borderDash": [3, 3] }
//                       }
//                     },
//                     "plugins": {
//                       "legend": { "position": "top" },
//                       "tooltip": {
//                         "callbacks": {
//                           "label": "function(context) { let label = context.dataset.label || ''; if (label === 'Amount (INR)') { return `${label}: ₹${context.parsed.y.toLocaleString('en-IN')}`; } return `${label}: ${context.parsed.y}`; }"
//                         }
//                       }
//                     }
//                   }
//                 }
//                 ```
//               </div>
//             </div>

//             {/* Status Distribution */}
//             <div className="bg-white rounded-xl shadow-md p-6">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Distribution</h3>
//               <div className="h-[300px]">
//                 ```chartjs
//                 {
//                   "type": "pie",
//                   "data": {
//                     "labels": ${JSON.stringify(statusDataLabels)},
//                     "datasets": [
//                       {
//                         "data": ${JSON.stringify(statusDataValues)},
//                         "backgroundColor": ${JSON.stringify(statusDataColors)},
//                         "borderColor": ["#ffffff"],
//                         "borderWidth": 2
//                       }
//                     ]
//                   },
//                   "options": {
//                     "responsive": true,
//                     "maintainAspectRatio": false,
//                     "plugins": {
//                       "legend": { "position": "top" },
//                       "tooltip": {
//                         "callbacks": {
//                           "label": "function(context) { let label = context.label || ''; let value = context.parsed || 0; let total = context.dataset.data.reduce((a, b) => a + b, 0); let percentage = ((value / total) * 100).toFixed(1); return `${label}: ${value} (${percentage}%)`; }"
//                         }
//                       }
//                     }
//                   }
//                 }
//                 ```
//               </div>
//             </div>
//           </div>

//           {/* Charts Row 2 */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
//             {/* Category Breakdown */}
//             <div className="bg-white rounded-xl shadow-md p-6">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Expense by Category</h3>
//               <div className="h-[300px]">
//                 ```chartjs
//                 {
//                   "type": "bar",
//                   "data": {
//                     "labels": ${JSON.stringify(categoryBreakdownLabels)},
//                     "datasets": [
//                       {
//                         "label": "Amount (INR)",
//                         "data": ${JSON.stringify(categoryBreakdownValues)},
//                         "backgroundColor": "#4f46e5",
//                         "borderColor": "#4f46e5",
//                         "borderWidth": 1
//                       }
//                     ]
//                   },
//                   "options": {
//                     "responsive": true,
//                     "maintainAspectRatio": false,
//                     "scales": {
//                       "x": {
//                         "grid": { "display": false }
//                       },
//                       "y": {
//                         "beginAtZero": true,
//                         "grid": { "borderDash": [3, 3] }
//                       }
//                     },
//                     "plugins": {
//                       "legend": { "display": false },
//                       "tooltip": {
//                         "callbacks": {
//                           "label": "function(context) { return `Amount: ₹${context.parsed.y.toLocaleString('en-IN')}`; }"
//                         }
//                       }
//                     }
//                   }
//                 }
//                 ```
//               </div>
//             </div>

//             {/* Employee Performance */}
//             <div className="bg-white rounded-xl shadow-md p-6">
//               <h3 className="text-lg font-semibold text-gray-900 mb-4">Employee Expense Summary</h3>
//               <div className="h-[300px]">
//                 ```chartjs
//                 {
//                   "type": "bar",
//                   "data": {
//                     "labels": ${JSON.stringify(employeePerformanceLabels)},
//                     "datasets": [
//                       {
//                         "label": "Amount (INR)",
//                         "data": ${JSON.stringify(employeePerformanceAmounts)},
//                         "backgroundColor": "#4f46e5",
//                         "borderColor": "#4f46e5",
//                         "borderWidth": 1
//                       },
//                       {
//                         "label": "Count",
//                         "data": ${JSON.stringify(employeePerformanceTotals)},
//                         "backgroundColor": "#16a34a",
//                         "borderColor": "#16a34a",
//                         "borderWidth": 1
//                       }
//                     ]
//                   },
//                   "options": {
//                     "responsive": true,
//                     "maintainAspectRatio": false,
//                     "scales": {
//                       "x": {
//                         "grid": { "display": false }
//                       },
//                       "y": {
//                         "beginAtZero": true,
//                         "grid": { "borderDash": [3, 3] }
//                       }
//                     },
//                     "plugins": {
//                       "legend": { "position": "top" },
//                       "tooltip": {
//                         "callbacks": {
//                           "label": "function(context) { let label = context.dataset.label || ''; if (label === 'Amount (INR)') { return `${label}: ₹${context.parsed.y.toLocaleString('en-IN')}`; } return `${label}: ${context.parsed.y}`; }"
//                         }
//                       }
//                     }
//                   }
//                 }
//                 ```
//               </div>
//             </div>
//           </div>

//           {/* Detailed Tables */}
//           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//             {/* Category Details */}
//             <div className="bg-white rounded-xl shadow-md">
//               <h3 className="text-lg font-semibold text-gray-900 p-6">Category Analysis</h3>
//               <TableContainer>
//                 <Table size="small">
//                   <TableHead>
//                     <TableRow>
//                       <TableCell className="text-sm font-semibold text-gray-900">Category</TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Count
//                       </TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Amount
//                       </TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Avg
//                       </TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {chartData.categoryBreakdown.map((category, index) => (
//                       <TableRow key={category.name} className="hover:bg-gray-50 transition-colors duration-200">
//                         <TableCell>
//                           <div className="flex items-center">
//                             <Avatar
//                               className="mr-3 w-6 h-6"
//                               sx={{ backgroundColor: COLORS[index % COLORS.length] }}
//                             >
//                               <CategoryIcon fontSize="small" />
//                             </Avatar>
//                             <p className="text-sm text-gray-900">{category.name}</p>
//                           </TableCell>
//                           <TableCell align="right">
//                             <p className="text-sm text-gray-900">{category.count}</p>
//                           </TableCell>
//                           <TableCell align="right">
//                             <p className="text-sm text-gray-900">{formatCurrency(category.value, 'INR')}</p>
//                           </TableCell>
//                           <TableCell align="right">
//                             <p className="text-sm text-gray-900">
//                               {formatCurrency(category.value / category.count, 'INR')}
//                             </p>
//                           </TableCell>
//                         </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </TableContainer>
//             </div>

//             {/* Employee Performance Table */}
//             <div className="bg-white rounded-xl shadow-md">
//               <h3 className="text-lg font-semibold text-gray-900 p-6">Employee Performance</h3>
//               <TableContainer>
//                 <Table size="small">
//                   <TableHead>
//                     <TableRow>
//                       <TableCell className="text-sm font-semibold text-gray-900">Employee</TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Expenses
//                       </TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Amount
//                       </TableCell>
//                       <TableCell className="text-sm font-semibold text-gray-900" align="right">
//                         Approval Rate
//                       </TableCell>
//                     </TableRow>
//                   </TableHead>
//                   <TableBody>
//                     {chartData.employeePerformance.map((employee) => (
//                       <TableRow key={employee.name} className="hover:bg-gray-50 transition-colors duration-200">
//                         <TableCell>
//                           <div className="flex items-center">
//                             <Avatar className="bg-indigo-100 text-indigo-600 mr-3 w-6 h-6">
//                               <PersonIcon fontSize="small" />
//                             </Avatar>
//                             <p className="text-sm text-gray-900">{employee.name}</p>
//                           </div>
//                         </TableCell>
//                         <TableCell align="right">
//                           <p className="text-sm text-gray-900">{employee.total}</p>
//                         </TableCell>
//                         <TableCell align="right">
//                           <p className="text-sm text-gray-900">{formatCurrency(employee.amount, 'INR')}</p>
//                         </TableCell>
//                         <TableCell align="right">
//                           <span
//                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                               employee.approvalRate > 80
//                                 ? 'bg-green-100 text-green-800'
//                                 : employee.approvalRate > 60
//                                 ? 'bg-yellow-100 text-yellow-800'
//                                 : 'bg-red-100 text-red-800'
//                             }`}
//                           >
//                             {employee.approvalRate}%
//                           </span>
//                         </TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               </TableContainer>
//             </div>
//           </div>
//         </div>
//       </div>
//     </ExpenseLayout>
//   );
// };

// export default ReportsDashboard;