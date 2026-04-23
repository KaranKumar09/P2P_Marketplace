/**
 * Admin Privilege Setup Script
 * Run this script to give admin privileges to a user by email
 * 
 * Usage: node scripts/grantAdmin.js mehtasunilkumar69@gmail.com
 */

require('dotenv').config({ path: '.env.local' });
const { MongoClient } = require('mongodb');

const EMAIL = process.argv[2] || 'mehtasunilkumar69@gmail.com';
const MONGODB_URL = process.env.MONGODB_URL;
const MONGODB_NAME = process.env.MONGODB_NAME;

if (!MONGODB_URL || !MONGODB_NAME) {
  console.error('❌ Error: MONGODB_URL or MONGODB_NAME not set in .env.local');
  process.exit(1);
}

async function grantAdminPrivileges() {
  const client = new MongoClient(MONGODB_URL);

  try {
    console.log(`🔗 Connecting to MongoDB...`);
    await client.connect();
    console.log('✅ Connected to MongoDB');

    const db = client.db(MONGODB_NAME);
    const usersCollection = db.collection('users');

    // Check if user exists
    console.log(`🔍 Searching for user with email: ${EMAIL}`);
    const user = await usersCollection.findOne({ email: EMAIL });

    if (!user) {
      console.error(`❌ User with email "${EMAIL}" not found in database`);
      console.log('💡 Note: User must have logged in at least once with Google OAuth');
      process.exit(1);
    }

    console.log(`✅ Found user: ${user.name}`);

    // Update user to admin
    console.log(`🔄 Updating user to admin...`);
    const result = await usersCollection.updateOne(
      { email: EMAIL },
      {
        $set: {
          isAdmin: true,
          role: 'admin'
        }
      }
    );

    if (result.modifiedCount > 0) {
      console.log(`✅ SUCCESS! User "${user.name}" is now an ADMIN`);
      console.log(`\n📊 User Details:`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Status: Admin ✨`);
      console.log(`\n🔗 Access admin panel at: /admin`);
    } else {
      console.log(`⚠️  User was already an admin`);
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  } finally {
    await client.close();
    console.log('🔌 Database connection closed');
  }
}

grantAdminPrivileges();
