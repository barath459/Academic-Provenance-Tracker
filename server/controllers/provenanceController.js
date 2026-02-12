import ProvenanceLog from '../models/ProvenanceLog.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import Student from '../models/Student.js';

/**
 * GET /api/provenance/:studentId - Full audit history for a student (Admin, Management only)
 */
export const getProvenanceByStudent = asyncHandler(async (req, res) => {
  const { studentId } = req.params;
  const student = await Student.findById(studentId);
  if (!student) {
    throw new ApiError(404, 'Student not found.');
  }
  const logs = await ProvenanceLog.find({ studentId })
    .populate('modifiedBy', 'name email role')
    .sort({ timestamp: -1 })
    .lean();
  res.status(200).json({
    success: true,
    data: { student: { id: student._id, name: student.name, rollNumber: student.rollNumber }, logs },
  });
});
