const mongoose = require('mongoose');
const User = require('./models/User');
const Category = require('./models/Category');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');
const Report = require('./models/Report');
const Notification = require('./models/Notification');
require('dotenv').config();

const clearDatabase = async () => {
  try {
    console.log('🗑️  Starting database cleanup...');

    // Connect to MongoDB
    const mongoURI = process.env.MONGO_URI || 'mongodb://localhost:27017/smart-budget';
    await mongoose.connect(mongoURI);
    console.log('✅ Connected to MongoDB');

    // Clear all data
    // Clear user-specific data (KEEP User and Categories)
    console.log('🗑️  Deleting transactions, budgets, goals, reports, notifications...');
    // await User.deleteMany({}); // Preserving Users
    // await Category.deleteMany({}); // Preserving Categories (System & User)
    await Transaction.deleteMany({});
    await Budget.deleteMany({});
    await Goal.deleteMany({});
    await Report.deleteMany({});
    await Notification.deleteMany({});

    console.log('✅ All data deleted successfully!');
    console.log('\n📊 Database is now empty');

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error clearing database:', error);
    process.exit(1);
  }
};

// Run the clear function
clearDatabase();
