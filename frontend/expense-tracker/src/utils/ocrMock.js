/**
 * Mock OCR functionality for receipt processing
 * Simulates extraction of expense data from receipt images
 */

/**
 * Mock OCR function that simulates extracting data from receipt images
 * @param {File} file - The uploaded receipt file
 * @returns {Promise<object>} Extracted expense data
 */
export async function mockOCR(file) {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Get file name to generate more realistic mock data
  const fileName = file?.name || 'receipt.jpg';
  
  // Mock data templates based on common receipt types
  const receiptTemplates = [
    {
      title: "Business Lunch",
      amount: 1200,
      category: "Food & Dining",
      description: "Team lunch at downtown restaurant",
      merchant: "Downtown Bistro",
      items: ["Chicken Caesar Salad", "Grilled Salmon", "Coffee"]
    },
    {
      title: "Taxi Ride",
      amount: 450,
      category: "Transportation",
      description: "Airport to hotel taxi fare",
      merchant: "City Cab Service",
      items: ["Taxi fare", "Tip"]
    },
    {
      title: "Office Supplies",
      amount: 2850,
      category: "Office Supplies",
      description: "Stationery and office equipment",
      merchant: "OfficeMax Store",
      items: ["Paper reams", "Printer cartridges", "Notebooks"]
    },
    {
      title: "Hotel Accommodation",
      amount: 12500,
      category: "Accommodation",
      description: "Business trip hotel stay",
      merchant: "Grand Plaza Hotel",
      items: ["Room charges", "Service charges", "Taxes"]
    },
    {
      title: "Conference Registration",
      amount: 8900,
      category: "Training & Development",
      description: "Annual tech conference registration",
      merchant: "TechConf 2025",
      items: ["Registration fee", "Workshop access"]
    },
    {
      title: "Client Dinner",
      amount: 3200,
      category: "Entertainment",
      description: "Client entertainment dinner",
      merchant: "Fine Dining Restaurant",
      items: ["Appetizers", "Main course", "Dessert", "Wine"]
    },
    {
      title: "Gas Station",
      amount: 750,
      category: "Fuel",
      description: "Vehicle fuel expenses",
      merchant: "Shell Gas Station",
      items: ["Premium gasoline"]
    },
    {
      title: "Internet Services",
      amount: 890,
      category: "Utilities",
      description: "Monthly internet charges",
      merchant: "FastNet Broadband",
      items: ["Internet plan", "Installation"]
    }
  ];
  
  // Select random template or generate based on filename
  let selectedTemplate;
  
  if (fileName.toLowerCase().includes('lunch') || fileName.toLowerCase().includes('food')) {
    selectedTemplate = receiptTemplates[0];
  } else if (fileName.toLowerCase().includes('taxi') || fileName.toLowerCase().includes('uber')) {
    selectedTemplate = receiptTemplates[1];
  } else if (fileName.toLowerCase().includes('hotel')) {
    selectedTemplate = receiptTemplates[3];
  } else {
    // Random selection for other files
    selectedTemplate = receiptTemplates[Math.floor(Math.random() * receiptTemplates.length)];
  }
  
  // Add some randomization to amounts and dates
  const randomVariation = 0.8 + (Math.random() * 0.4); // 0.8 to 1.2 multiplier
  const adjustedAmount = Math.round(selectedTemplate.amount * randomVariation);
  
  // Generate recent date within last 30 days
  const today = new Date();
  const daysAgo = Math.floor(Math.random() * 30);
  const receiptDate = new Date(today.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
  
  return {
    title: selectedTemplate.title,
    amount: adjustedAmount,
    date: receiptDate.toISOString().split('T')[0], // YYYY-MM-DD format
    category: selectedTemplate.category,
    description: selectedTemplate.description,
    merchant: selectedTemplate.merchant,
    items: selectedTemplate.items,
    currency: 'USD', // Default currency
    confidence: 0.85 + (Math.random() * 0.14), // 85-99% confidence
    extractedAt: new Date().toISOString(),
    ocrSource: 'MockOCR v1.0'
  };
}

/**
 * Simulate OCR processing with progress updates
 * @param {File} file - The uploaded receipt file
 * @param {Function} onProgress - Progress callback function
 * @returns {Promise<object>} Extracted expense data
 */
export async function mockOCRWithProgress(file, onProgress) {
  const stages = [
    { step: 'Uploading', progress: 20 },
    { step: 'Processing image', progress: 40 },
    { step: 'Extracting text', progress: 60 },
    { step: 'Analyzing content', progress: 80 },
    { step: 'Formatting results', progress: 100 }
  ];
  
  for (const stage of stages) {
    onProgress?.(stage);
    await new Promise(resolve => setTimeout(resolve, 400));
  }
  
  return await mockOCR(file);
}

/**
 * Validate if file is a supported receipt image
 * @param {File} file - File to validate
 * @returns {object} Validation result
 */
export function validateReceiptFile(file) {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const supportedTypes = [
    'image/jpeg',
    'image/jpg', 
    'image/png',
    'image/gif',
    'application/pdf'
  ];
  
  const errors = [];
  
  if (!file) {
    errors.push('No file provided');
  } else {
    if (file.size > maxSize) {
      errors.push('File size must be less than 10MB');
    }
    
    if (!supportedTypes.includes(file.type)) {
      errors.push('File must be an image (JPEG, PNG, GIF) or PDF');
    }
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    file: {
      name: file?.name,
      size: file?.size,
      type: file?.type
    }
  };
}

/**
 * Get OCR processing capabilities (mock)
 * @returns {object} OCR capabilities and limits
 */
export function getOCRCapabilities() {
  return {
    supportedFormats: ['JPEG', 'PNG', 'GIF', 'PDF'],
    maxFileSize: '10MB',
    maxMonthlyProcessing: 1000,
    averageProcessingTime: '2-3 seconds',
    accuracy: '85-99%',
    languages: ['English', 'Spanish', 'French', 'German'],
    extractedFields: [
      'Merchant name',
      'Total amount',
      'Date',
      'Items list',
      'Tax amount',
      'Payment method'
    ]
  };
}

/**
 * Simulate OCR error scenarios
 * @param {File} file - The uploaded file
 * @returns {Promise<object>} Error result
 */
export async function simulateOCRError(file) {
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  const errors = [
    {
      code: 'LOW_QUALITY',
      message: 'Image quality too low for accurate text extraction',
      suggestion: 'Please upload a clearer image with better lighting'
    },
    {
      code: 'UNSUPPORTED_FORMAT',
      message: 'Receipt format not recognized',
      suggestion: 'Try uploading a standard receipt format'
    },
    {
      code: 'PROCESSING_FAILED',
      message: 'Failed to process the receipt',
      suggestion: 'Please try again or contact support'
    }
  ];
  
  const randomError = errors[Math.floor(Math.random() * errors.length)];
  
  return {
    success: false,
    error: randomError,
    file: {
      name: file?.name,
      size: file?.size
    }
  };
}

export default {
  mockOCR,
  mockOCRWithProgress,
  validateReceiptFile,
  getOCRCapabilities,
  simulateOCRError
};