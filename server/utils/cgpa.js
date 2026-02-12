/**
 * Calculate CGPA from internal marks (simplified scale 0-10)
 * Can be replaced with institution-specific formula
 */
export const calculateCGPA = (internalMarks) => {
  if (internalMarks == null || internalMarks < 0) return 0;
  if (internalMarks >= 90) return 10;
  if (internalMarks >= 80) return 9;
  if (internalMarks >= 70) return 8;
  if (internalMarks >= 60) return 7;
  if (internalMarks >= 50) return 6;
  if (internalMarks >= 40) return 5;
  if (internalMarks >= 30) return 4;
  if (internalMarks >= 20) return 3;
  if (internalMarks >= 10) return 2;
  return 1;
};
