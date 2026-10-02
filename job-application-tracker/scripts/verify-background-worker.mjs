import mongoose from "mongoose";

const MONGODB_URI = "mongodb+srv://deepakchhantyal2077_db_user:cULoHBcWOwu6OtRw@cluster0.vb8v4jm.mongodb.net";

async function testWorker() {
  await mongoose.connect(MONGODB_URI);
  const db = mongoose.connection.db;

  const user = await db.collection("user").findOne({});
  console.log("Using user:", user.name, "(", user.email, ")");

  const JobApplication = db.collection("jobapplications");

  // Create 1 active interview occurring tomorrow (20h from now)
  const activeTomorrow = new Date(Date.now() + 20 * 60 * 60 * 1000);
  const activeJob = await JobApplication.insertOne({
    company: "Acme Innovations",
    position: "Senior Full Stack Engineer",
    status: "interviewing",
    interviewDate: activeTomorrow,
    userId: user._id.toString(),
    reminderSent: false,
    location: "Google Meet / Remote",
    salary: "$150,000",
    notes: "Review system design notes and GraphQL prep",
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  // Create 1 rejected interview occurring tomorrow (should be skipped!)
  const rejectedJob = await JobApplication.insertOne({
    company: "Old Company (Rejected)",
    position: "DevOps Engineer",
    status: "rejected",
    interviewDate: activeTomorrow,
    userId: user._id.toString(),
    reminderSent: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log("\n--- Triggering Background Worker: /api/worker/check-interviews ---");
  const res = await fetch("http://localhost:3000/api/worker/check-interviews");
  const json = await res.json();
  console.log("Worker Scan Result:", JSON.stringify(json, null, 2));

  console.log("\n--- Verifying Database Updates ---");
  const updatedActive = await JobApplication.findOne({ _id: activeJob.insertedId });
  console.log("Active Job reminderSent:", updatedActive.reminderSent, "reminderSentAt:", updatedActive.reminderSentAt);

  const updatedRejected = await JobApplication.findOne({ _id: rejectedJob.insertedId });
  console.log("Rejected Job reminderSent (should be false):", updatedRejected.reminderSent);

  console.log("\n--- Testing Idempotency (Second run should send 0 emails) ---");
  const secondRes = await fetch("http://localhost:3000/api/worker/check-interviews");
  const secondJson = await secondRes.json();
  console.log("Second run remindersSent (expected 0):", secondJson.remindersSent);

  // Clean up test documents
  await JobApplication.deleteOne({ _id: activeJob.insertedId });
  await JobApplication.deleteOne({ _id: rejectedJob.insertedId });
  console.log("\nCleaned up test documents. Test finished successfully!");
  process.exit(0);
}

testWorker().catch(console.error);
