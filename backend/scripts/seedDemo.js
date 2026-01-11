require('dotenv').config();
const connectDB = require('../config/database');
const Admin = require('../models/Admin');
const Notice = require('../models/Notice');
const Result = require('../models/Result');
const Faculty = require('../models/Faculty');
const Event = require('../models/Event');
const Gallery = require('../models/Gallery');

const sampleNotices = (adminId) => [
  {
    title: 'SEE Exam Routine Published',
    content: 'SEE examinations start from 2081-10-15. Download the routine.',
    category: 'exam',
    date: '2081-10-01',
    postedBy: adminId,
  },
  {
    title: 'Winter Break Notice',
    content: 'School will remain closed from 2081-09-15 to 2081-09-25.',
    category: 'holiday',
    date: '2081-09-05',
    postedBy: adminId,
  },
];

const sampleResults = (adminId) => [
  {
    title: 'SEE Results 2081',
    examType: 'SEE',
    year: '2081',
    program: 'General',
    statistics: { totalStudents: 150, passed: 143, passPercentage: 95.3, distinctions: 45, firstDivision: 60 },
    toppers: [{ name: 'Ram Sharma', gpa: 3.95, photo: '/uploads/results/ram.jpg' }],
    postedBy: adminId,
  },
  {
    title: '+2 Science Results 2081',
    examType: '+2',
    year: '2081',
    program: 'Science',
    statistics: { totalStudents: 80, passed: 76, passPercentage: 95, distinctions: 30, firstDivision: 35 },
    postedBy: adminId,
  },
];

const sampleFaculty = [
  { name: 'Dr. Krishna Prasad', designation: 'Principal', department: 'Administration', email: 'principal@school.edu' },
  { name: 'Sita Karki', designation: 'Math Teacher', department: 'Mathematics', email: 'sita@school.edu' },
  { name: 'Bikash Thapa', designation: 'Science Teacher', department: 'Science', email: 'bikash@school.edu' },
];

const sampleEvents = (adminId) => [
  {
    title: 'Annual Sports Day',
    description: 'Inter-house sports competition.',
    eventDate: '2081-11-20',
    eventType: 'sports',
    venue: 'School Ground',
    postedBy: adminId,
  },
  {
    title: 'Science Exhibition',
    description: 'Student science projects and demos.',
    eventDate: '2081-12-05',
    eventType: 'academic',
    venue: 'Main Hall',
    postedBy: adminId,
  },
];

const sampleGallery = [
  {
    title: 'Annual Day 2081',
    category: 'events',
    images: [{ url: '/uploads/gallery/annual-1.jpg', caption: 'Celebration' }],
  },
  {
    title: 'Campus Views',
    category: 'infrastructure',
    images: [{ url: '/uploads/gallery/campus.jpg', caption: 'School Buildings' }],
  },
];

async function seed() {
  await connectDB();
  let admin = await Admin.findOne({ username: 'admin' });
  if (!admin) {
    admin = await Admin.create({
      username: 'admin',
      email: 'admin@school.edu',
      password: 'ChangeMe123',
      role: 'super-admin',
    });
    console.log('Admin created: admin / ChangeMe123');
  }

  if ((await Notice.countDocuments()) === 0) {
    await Notice.insertMany(sampleNotices(admin._id));
    console.log('Notices seeded');
  }
  if ((await Result.countDocuments()) === 0) {
    await Result.insertMany(sampleResults(admin._id));
    console.log('Results seeded');
  }
  if ((await Faculty.countDocuments()) === 0) {
    await Faculty.insertMany(sampleFaculty);
    console.log('Faculty seeded');
  }
  if ((await Event.countDocuments()) === 0) {
    await Event.insertMany(sampleEvents(admin._id));
    console.log('Events seeded');
  }
  if ((await Gallery.countDocuments()) === 0) {
    await Gallery.insertMany(sampleGallery);
    console.log('Gallery seeded');
  }

  console.log('Seeding complete');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

