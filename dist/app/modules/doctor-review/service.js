'use strict';
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, '__esModule', { value: true });
exports.DoctorReviewsService = void 0;
const http_status_1 = __importDefault(require('http-status'));
const client_1 = __importDefault(require('../../../prisma/client'));
const apiError_1 = __importDefault(require('../../../utils/apiError'));
const createDoctorReview = async (doctorReviewsData) => {
  const doctorReview = await client_1.default.doctorReview.create({
    data: {
      doctorId: doctorReviewsData.doctorId,
      patientId: doctorReviewsData.patientId,
      comment: doctorReviewsData.comment,
      rating: doctorReviewsData.rating,
    },
    select: {
      id: true,
      comment: true,
      rating: true,
      patientId: true,
      doctorId: true,
      patient: {
        select: {
          user: {
            select: {
              name: true,
              email: true,
              id: true,
            },
          },
        },
      },
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!doctorReview) {
    throw new apiError_1.default(
      http_status_1.default.INTERNAL_SERVER_ERROR,
      'Failed to create Doctor Review',
    );
  }
  return doctorReview;
};
exports.DoctorReviewsService = {
  createDoctorReview,
};
