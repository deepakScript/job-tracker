import mongoose from "mongoose";

const MONGODB_URI = "mongodb+srv://deepakchhantyal2077_db_user:cULoHBcWOwu6OtRw@cluster0.vb8v4jm.mongodb.net";

async function clean() {
  await mongoose.connect(MONGODB_URI);
  await mongoose.connection.db.collection("jobapplications").deleteMany({
    company: { $in: ["Acme Innovations", "Old Company (Rejected)", "Test Corp (Rejected)", "Acme Labs (Interviewing)", "Acme Labs"] }
  });
  console.log("Cleaned up test documents.");
  process.exit(0);
}

clean();
