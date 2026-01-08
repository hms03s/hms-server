"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ScheduleZodValidation = exports.scheduleSchema = exports.updateScheduleSchema = exports.createScheduleSchema = void 0;
/* eslint-disable prefer-const */
const zod_1 = require("zod");
const timeRegex = /^(0?[1-9]|1[0-2]):[0-5][0-9]\s(AM|PM)$/;
const timeToMinutes = (time) => {
    const [hourMin, period] = time.split(' ');
    let [hours, minutes] = hourMin.split(':').map(Number);
    if (period === 'PM' && hours !== 12)
        hours += 12;
    if (period === 'AM' && hours === 12)
        hours = 0;
    return hours * 60 + minutes;
};
// 1. Base shape for reuse
const scheduleBaseShape = zod_1.z.object({
    membershipId: zod_1.z.string().cuid(),
    days: zod_1.z.array(zod_1.z.string()).min(1, 'Please select at least one day'),
    startTime: zod_1.z.string().min(1, 'Start time is required'),
    endTime: zod_1.z.string().min(1, 'End time is required'),
});
const timeRefinement = (data) => {
    if (!data.startTime || !data.endTime)
        return true;
    return timeToMinutes(data.endTime) > timeToMinutes(data.startTime);
};
const timeErrorConfig = {
    message: 'End time must be later than start time',
    path: ['endTime'],
};
// 2. Create Schema wrapped in 'body'
exports.createScheduleSchema = zod_1.z.object({
    body: scheduleBaseShape.refine(timeRefinement, timeErrorConfig),
});
// 3. Update Schema wrapped in 'body'
exports.updateScheduleSchema = zod_1.z.object({
    body: scheduleBaseShape
        .partial()
        .extend({
        // For updates, the ID usually comes from the URL params,
        // but if you want it in the body:
        id: zod_1.z.string().cuid().optional(),
    })
        .refine(timeRefinement, timeErrorConfig),
});
exports.scheduleSchema = zod_1.z.object({
    body: zod_1.z.object({
        id: zod_1.z.string().cuid(),
        membershipId: zod_1.z.string().cuid(),
        days: zod_1.z.array(zod_1.z.string()).min(1, 'Please select at least one day'),
        startTime: zod_1.z.string().regex(timeRegex, 'Invalid start time format'),
        endTime: zod_1.z.string().regex(timeRegex, 'Invalid end time format'),
        createdAt: zod_1.z.string().or(zod_1.z.date()),
        updatedAt: zod_1.z.string().or(zod_1.z.date()),
    }),
});
exports.ScheduleZodValidation = {
    scheduleSchema: exports.scheduleSchema,
    createScheduleSchema: exports.createScheduleSchema,
    updateScheduleSchema: exports.updateScheduleSchema,
};
