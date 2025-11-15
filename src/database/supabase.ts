import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://tbhnnpacxuicirvjxvzs.supabase.co";
const supabaseAnonKey = "sb_publishable_EXLO0KAl3N0EaTcZYa20LQ_XJOb0dn5";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Test database connection
export async function testConnection() {
  try {
    console.log("Testing Supabase connection...");

    const { data, error } = await supabase
      .from("test_table")
      .select("count")
      .limit(1);

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    console.log("Database connection successful!");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  }
}

// Insert test data
export async function insertTestData() {
  try {
    console.log("Inserting test data...");

    const { data, error } = await supabase
      .from("test_table")
      .insert([
        {
          name: "JobInsightAI Test " + Date.now(),
          description:
            "Database connection test at " + new Date().toISOString(),
        },
      ])
      .select();

    if (error) {
      console.error("Insert error:", error);
      throw error;
    }

    console.log("Test data inserted:", data);
    return data;
  } catch (error) {
    console.error("Insert failed:", error);
    return null;
  }
}

// Fetch test data
export async function fetchTestData() {
  try {
    console.log("Fetching test data...");

    const { data, error } = await supabase
      .from("test_table")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);

    if (error) {
      console.error("Fetch error:", error);
      throw error;
    }

    console.log("Data retrieved:", data);
    return data;
  } catch (error) {
    console.error("Fetch failed:", error);
    return [];
  }
}
