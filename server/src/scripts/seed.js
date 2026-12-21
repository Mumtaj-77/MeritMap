require('dotenv').config();

const mongoose = require('mongoose');
const Scholarship = require('../models/Scholarship');

const scholarships = [
  {
    title: 'Central Sector Scheme of Scholarship for College and University Students',
    provider: 'Ministry of Education, Government of India',
    description: 'Merit-based support for students from families with limited annual income.',
    amount: 12000,
    category: 'Merit',
    deadline: new Date('2027-10-31T23:59:59.000Z'),
    applicationUrl: 'https://scholarships.gov.in/',
    rules: [
      { field: 'annualFamilyIncome', operator: 'lte', value: 450000, label: 'Annual family income at most INR 4.5 lakh' },
      { field: 'class12Percentage', operator: 'gte', value: 80, label: 'Class 12 score at least 80%' },
      { field: 'citizenship', operator: 'eq', value: 'Indian', label: 'Indian citizenship' },
    ],
  },
  {
    title: 'INSPIRE Scholarship for Higher Education (SHE)',
    provider: 'Department of Science and Technology, Government of India',
    description: 'Scholarship for students pursuing eligible undergraduate science degrees.',
    amount: 80000,
    category: 'Science',
    deadline: new Date('2027-11-30T23:59:59.000Z'),
    applicationUrl: 'https://online-inspire.gov.in/',
    rules: [
      { field: 'class12Percentage', operator: 'gte', value: 85, label: 'Class 12 score at least 85%' },
      { field: 'course', operator: 'in', value: ['BSc Physics', 'BSc Chemistry', 'BSc Mathematics', 'BS Natural Sciences'], label: 'Eligible science degree' },
      { field: 'citizenship', operator: 'eq', value: 'Indian', label: 'Indian citizenship' },
    ],
  },
  {
    title: 'AICTE Pragati Scholarship for Girl Students',
    provider: 'All India Council for Technical Education',
    description: 'Financial assistance for eligible girl students enrolled in technical diploma or degree courses.',
    amount: 50000,
    category: 'Women in STEM',
    deadline: new Date('2027-12-15T23:59:59.000Z'),
    applicationUrl: 'https://www.aicte-india.org/schemes/students-development-schemes',
    rules: [
      { field: 'gender', operator: 'eq', value: 'Female', label: 'Applicant is a girl student' },
      { field: 'annualFamilyIncome', operator: 'lte', value: 800000, label: 'Annual family income at most INR 8 lakh' },
      { field: 'courseLevel', operator: 'in', value: ['Diploma', 'Undergraduate'], label: 'Eligible technical course level' },
    ],
  },
  {
    title: 'AICTE Saksham Scholarship for Students with Disabilities',
    provider: 'All India Council for Technical Education',
    description: 'Support for students with disabilities studying an AICTE-approved technical course.',
    amount: 50000,
    category: 'Disability Support',
    deadline: new Date('2027-12-15T23:59:59.000Z'),
    applicationUrl: 'https://www.aicte-india.org/schemes/students-development-schemes',
    rules: [
      { field: 'disabilityPercentage', operator: 'gte', value: 40, label: 'Disability benchmark of at least 40%' },
      { field: 'annualFamilyIncome', operator: 'lte', value: 800000, label: 'Annual family income at most INR 8 lakh' },
      { field: 'courseLevel', operator: 'in', value: ['Diploma', 'Undergraduate'], label: 'Eligible technical course level' },
    ],
  },
  {
    title: 'Post Matric Scholarship for Scheduled Caste Students',
    provider: 'Ministry of Social Justice and Empowerment, Government of India',
    description: 'Post-matric support for eligible Scheduled Caste students continuing their education.',
    amount: 20000,
    category: 'Post-Matric',
    deadline: new Date('2027-09-30T23:59:59.000Z'),
    applicationUrl: 'https://scholarships.gov.in/',
    rules: [
      { field: 'category', operator: 'eq', value: 'SC', label: 'Scheduled Caste category' },
      { field: 'annualFamilyIncome', operator: 'lte', value: 250000, label: 'Annual family income at most INR 2.5 lakh' },
      { field: 'citizenship', operator: 'eq', value: 'Indian', label: 'Indian citizenship' },
    ],
  },
  {
    title: 'HDFC Bank Parivartan ECSS Scholarship',
    provider: 'HDFC Bank',
    description: 'Need-based assistance for school, undergraduate, and postgraduate students facing financial hardship.',
    amount: 75000,
    category: 'Need-Based',
    deadline: new Date('2027-10-15T23:59:59.000Z'),
    applicationUrl: 'https://www.hdfcbank.com/personal/about-us/corporate-social-responsibility/parivartan',
    rules: [
      { field: 'annualFamilyIncome', operator: 'lte', value: 250000, label: 'Annual family income at most INR 2.5 lakh' },
      { field: 'undergraduatePercentage', operator: 'gte', value: 55, label: 'Undergraduate percentage at least 55%' },
      { field: 'courseLevel', operator: 'notIn', value: ['Doctoral'], label: 'Applicant is not in a doctoral programme' },
    ],
  },
  {
    title: 'Reliance Foundation Undergraduate Scholarship',
    provider: 'Reliance Foundation',
    description: 'Merit-cum-means support for first-year undergraduate students across disciplines.',
    amount: 200000,
    category: 'Undergraduate',
    deadline: new Date('2027-10-10T23:59:59.000Z'),
    applicationUrl: 'https://www.scholarships.reliancefoundation.org/',
    rules: [
      { field: 'courseLevel', operator: 'eq', value: 'Undergraduate', label: 'First-year undergraduate student' },
      { field: 'class12Percentage', operator: 'gte', value: 60, label: 'Class 12 score at least 60%' },
      { field: 'annualFamilyIncome', operator: 'lte', value: 1500000, label: 'Annual family income at most INR 15 lakh' },
    ],
  },
  {
    title: 'Tata Capital Pankh Scholarship Programme',
    provider: 'Tata Capital Limited',
    description: 'Education assistance for students from low-income households in school and higher education.',
    amount: 100000,
    category: 'Need-Based',
    deadline: new Date('2027-11-15T23:59:59.000Z'),
    applicationUrl: 'https://www.tatacapital.com/corporate-social-responsibility.html',
    rules: [
      { field: 'annualFamilyIncome', operator: 'lte', value: 250000, label: 'Annual family income at most INR 2.5 lakh' },
      { field: 'undergraduatePercentage', operator: 'gte', value: 60, label: 'Undergraduate percentage at least 60%' },
      { field: 'citizenship', operator: 'eq', value: 'Indian', label: 'Indian citizenship' },
    ],
  },
  {
    title: 'National Means-cum-Merit Scholarship Scheme',
    provider: 'Department of School Education and Literacy, Government of India',
    description: 'Support to meritorious students from economically weaker sections to continue secondary education.',
    amount: 12000,
    category: 'School Education',
    deadline: new Date('2027-08-31T23:59:59.000Z'),
    applicationUrl: 'https://scholarships.gov.in/',
    rules: [
      { field: 'annualFamilyIncome', operator: 'lte', value: 350000, label: 'Annual family income at most INR 3.5 lakh' },
      { field: 'class10Percentage', operator: 'gte', value: 55, label: 'Class 10 score at least 55%' },
      { field: 'schoolType', operator: 'notIn', value: ['PrivateUnaided', 'Residential'], label: 'School type is eligible' },
    ],
  },
];

async function seedScholarships() {
  await mongoose.connect(process.env.MONGODB_URI);

  for (const scholarship of scholarships) {
    await Scholarship.updateOne(
      { title: scholarship.title },
      { $set: { ...scholarship, isActive: true } },
      { upsert: true, runValidators: true },
    );
  }

  console.log(`Seeded ${scholarships.length} scholarships.`);
}

seedScholarships()
  .catch((error) => {
    console.error('Failed to seed scholarships:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
