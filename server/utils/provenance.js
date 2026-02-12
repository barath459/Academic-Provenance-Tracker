import ProvenanceLog from '../models/ProvenanceLog.js';

/**
 * Create a single provenance log entry for a field change
 */
export const logProvenance = async (studentId, fieldModified, oldValue, newValue, modifiedBy) => {
  await ProvenanceLog.create({
    studentId,
    fieldModified,
    oldValue,
    newValue,
    modifiedBy,
  });
};

/**
 * Log multiple field changes for a student update in one go
 */
export const logProvenanceBulk = async (studentId, changes, modifiedBy) => {
  const entries = Object.entries(changes).map(([field, { oldVal, newVal }]) => ({
    studentId,
    fieldModified: field,
    oldValue: oldVal,
    newValue: newVal,
    modifiedBy,
  }));
  if (entries.length > 0) {
    await ProvenanceLog.insertMany(entries);
  }
};
