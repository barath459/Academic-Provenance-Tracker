import Student from '../models/Student.js';
import { asyncHandler } from '../utils/asyncHandler.js';

/**
 * GET /api/reports/attendance - Attendance summary (aggregated)
 */
export const getAttendanceSummary = asyncHandler(async (req, res) => {
  const summary = await Student.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        avgAttendance: { $avg: '$attendance' },
        minAttendance: { $min: '$attendance' },
        maxAttendance: { $max: '$attendance' },
      },
    },
  ]);
  const byDept = await Student.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 }, avgAttendance: { $avg: '$attendance' } } },
    { $sort: { _id: 1 } },
  ]);
  res.status(200).json({
    success: true,
    data: {
      overall: summary[0] || { total: 0, avgAttendance: 0, minAttendance: 0, maxAttendance: 0 },
      byDepartment: byDept,
    },
  });
});

/**
 * GET /api/reports/cgpa - CGPA performance summary
 */
export const getCGPASummary = asyncHandler(async (req, res) => {
  const summary = await Student.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        avgCGPA: { $avg: '$cgpa' },
        minCGPA: { $min: '$cgpa' },
        maxCGPA: { $max: '$cgpa' },
      },
    },
  ]);
  const byDept = await Student.aggregate([
    { $group: { _id: '$department', count: { $sum: 1 }, avgCGPA: { $avg: '$cgpa' } } },
    { $sort: { _id: 1 } },
  ]);
  res.status(200).json({
    success: true,
    data: {
      overall: summary[0] || { total: 0, avgCGPA: 0, minCGPA: 0, maxCGPA: 0 },
      byDepartment: byDept,
    },
  });
});

/**
 * GET /api/reports/department - Department-wise analytics
 */
export const getDepartmentAnalytics = asyncHandler(async (req, res) => {
  const analytics = await Student.aggregate([
    {
      $group: {
        _id: '$department',
        studentCount: { $sum: 1 },
        avgAttendance: { $avg: '$attendance' },
        avgCGPA: { $avg: '$cgpa' },
        avgInternalMarks: { $avg: '$internalMarks' },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  res.status(200).json({ success: true, data: analytics });
});
