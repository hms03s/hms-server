"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const routes_1 = require("../modules/auth/routes");
const routes_2 = require("../modules/membership/routes");
const routes_3 = require("../modules/clinic/routes");
const routes_4 = require("../modules/appointment/routes");
const routes_5 = require("../modules/doctor/routes");
const routes_6 = require("../modules/favorite-doctor/routes");
const routes_7 = require("../modules/medical-history/routes");
const routes_8 = require("../modules/patient/routes");
const routes_9 = require("../modules/review/routes");
const routes_10 = require("../modules/schedule/routes");
const route_1 = require("../modules/upload/route");
const routes_11 = require("../modules/user/routes");
const router = express_1.default.Router();
const modulesRoute = [
    {
        path: '/auth',
        route: routes_1.AuthRoutes,
    },
    {
        path: '/users',
        route: routes_11.UserRoutes,
    },
    {
        path: '/doctors',
        route: routes_5.DoctorRoutes,
    },
    {
        path: '/patient',
        route: routes_8.PatientRoutes,
    },
    {
        path: '/favorite',
        route: routes_6.FavoriteDoctorRoutes,
    },
    {
        path: '/reviews',
        route: routes_9.ReviewsRoutes,
    },
    {
        path: '/medical-records',
        route: routes_7.MedicalHistoryRoutes,
    },
    {
        path: '/clinics',
        route: routes_3.ClinicRoutes,
    },
    {
        path: '/membership',
        route: routes_2.MembershipRoutes,
    },
    {
        path: '/schedule',
        route: routes_10.ScheduleRoutes,
    },
    {
        path: '/appointments',
        route: routes_4.AppointmentsRoutes,
    },
    {
        path: '/upload',
        route: route_1.UploadRoutes,
    },
];
modulesRoute.forEach((route) => router.use(route.path, route.route));
exports.default = router;
