// MongoDB initialization script
db = db.getSiblingDB('aquahub');

// Create collections
db.createCollection('users');
db.createCollection('payments');
db.createCollection('transactions');
db.createCollection('announcements');

// Create indexes for better performance
db.users.createIndex({ "email": 1 }, { unique: true });
db.users.createIndex({ "location": "2dsphere" }); // Geospatial index for location queries
db.payments.createIndex({ "user": 1, "createdAt": -1 });
db.transactions.createIndex({ "user": 1, "createdAt": -1 });
db.announcements.createIndex({ "createdAt": -1 });

// Create admin user (change password in production)
db.users.insertOne({
  name: "Admin User",
  email: "admin@aquahub.com",
  password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password: password
  role: "admin",
  isVerified: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully!');
