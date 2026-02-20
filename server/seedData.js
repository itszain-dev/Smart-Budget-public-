const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Import Models
const User = require('./models/User');
const Category = require('./models/Category');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');

// Configuration
const TEXT_USER_EMAIL = 'zain@gmail.com';
const MONTHS_TO_SEED = 6;

// Categories to create (excluding system categories: Salary, Bills, Entertainment, Food, Healthcare, Rent, Shopping, Transport)
const CATEGORIES_DATA = [
    { name: 'Freelancing', type: 'income', icon: 'FaLaptopCode', color: '#3B82F6' },
    { name: 'Investment', type: 'income', icon: 'FaChartLine', color: '#8B5CF6' },
    { name: 'Utilities', type: 'expense', icon: 'FaBolt', color: '#6366F1' },
    { name: 'Education', type: 'expense', icon: 'FaGraduationCap', color: '#0EA5E9' },
    { name: 'Travel', type: 'expense', icon: 'FaPlane', color: '#8B5CF6' },
    { name: 'Groceries', type: 'expense', icon: 'FaShoppingCart', color: '#10B981' },
    { name: 'Clothing', type: 'expense', icon: 'FaTshirt', color: '#F472B6' },
    { name: 'Insurance', type: 'expense', icon: 'FaShieldAlt', color: '#6B7280' },
    { name: 'Household', type: 'expense', icon: 'FaHome', color: '#8B5CF6' }
];

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/smart-budget');
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    } catch (err) {
        console.error(`❌ Error: ${err.message}`);
        process.exit(1);
    }
};

const getRandomDateInMonth = (year, month, maxDate = null) => {
    const date = new Date(year, month);
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
    // Use the provided maxDate if it belongs to the same month and is earlier than the end of month
    let lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);

    if (maxDate && maxDate < lastDay) {
        lastDay = maxDate;
    }

    // If maxDate is before firstDay (e.g. today is 1st of month), return null or handle gracefully
    if (lastDay < firstDay) return null;

    const timestamp = firstDay.getTime() + Math.random() * (lastDay.getTime() - firstDay.getTime());
    return new Date(timestamp);
};

// Updated to return integers
const getRandomAmount = (min, max) => {
    return Math.floor(Math.random() * (max - min) + min);
};

const seed = async () => {
    await connectDB();

    try {
        console.log(`🚀 Starting data seeding for ${TEXT_USER_EMAIL}...`);

        // 1. Get User (Strict Check)
        const user = await User.findOne({ email: TEXT_USER_EMAIL });
        if (!user) {
            console.warn(`⚠️ User ${TEXT_USER_EMAIL} not found! Please create the user first.`);
            process.exit(1);
        }
        console.log('✅ User found, proceeding...');

        // 1.5 Clear Existing Data (But keep User and Categories)
        console.log('🧹 Clearing existing transactions, budgets, and goals...');
        await Transaction.deleteMany({ userId: user._id });
        await Budget.deleteMany({ userId: user._id });
        await Goal.deleteMany({ userId: user._id });
        // Note: WE DO NOT DELETE CATEGORIES to preserve System categories and structure
        console.log('✅ Existing data cleared');

        // 2. Manage Categories
        console.log('📂 Syncing categories...');
        const categoryMap = {}; // name -> _id

        // Fetch ALL existing categories for this user first
        const existingCategories = await Category.find({ userId: user._id });
        existingCategories.forEach(cat => {
            categoryMap[cat.name] = cat;
        });

        // Create new categories if they don't exist
        for (const catData of CATEGORIES_DATA) {
            if (!categoryMap[catData.name]) {
                const category = await Category.create({
                    userId: user._id,
                    ...catData,
                    monthlyBudget: catData.type === 'expense' ? getRandomAmount(5000, 50000) : null
                });
                categoryMap[category.name] = category;
                console.log(`   + Created category: ${catData.name}`);
            }
        }
        console.log(`✅ Categories synced`);

        // 3. Generate Time-based Data
        const today = new Date();
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        // Set yesterday to end of day to be safe, or just use as boundary
        yesterday.setHours(23, 59, 59, 999);

        const transactionsToInsert = [];
        const budgetsToInsert = [];

        // Identify all available income and expense categories (System + Custom)
        const allCategories = Object.values(categoryMap);
        // exclude 'Other' if present to avoid generic "Payment for Other"
        const expenseCategories = allCategories.filter(c =>
            (c.type === 'expense' || c.type === 'both') && c.name !== 'Other'
        );
        // We really need 'Salary' specifically for salary transactions
        const salaryCategory = categoryMap['Salary'] || categoryMap['Income'] || Object.values(categoryMap).find(c => c.type === 'income');

        if (!salaryCategory) {
            console.warn('⚠️ No Salary/Income category found! Salary transactions might have incorrect category.');
        }

        for (let i = 0; i < MONTHS_TO_SEED; i++) {
            const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const period = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

            console.log(`📅 Processing ${period}...`);

            // --- Budgets ---
            // Overall monthly budget
            const existingOverallBudget = await Budget.findOne({ userId: user._id, period, scope: 'overall' });
            if (!existingOverallBudget) {
                budgetsToInsert.push({
                    userId: user._id,
                    period: period,
                    scope: 'overall',
                    amount: getRandomAmount(150000, 200000)
                });
            }

            // Category budgets (4-6 per month)
            // Shuffle expense categories to get random ones
            const shuffledCategories = expenseCategories.sort(() => 0.5 - Math.random());
            const budgetsCount = Math.floor(Math.random() * 3) + 4; // 4 to 6
            const selectedCategories = shuffledCategories.slice(0, budgetsCount);

            for (const cat of selectedCategories) {
                const existingCatBudget = await Budget.findOne({ userId: user._id, period, scope: 'category', categoryId: cat._id });
                if (!existingCatBudget) {
                    budgetsToInsert.push({
                        userId: user._id,
                        period: period,
                        scope: 'category',
                        categoryId: cat._id,
                        amount: getRandomAmount(5000, 30000)
                    });
                }
            }

            // --- Transactions ---

            // Determine date limit for this month
            // If it is the current month (i === 0), limit to yesterday.
            // Otherwise, limit is end of that month (handled by getRandomDateInMonth default).
            let maxDateForThisMonth = null;
            if (i === 0) {
                maxDateForThisMonth = yesterday;
            }

            // 1. Regular Salary (Income) - Start of month
            // Only add salary if "start of month" (e.g. 1st-5th) is within our allowed range (<= yesterday)
            // If today is the 2nd, yesterday was the 1st. 1+random(5) could be 1..5. We must ensure it's <= yesterday.
            if (salaryCategory) {
                const salaryDay = 1 + Math.floor(Math.random() * 5); // 1 to 5
                const salaryDate = new Date(date.getFullYear(), date.getMonth(), salaryDay);

                // Check valid date
                let isValidSalaryDate = true;
                if (maxDateForThisMonth && salaryDate > maxDateForThisMonth) {
                    isValidSalaryDate = false;
                }

                if (isValidSalaryDate) {
                    transactionsToInsert.push({
                        userId: user._id,
                        type: 'income',
                        amount: getRandomAmount(200000, 220000), // ~200k PKR Salary
                        categoryId: salaryCategory._id,
                        description: 'Monthly Salary',
                        timestamp: salaryDate
                    });
                }
            }

            // 2. Freelance/Investment (Occasional Income)
            if (Math.random() > 0.3) {
                const sideIncomeCats = allCategories.filter(c => ['Freelancing', 'Investment'].includes(c.name));
                if (sideIncomeCats.length > 0) {
                    const randomCat = sideIncomeCats[Math.floor(Math.random() * sideIncomeCats.length)];

                    const sideIncomeDate = getRandomDateInMonth(date.getFullYear(), date.getMonth(), maxDateForThisMonth);
                    if (sideIncomeDate) {
                        transactionsToInsert.push({
                            userId: user._id,
                            type: 'income',
                            amount: getRandomAmount(15000, 50000),
                            categoryId: randomCat._id,
                            description: 'Side Income',
                            timestamp: sideIncomeDate
                        });
                    }
                }
            }

            // 3. Expenses (High Volume)
            // Aim for 40-80 transactions per month
            const txCount = Math.floor(Math.random() * 40) + 40;

            for (let j = 0; j < txCount; j++) {
                if (expenseCategories.length === 0) break;
                const cat = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];

                // Weight amounts: mostly small, some big
                let amount;
                const rand = Math.random();
                if (rand > 0.95) amount = getRandomAmount(10000, 50000); // Big purchase
                else if (rand > 0.7) amount = getRandomAmount(2000, 10000); // Medium
                else amount = getRandomAmount(100, 2000); // Small

                const expenseDate = getRandomDateInMonth(date.getFullYear(), date.getMonth(), maxDateForThisMonth);

                if (expenseDate) {
                    transactionsToInsert.push({
                        userId: user._id,
                        type: 'expense',
                        amount: amount,
                        categoryId: cat._id,
                        description: `Payment for ${cat.name}`,
                        timestamp: expenseDate
                    });
                }
            }
        }

        // Batch Insert
        if (budgetsToInsert.length > 0) {
            console.log(`💰 Creating ${budgetsToInsert.length} budgets...`);
            await Budget.insertMany(budgetsToInsert);
        }

        if (transactionsToInsert.length > 0) {
            console.log(`💸 Creating ${transactionsToInsert.length} transactions...`);
            // Sort by date before inserting (optional, but nice)
            transactionsToInsert.sort((a, b) => b.timestamp - a.timestamp);
            await Transaction.insertMany(transactionsToInsert);
        }

        // 4. Goals (Fixed set)
        const goals = [
            { name: 'New Car', targetAmount: 3000000, savedAmount: 500000 },
            { name: 'Emergency Fund', targetAmount: 500000, savedAmount: 200000 },
            { name: 'Vacation', targetAmount: 200000, savedAmount: 50000 },
            { name: 'New Laptop', targetAmount: 400000, savedAmount: 400000, status: 'completed' } // Completed goal
        ];

        for (const goal of goals) {
            const existingGoal = await Goal.findOne({ userId: user._id, name: goal.name });
            if (!existingGoal) {
                await Goal.create({
                    userId: user._id,
                    ...goal
                });
            }
        }
        console.log(`🎯 Goals ensured`);

        console.log(`\n🎉 Data seeding completed successfully!`);
        process.exit(0);

    } catch (error) {
        console.error('❌ Seeding failed:', error);
        process.exit(1);
    }
};

seed();
