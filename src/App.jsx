import React, { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import { useTheme } from "./contexts/ThemeContext";
import { USER_ROLES } from "./utils/constants";

// Common components
import Header from "./components/common/Header";
import Footer from "./components/common/Footer";
import Loader from "./components/common/Loader";
import { NotificationContainer } from "./components/common/NotificationContainer";

// Lazy load pages for better performance
const Home = lazy(() => import("./pages/Home"));
const BrowseCourses = lazy(() => import("./pages/Courses/BrowseCourses"));
const CourseDetails = lazy(() => import("./pages/Courses/CourseDetails"));
const StudentSessions = lazy(() => import("./pages/Courses/StudentSessions"));
const TeacherCourses = lazy(() => import("./pages/Courses/TeacherCourses"));
const CreateCourse = lazy(() => import("./pages/Courses/CreateCourse"));
const EditCourse = lazy(() => import("./pages/Courses/EditCourse"));
const CourseVideoRoom = lazy(() => import("./components/courses/CourseVideoRoom"));
const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));
const VerifyEmail = lazy(() => import("./pages/Auth/VerifyEmail"));
const ForgotPassword = lazy(() => import("./pages/Auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/Auth/ResetPassword"));
const Contact = lazy(() => import("./pages/Contact"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));

// Dashboard pages
const AdminDashboard = lazy(() => import("./pages/Dashboard/AdminDashboard"));
const TeacherDashboard = lazy(() =>
  import("./pages/Dashboard/TeacherDashboard")
);
const StudentDashboard = lazy(() =>
  import("./pages/Dashboard/StudentDashboard")
);

// Project pages
const BrowseProjects = lazy(() => import("./pages/Projects/BrowseProjects"));
const ProjectDetails = lazy(() => import("./pages/Projects/ProjectDetails"));
const MyProjects = lazy(() => import("./pages/Projects/MyProjects"));
const ManageProject = lazy(() => import("./pages/Projects/ManageProject"));

// Teacher pages
const BrowseTeachers = lazy(() => import("./pages/Teachers/BrowseTeachers"));
const TeacherProfile = lazy(() => import("./pages/Teachers/TeacherProfile"));

// Video Call pages
const ScheduleCall = lazy(() => import("./pages/VideoCalls/ScheduleCall"));
const MyCalls = lazy(() => import("./pages/VideoCalls/MyCalls"));
const CallRoom = lazy(() => import("./pages/VideoCalls/CallRoom"));
const MyMessages = lazy(() => import("./pages/Teachers/MyMessages"));
const StudentMessages = lazy(() => import("./pages/Students/StudentMessages"));


// Payment pages
const PurchasePoints = lazy(() => import("./pages/Payments/PurchasePoints"));
const PaymentSuccess = lazy(() => import("./pages/Payments/PaymentSuccess"));
const PayoutRequest = lazy(() => import("./pages/Payments/PayoutRequest"));

// User pages
const Profile = lazy(() => import("./pages/Users/Profile"));
const Friends = lazy(() => import("./pages/Users/Friends"));
const ManageUsers = lazy(() => import("./pages/Users/ManageUsers"));
const EditUser = lazy(() => import("./pages/Users/EditUser"));
const CreateUser = lazy(() => import("./pages/Users/CreateUser"));

// Notification pages
const NotificationCenter = lazy(() => import("./pages/Notifications/NotificationCenter"));

// Admin pages
const ManageProjects = lazy(() => import("./pages/Admin/ManageProjects"));
const PaymentHistory = lazy(() => import("./pages/Admin/PaymentHistory"));
const ManageContacts = lazy(() => import("./pages/Admin/ManageContacts"));
const CreateProject = lazy(() => import("./pages/Admin/CreateProject"));
const EditProject = lazy(() => import("./pages/Admin/EditProject"));
const AdminProjectDetails = lazy(() => import("./pages/Admin/ProjectDetails"));

// Course management pages
const ManageCourses = lazy(() => import("./pages/Admin/ManageCourses"));

// 404 page
const NotFound = lazy(() => import("./pages/NotFound"));

// Documentation pages
const TeachersGuide = lazy(() => import("./pages/Documentation/TeachersGuide"));
const StudentsGuide = lazy(() => import("./pages/Documentation/StudentsGuide"));

// Protected Route Component
const ProtectedRoute = ({
  children,
  requiredRole = null,
  requireAuth = true,
}) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (requireAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <Loader />;
  }

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

// Dashboard Route Component
const DashboardRoute = () => {
  const { user } = useAuth();

  switch (user?.role) {
    case USER_ROLES.ADMIN:
      return <AdminDashboard />;
    case USER_ROLES.TEACHER:
      return <TeacherDashboard />;
    case USER_ROLES.STUDENT:
      return <StudentDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
};

function App() {
  const { isDarkMode, direction } = useTheme();

  return (
    <div className={`min-h-screen ${isDarkMode ? "dark" : ""}`} dir={direction}>
      <Router>
        <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
          <Header />

          <main className="flex-1">
            <Suspense fallback={<Loader />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/terms" element={<TermsOfService />} />

                {/* Documentation Routes */}
                <Route path="/teachers-guide" element={<TeachersGuide />} />
                <Route path="/students-guide" element={<StudentsGuide />} />

                {/* Auth Routes */}
                <Route
                  path="/login"
                  element={
                    <PublicRoute>
                      <Login />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/register"
                  element={
                    <PublicRoute>
                      <Register />
                    </PublicRoute>
                  }
                />
                <Route path="/verify-email/:token" element={<VerifyEmail />} />
                <Route
                  path="/forgot-password"
                  element={
                    <PublicRoute>
                      <ForgotPassword />
                    </PublicRoute>
                  }
                />
                <Route
                  path="/reset-password/:token"
                  element={<ResetPassword />}
                />

                {/* Dashboard Routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardRoute />
                    </ProtectedRoute>
                  }
                />

                {/* Project Routes */}
                <Route path="/projects" element={<BrowseProjects />} />
                <Route path="/projects/:id" element={<ProjectDetails />} />
                
                {/* Course Routes */}
                <Route path="/courses" element={<BrowseCourses />} />
                <Route path="/courses/:id" element={<CourseDetails />} />
                <Route 
                  path="/course-session/:courseId/:sessionId" 
                  element={
                    <ProtectedRoute>
                      <CourseVideoRoom />
                    </ProtectedRoute>
                  } 
                />
                <Route
                  path="/student/sessions"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.STUDENT}>
                      <StudentSessions />
                    </ProtectedRoute>
                  }
                />
                
                {/* Teacher Routes */}
                <Route path="/teachers" element={<BrowseTeachers />} />
                <Route path="/teachers/:id" element={<TeacherProfile />} />
                
                <Route
                  path="/teacher/courses"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <TeacherCourses />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teacher/courses/create"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <CreateCourse />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teacher/courses/:id/edit"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <EditCourse />
                    </ProtectedRoute>
                  }
                />
                
                <Route
                  path="/my-projects"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <MyProjects />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/create-project"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <ManageProject />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-projects/:id/edit"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <ManageProject />
                    </ProtectedRoute>
                  }
                />


                {/* Video Call Routes */}
                <Route
                  path="/schedule-call"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.STUDENT}>
                      <ScheduleCall />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-calls"
                  element={
                    <ProtectedRoute>
                      <MyCalls />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/call-room/:callId"
                  element={
                    <ProtectedRoute>
                      <CallRoom />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/my-messages"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <MyMessages />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/teacher-messages"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.STUDENT}>
                      <StudentMessages />
                    </ProtectedRoute>
                  }
                />

                {/* Payment Routes */}
                <Route
                  path="/purchase-points"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.STUDENT}>
                      <PurchasePoints />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payment-success"
                  element={
                    <ProtectedRoute>
                      <PaymentSuccess />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/payout-request"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.TEACHER}>
                      <PayoutRequest />
                    </ProtectedRoute>
                  }
                />

                {/* User Routes */}
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <Profile />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/notifications"
                  element={
                    <ProtectedRoute>
                      <NotificationCenter />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/friends"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.STUDENT}>
                      <Friends />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Routes */}
                <Route
                  path="/admin/users"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <ManageUsers />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users/create"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <CreateUser />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/users/:id"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <EditUser />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <ManageProjects />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects/create"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <CreateProject />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects/:id"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <AdminProjectDetails />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/projects/:id/edit"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <EditProject />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/payments"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <PaymentHistory />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/contacts"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <ManageContacts />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/courses"
                  element={
                    <ProtectedRoute requiredRole={USER_ROLES.ADMIN}>
                      <ManageCourses />
                    </ProtectedRoute>
                  }
                />

                {/* 404 Route */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <NotificationContainer />
        </div>
      </Router>
    </div>
  );
}

export default App;