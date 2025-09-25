import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotification } from '../../contexts/NotificationContext';
import { courseApi } from '../../api/courseApi';
import Loader from '../../components/common/Loader';
import {
  VideoCameraIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  PlayIcon,
  CheckBadgeIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { formatDate, formatTime } from '../../utils/formatDate';

const StudentSessions = () => {
  const { language } = useTheme();
  const { showError } = useNotification();
  const navigate = useNavigate();

  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const response = await courseApi.getStudentSessions();
      setSessions(response.data);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === 'ar' ? 'فشل في تحميل الجلسات' : 'Failed to load sessions')
      );
    } finally {
      setLoading(false);
    }
  };

  const getSessionStatus = (session) => {
    const now = new Date();
    const sessionTime = new Date(session.scheduledAt);
    const timeDiff = sessionTime.getTime() - now.getTime();
    
    if (session.status === 'completed') {
      return { 
        text: language === 'ar' ? 'مكتملة' : 'Completed', 
        color: 'text-gray-500',
        canJoin: false
      };
    } else if (session.status === 'ongoing') {
      return { 
        text: language === 'ar' ? 'جارية الآن' : 'Live Now', 
        color: 'text-red-500',
        canJoin: true
      };
    } else if (sessionTime < now) {
      return { 
        text: language === 'ar' ? 'فائتة' : 'Missed', 
        color: 'text-red-500',
        canJoin: false
      };
    } else if (timeDiff <= 15 * 60 * 1000) { // 15 minutes before
      return { 
        text: language === 'ar' ? 'جاهزة للانضمام' : 'Ready to Join', 
        color: 'text-green-500',
        canJoin: true
      };
    } else {
      return { 
        text: language === 'ar' ? 'مجدولة' : 'Scheduled', 
        color: 'text-blue-500',
        canJoin: false
      };
    }
  };

  const handleJoinSession = (session) => {
    navigate(`/course-session/${session.course._id}/${session._id}`);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={language === 'ar' ? 'جاري تحميل جلساتك...' : 'Loading your sessions...'}
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === 'ar' ? 'جلساتي' : 'My Sessions'}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === 'ar' ? 'جلساتك المسجلة والقادمة' : 'Your enrolled and upcoming sessions'}
          </p>
        </div>
        
        <Link
          to="/courses"
          className="mt-4 sm:mt-0 btn-primary"
        >
          {language === 'ar' ? 'تصفح الدورات' : 'Browse Courses'}
        </Link>
      </div>

      {/* Sessions List */}
      {sessions.length === 0 ? (
        <div className="text-center py-16">
          <VideoCameraIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {language === 'ar' ? 'لا توجد جلسات' : 'No sessions found'}
          </h3>
          <p className="text-gray-500 dark:text-gray-400 mb-6">
            {language === 'ar' 
              ? 'لم تسجل في أي جلسات بعد'
              : 'You haven\'t enrolled in any sessions yet'
            }
          </p>
          <Link
            to="/courses"
            className="btn-primary"
          >
            {language === 'ar' ? 'تصفح الدورات' : 'Browse Courses'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => {
            const status = getSessionStatus(session);
            
            return (
              <div
                key={session._id}
                className="card p-6 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 rtl:space-x-reverse flex-1">
                    {/* Course Thumbnail */}
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <VideoCameraIcon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                    </div>

                    {/* Session Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse mb-2">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white truncate">
                          {session.title}
                        </h3>
                        <span className={`text-sm font-medium ${status.color}`}>
                          {status.text}
                        </span>
                      </div>

                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                        {language === 'ar' ? 'من دورة:' : 'From course:'} {session.course.title}
                      </p>

                      <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center">
                          <UserIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                          <span className="font-medium mr-1 rtl:mr-0 rtl:ml-1">
                            {language === 'ar' ? 'المعلم:' : 'Teacher:'}
                          </span>
                          {session.course.teacher?.firstName} {session.course.teacher?.lastName}
                        </div>

                        <div className="flex items-center">
                          <CalendarIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                          {formatDate(session.scheduledAt, { language, format: 'short' })}
                          <ClockIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 ml-4 rtl:ml-0 rtl:mr-4" />
                          {formatTime(session.scheduledAt, language)}
                        </div>

                        <div className="flex items-center">
                          <ClockIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                          <span className="font-medium mr-1 rtl:mr-0 rtl:ml-1">
                            {language === 'ar' ? 'المدة:' : 'Duration:'}
                          </span>
                          {session.duration} {language === 'ar' ? 'دقيقة' : 'minutes'}
                        </div>

                        <div className="flex items-center">
                          <UsersIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                          <span className="font-medium mr-1 rtl:mr-0 rtl:ml-1">
                            {language === 'ar' ? 'المشاركون:' : 'Participants:'}
                          </span>
                          {session.enrolledStudents?.length || 0}/{session.maxStudents}
                        </div>

                        {session.description && (
                          <p className="text-gray-500 dark:text-gray-400 mt-2">
                            {session.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col space-y-2 ml-4 rtl:ml-0 rtl:mr-4">
                    {status.canJoin && (
                      <button
                        onClick={() => handleJoinSession(session)}
                        className="btn-primary btn-sm flex items-center"
                      >
                        <PlayIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                        {language === 'ar' ? 'انضمام' : 'Join'}
                      </button>
                    )}

                    <Link
                      to={`/courses/${session.course._id}`}
                      className="btn-outline btn-sm text-center"
                    >
                      {language === 'ar' ? 'عرض الدورة' : 'View Course'}
                    </Link>
                  </div>
                </div>

                {/* Enrollment Info */}
                {session.enrollment && (
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center">
                        <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1 text-green-500" />
                        {language === 'ar' ? 'مسجل في:' : 'Enrolled on:'} {formatDate(session.enrollment.enrolledAt, { language, format: 'short' })}
                      </div>
                      {session.enrollment.attended && (
                        <div className="flex items-center text-green-600 dark:text-green-400">
                          <CheckBadgeIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                          {language === 'ar' ? 'حضر' : 'Attended'}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default StudentSessions;