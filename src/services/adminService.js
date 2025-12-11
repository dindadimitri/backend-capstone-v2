const { supabase } = require("../config/supabaseClient");

/**
 * Get all batches
 * @returns {Promise<array>} batches
 */
async function getAllBatches() {
  const { data: batches, error } = await supabase
    .from("batches")
    .select("id, name, start_date, end_date")
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Fetch Batches Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch batches." };
  }

  return batches || [];
}

/**
 * Get batch details
 * @param {string} batchId
 * @returns {Promise<object>} batch
 */
async function getBatchDetails(batchId) {
  const { data: batch, error } = await supabase
    .from("batches")
    .select("id, name, start_date, end_date")
    .eq("id", batchId)
    .single();

  if (error) {
    throw { code: "NOT_FOUND", message: "Batch not found." };
  }

  return batch;
}

/**
 * Get batch information
 * @param {string} batchId
 * @returns {Promise<array>} information
 */
async function getBatchInformation(batchId) {
  const { data: info, error } = await supabase
    .from("capstone_information")
    .select("id, title, content, created_at, updated_at")
    .eq("batch_id", batchId);

  if (error) {
    console.error("Fetch Information Error:", error);
    throw { code: "DB_ERROR", message: "Failed to fetch information." };
  }

  return info || [];
}

module.exports = {
  getAllBatches,
  getBatchDetails,
  getBatchInformation,
};
