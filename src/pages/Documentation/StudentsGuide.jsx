import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import {
  UserIcon,
  AcademicCapIcon,
  PhoneIcon,
  CreditCardIcon,
  UserGroupIcon,
  ChatBubbleLeftRightIcon,
  StarIcon,
  BookOpenIcon,
  ShoppingBagIcon,
  VideoCameraIcon,
  DocumentArrowDownIcon,
  CheckBadgeIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  EnvelopeIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';

const StudentsGuide = () => {
  const { language } = useTheme();
  const [expandedSections, setExpandedSections] = useState({});

  const toggleSection = (sectionId) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionId]: !prev[sectionId]
    }));
  };

  const sections = {
    ar: [
      {
        id: 'getting-started',
        title: 'البدء كطالب',
        icon: UserIcon,
        description: 'كيفية إنشاء حساب طالب والبدء في التعلم',
        content: [
          {
            subtitle: 'إنشاء حساب طالب',
            steps: [
              'انتقل إلى صفحة التسجيل واختر "طالب" كنوع الحساب',
              'املأ المعلومات الشخصية: الاسم الأول، اسم العائلة، البريد الإلكتروني',
              'أنشئ كلمة مرور قوية وأكدها',
              'أدخل رقم هاتفك (اختياري)',
              'اقرأ ووافق على شروط الخدمة',
              'أكمل التسجيل وتحقق من بريدك الإلكتروني'
            ]
          },
          {
            subtitle: 'إعداد الملف الشخصي',
            steps: [
              'ارفع صورة شخصية (اختياري)',
              'اكتب نبذة عن اهتماماتك التعليمية',
              'حدث معلومات الاتصال',
              'اختر تفضيلات اللغة والإشعارات'
            ]
          }
        ]
      },
      {
        id: 'browsing-projects',
        title: 'تصفح وشراء المشاريع',
        icon: AcademicCapIcon,
        description: 'كيفية العثور على المشاريع المناسبة وشراؤها',
        content: [
          {
            subtitle: 'البحث عن المشاريع',
            steps: [
              'انتقل إلى صفحة "المشاريع" لعرض جميع المشاريع المتاحة',
              'استخدم شريط البحث للعثور على مشاريع محددة',
              'استخدم الفلاتر لتضييق النتائج حسب الفئة أو مستوى الصعوبة',
              'رتب النتائج حسب التقييم أو السعر أو الشعبية'
            ]
          },
          {
            subtitle: 'تقييم المشاريع',
            steps: [
              'انقر على أي مشروع لعرض التفاصيل الكاملة',
              'راجع وصف المشروع ومخرجات التعلم',
              'تحقق من المتطلبات المسبقة',
              'اقرأ تقييمات الطلاب الآخرين',
              'راجع معلومات المعلم وخبرته'
            ]
          },
          {
            subtitle: 'شراء المشاريع',
            steps: [
              'انقر على "شراء المشروع" في صفحة التفاصيل',
              'راجع ملخص الطلب والسعر',
              'انقر على "الانتقال للدفع" للدفع الآمن',
              'ستتم إعادة توجيهك لصفحة Tap Payments الآمنة',
              'أكمل عملية الدفع باستخدام بطاقتك',
              'ستحصل على وصول فوري للمحتوى بعد الدفع'
            ]
          },
          {
            subtitle: 'الوصول للمحتوى المشترى',
            steps: [
              'انتقل إلى لوحة التحكم لعرض مشترياتك',
              'انقر على أي مشروع مشترى للوصول للمحتوى',
              'تصفح أقسام المشروع بالترتيب',
              'حمل ملفات PDF المرفقة',
              'تتبع تقدمك في كل قسم'
            ]
          }
        ]
      },
      {
        id: 'video-calls',
        title: 'مكالمات الفيديو',
        icon: PhoneIcon,
        description: 'حجز وإجراء مكالمات فيديو مع المعلمين',
        content: [
          {
            subtitle: 'شراء نقاط المكالمات',
            steps: [
              'انتقل إلى "شراء النقاط" من القائمة الرئيسية',
              'اختر نوع النقاط: فردية (150 ر.س) أو جماعية (100 ر.س)',
              'حدد عدد النقاط المطلوبة',
              'أكمل عملية الدفع الآمن',
              'ستظهر النقاط في حسابك فوراً بعد الدفع'
            ]
          },
          {
            subtitle: 'جدولة مكالمة فردية',
            steps: [
              'انتقل إلى "جدولة مكالمة" أو انقر على "حجز مكالمة" في ملف المعلم',
              'اختر "مكالمة فردية" كنوع المكالمة',
              'اختر المعلم المناسب من القائمة',
              'أدخل موضوع المكالمة ووصف مفصل',
              'حدد الوقت المناسب (يجب أن يكون بعد ساعة على الأقل)',
              'أرسل الطلب - سيتم خصم نقطة واحدة عند الموافقة'
            ]
          },
          {
            subtitle: 'جدولة مكالمة جماعية',
            steps: [
              'اختر "مكالمة جماعية" كنوع المكالمة',
              'اختر المعلم والوقت المناسب',
              'ادع أصدقاءك من قائمة الأصدقاء (حتى 4 أصدقاء)',
              'تأكد من أن جميع الأصدقاء لديهم نقاط كافية',
              'أرسل الطلب - سيتم خصم نقطة من كل مشارك'
            ]
          },
          {
            subtitle: 'الانضمام للمكالمات',
            steps: [
              'ستتلقى إشعاراً عند موافقة المعلم على طلبك',
              'انضم للمكالمة قبل 15 دقيقة من الوقت المحدد',
              'تأكد من عمل الكاميرا والميكروفون',
              'استخدم أدوات التحكم: كتم الصوت، إيقاف الكاميرا',
              'تفاعل مع المعلم والطلاب الآخرين',
              'قيم المكالمة بعد الانتهاء'
            ]
          }
        ]
      },
      {
        id: 'teachers-communication',
        title: 'التواصل مع المعلمين',
        icon: ChatBubbleLeftRightIcon,
        description: 'إرسال رسائل مباشرة للمعلمين',
        content: [
          {
            subtitle: 'إرسال رسالة للمعلم',
            steps: [
              'انتقل إلى ملف المعلم الشخصي',
              'انقر على "رسالة مباشرة"',
              'اكتب موضوع الرسالة بوضوح',
              'اكتب محتوى الرسالة بالتفصيل',
              'أرسل الرسالة - سيتلقى المعلم إشعاراً فورياً'
            ]
          },
          {
            subtitle: 'متابعة الردود',
            steps: [
              'انتقل إلى "رسائل المعلمين" لعرض جميع الردود',
              'ستتلقى إشعارات عند وصول ردود جديدة',
              'انقر على أي رسالة لقراءة الرد الكامل',
              'يمكنك حذف الرسائل غير المهمة'
            ]
          },
          {
            subtitle: 'آداب التواصل',
            tips: [
              'كن مهذباً ومحترماً في رسائلك',
              'اكتب موضوعاً واضحاً ومحدداً',
              'اشرح استفسارك بالتفصيل',
              'تجنب الرسائل المتكررة',
              'اشكر المعلم على وقته ومساعدته'
            ]
          }
        ]
      },
      {
        id: 'friends-system',
        title: 'نظام الأصدقاء',
        icon: UserGroupIcon,
        description: 'إضافة أصدقاء والتفاعل معهم',
        content: [
          {
            subtitle: 'إضافة أصدقاء',
            steps: [
              'انتقل إلى صفحة "الأصدقاء"',
              'أدخل البريد الإلكتروني للصديق في حقل البحث',
              'انقر على "بحث" للعثور على المستخدم',
              'انقر على "إرسال طلب" لإرسال طلب صداقة',
              'انتظر موافقة الصديق على الطلب'
            ]
          },
          {
            subtitle: 'إدارة طلبات الصداقة',
            steps: [
              'راجع الطلبات الواردة في تبويب "طلبات الصداقة"',
              'انقر على "قبول" أو "رفض" لكل طلب',
              'ستتم إضافة الأصدقاء المقبولين لقائمتك'
            ]
          },
          {
            subtitle: 'استخدام قائمة الأصدقاء',
            steps: [
              'ادع الأصدقاء للمكالمات الجماعية',
              'تواصل مع الأصدقاء لتنسيق الدراسة',
              'شارك التجارب والتوصيات',
              'أزل الأصدقاء عند الحاجة'
            ]
          }
        ]
      },
      {
        id: 'dashboard',
        title: 'لوحة تحكم الطالب',
        icon: ChartBarIcon,
        description: 'فهم وإدارة لوحة التحكم الخاصة بك',
        content: [
          {
            subtitle: 'نظرة عامة على الإحصائيات',
            points: [
              'عدد المشاريع المشتراة',
              'المكالمات القادمة والمكتملة',
              'رصيد نقاط المكالمات الفردية والجماعية',
              'عدد الأصدقاء',
              'المشتريات الأخيرة'
            ]
          },
          {
            subtitle: 'الإجراءات السريعة',
            steps: [
              'تصفح المشاريع الجديدة',
              'جدولة مكالمة سريعة',
              'شراء نقاط إضافية',
              'إدارة الأصدقاء',
              'عرض الإشعارات'
            ]
          }
        ]
      },
      {
        id: 'troubleshooting',
        title: 'حل المشاكل الشائعة',
        icon: ExclamationTriangleIcon,
        description: 'حلول للمشاكل التقنية الشائعة',
        content: [
          {
            subtitle: 'مشاكل الدفع',
            issues: [
              {
                problem: 'فشل في عملية الدفع',
                solutions: [
                  'تأكد من صحة بيانات البطاقة',
                  'تحقق من وجود رصيد كافي',
                  'جرب طريقة دفع أخرى',
                  'اتصل بالبنك للتأكد من عدم حظر المعاملة'
                ]
              },
              {
                problem: 'لم أحصل على المحتوى بعد الدفع',
                solutions: [
                  'انتظر بضع دقائق لمعالجة الدفع',
                  'حدث الصفحة أو سجل خروج ودخول مرة أخرى',
                  'تحقق من صفحة "مشترياتي" في لوحة التحكم',
                  'اتصل بالدعم إذا استمرت المشكلة'
                ]
              }
            ]
          },
          {
            subtitle: 'مشاكل مكالمات الفيديو',
            issues: [
              {
                problem: 'لا أستطيع سماع أو رؤية المشاركين',
                solutions: [
                  'تحقق من إعدادات الكاميرا والميكروفون في المتصفح',
                  'أعد تحميل الصفحة وانضم مرة أخرى',
                  'تأكد من استقرار اتصال الإنترنت',
                  'جرب متصفحاً آخر (Chrome أو Firefox)'
                ]
              },
              {
                problem: 'انقطاع المكالمة بشكل متكرر',
                solutions: [
                  'تحقق من سرعة الإنترنت (يُنصح بـ 5 ميجابت على الأقل)',
                  'أغلق التطبيقات الأخرى التي تستهلك الإنترنت',
                  'استخدم اتصال سلكي بدلاً من WiFi إن أمكن',
                  'قلل جودة الفيديو إذا كان الاتصال ضعيفاً'
                ]
              }
            ]
          },
          {
            subtitle: 'مشاكل عامة',
            issues: [
              {
                problem: 'لا أستطيع تسجيل الدخول',
                solutions: [
                  'تأكد من صحة البريد الإلكتروني وكلمة المرور',
                  'استخدم "نسيت كلمة المرور" لإعادة تعيينها',
                  'تحقق من تأكيد البريد الإلكتروني',
                  'امسح ذاكرة التخزين المؤقت للمتصفح'
                ]
              }
            ]
          }
        ]
      }
    ],
    en: [
      {
        id: 'getting-started',
        title: 'Getting Started as a Student',
        icon: UserIcon,
        description: 'How to create a student account and begin learning',
        content: [
          {
            subtitle: 'Creating a Student Account',
            steps: [
              'Go to the registration page and select "Student" as account type',
              'Fill in personal information: first name, last name, email address',
              'Create a strong password and confirm it',
              'Enter your phone number (optional)',
              'Read and agree to the Terms of Service',
              'Complete registration and verify your email address'
            ]
          },
          {
            subtitle: 'Setting Up Your Profile',
            steps: [
              'Upload a profile picture (optional)',
              'Write a bio about your learning interests',
              'Update contact information',
              'Choose language and notification preferences'
            ]
          }
        ]
      },
      {
        id: 'browsing-projects',
        title: 'Browsing and Purchasing Projects',
        icon: AcademicCapIcon,
        description: 'How to find suitable projects and purchase them',
        content: [
          {
            subtitle: 'Searching for Projects',
            steps: [
              'Navigate to "Projects" page to view all available projects',
              'Use the search bar to find specific projects',
              'Use filters to narrow results by category or difficulty level',
              'Sort results by rating, price, or popularity'
            ]
          },
          {
            subtitle: 'Evaluating Projects',
            steps: [
              'Click on any project to view full details',
              'Review project description and learning outcomes',
              'Check prerequisites requirements',
              'Read reviews from other students',
              'Review teacher information and experience'
            ]
          },
          {
            subtitle: 'Purchasing Projects',
            steps: [
              'Click "Purchase Project" on the details page',
              'Review order summary and price',
              'Click "Proceed to Payment" for secure payment',
              'You\'ll be redirected to Tap Payments secure page',
              'Complete payment using your card',
              'Get instant access to content after payment'
            ]
          },
          {
            subtitle: 'Accessing Purchased Content',
            steps: [
              'Go to dashboard to view your purchases',
              'Click on any purchased project to access content',
              'Browse project sections in order',
              'Download attached PDF files',
              'Track your progress in each section'
            ]
          }
        ]
      },
      {
        id: 'video-calls',
        title: 'Video Calls',
        icon: PhoneIcon,
        description: 'Booking and conducting video calls with teachers',
        content: [
          {
            subtitle: 'Purchasing Call Points',
            steps: [
              'Navigate to "Purchase Points" from the main menu',
              'Choose point type: One-to-One (150 SAR) or Group (100 SAR)',
              'Select the number of points needed',
              'Complete secure payment process',
              'Points will appear in your account immediately after payment'
            ]
          },
          {
            subtitle: 'Scheduling One-to-One Calls',
            steps: [
              'Go to "Schedule Call" or click "Book Call" on teacher profile',
              'Select "One-to-One" as call type',
              'Choose appropriate teacher from the list',
              'Enter call subject and detailed description',
              'Set suitable time (must be at least 1 hour ahead)',
              'Send request - one point will be deducted upon approval'
            ]
          },
          {
            subtitle: 'Scheduling Group Calls',
            steps: [
              'Select "Group Call" as call type',
              'Choose teacher and suitable time',
              'Invite friends from your friends list (up to 4 friends)',
              'Ensure all friends have sufficient points',
              'Send request - one point will be deducted from each participant'
            ]
          },
          {
            subtitle: 'Joining Calls',
            steps: [
              'Receive notification when teacher approves your request',
              'Join the call 15 minutes before scheduled time',
              'Ensure camera and microphone are working',
              'Use control tools: mute audio, turn off camera',
              'Interact with teacher and other students',
              'Rate the call after completion'
            ]
          }
        ]
      },
      {
        id: 'teachers-communication',
        title: 'Teacher Communication',
        icon: ChatBubbleLeftRightIcon,
        description: 'Sending direct messages to teachers',
        content: [
          {
            subtitle: 'Sending Messages to Teachers',
            steps: [
              'Go to teacher\'s profile page',
              'Click "Direct Message"',
              'Write a clear message subject',
              'Write detailed message content',
              'Send message - teacher will receive instant notification'
            ]
          },
          {
            subtitle: 'Following Up on Replies',
            steps: [
              'Go to "Teacher Messages" to view all replies',
              'Receive notifications when new replies arrive',
              'Click on any message to read the full reply',
              'You can delete unimportant messages'
            ]
          },
          {
            subtitle: 'Communication Etiquette',
            tips: [
              'Be polite and respectful in your messages',
              'Write clear and specific subjects',
              'Explain your inquiry in detail',
              'Avoid repetitive messages',
              'Thank the teacher for their time and help'
            ]
          }
        ]
      },
      {
        id: 'friends-system',
        title: 'Friends System',
        icon: UserGroupIcon,
        description: 'Adding friends and interacting with them',
        content: [
          {
            subtitle: 'Adding Friends',
            steps: [
              'Navigate to "Friends" page',
              'Enter friend\'s email address in search field',
              'Click "Search" to find the user',
              'Click "Send Request" to send friend request',
              'Wait for friend to approve the request'
            ]
          },
          {
            subtitle: 'Managing Friend Requests',
            steps: [
              'Review incoming requests in "Friend Requests" tab',
              'Click "Accept" or "Reject" for each request',
              'Accepted friends will be added to your list'
            ]
          },
          {
            subtitle: 'Using Friends List',
            steps: [
              'Invite friends to group calls',
              'Communicate with friends to coordinate studying',
              'Share experiences and recommendations',
              'Remove friends when needed'
            ]
          }
        ]
      },
      {
        id: 'dashboard',
        title: 'Student Dashboard',
        icon: ChartBarIcon,
        description: 'Understanding and managing your dashboard',
        content: [
          {
            subtitle: 'Statistics Overview',
            points: [
              'Number of purchased projects',
              'Upcoming and completed calls',
              'One-to-one and group call points balance',
              'Number of friends',
              'Recent purchases'
            ]
          },
          {
            subtitle: 'Quick Actions',
            steps: [
              'Browse new projects',
              'Schedule quick call',
              'Purchase additional points',
              'Manage friends',
              'View notifications'
            ]
          }
        ]
      },
      {
        id: 'troubleshooting',
        title: 'Troubleshooting Common Issues',
        icon: ExclamationTriangleIcon,
        description: 'Solutions for common technical problems',
        content: [
          {
            subtitle: 'Payment Issues',
            issues: [
              {
                problem: 'Payment failed',
                solutions: [
                  'Verify card details are correct',
                  'Check sufficient balance available',
                  'Try a different payment method',
                  'Contact your bank to ensure transaction isn\'t blocked'
                ]
              },
              {
                problem: 'Didn\'t receive content after payment',
                solutions: [
                  'Wait a few minutes for payment processing',
                  'Refresh page or logout and login again',
                  'Check "My Purchases" in dashboard',
                  'Contact support if issue persists'
                ]
              }
            ]
          },
          {
            subtitle: 'Video Call Issues',
            issues: [
              {
                problem: 'Cannot hear or see participants',
                solutions: [
                  'Check camera and microphone permissions in browser',
                  'Reload page and rejoin',
                  'Ensure stable internet connection',
                  'Try different browser (Chrome or Firefox recommended)'
                ]
              },
              {
                problem: 'Call keeps disconnecting',
                solutions: [
                  'Check internet speed (minimum 5 Mbps recommended)',
                  'Close other internet-consuming applications',
                  'Use wired connection instead of WiFi if possible',
                  'Reduce video quality if connection is weak'
                ]
              }
            ]
          },
          {
            subtitle: 'General Issues',
            issues: [
              {
                problem: 'Cannot login',
                solutions: [
                  'Verify email and password are correct',
                  'Use "Forgot Password" to reset',
                  'Check email verification',
                  'Clear browser cache and cookies'
                ]
              }
            ]
          }
        ]
      }
    ]
  };

  const currentSections = sections[language];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-700 rounded-xl flex items-center justify-center mx-auto mb-6">
            <BookOpenIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {language === 'ar' ? 'دليل الطلاب' : 'Students Guide'}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {language === 'ar'
              ? 'دليل شامل لاستخدام جميع ميزات المنصة كطالب'
              : 'Comprehensive guide to using all platform features as a student'
            }
          </p>
        </div>

        {/* Quick Navigation */}
        <div className="card p-6 mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            {language === 'ar' ? 'التنقل السريع' : 'Quick Navigation'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentSections.map((section) => {
              const Icon = section.icon;
              return (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="flex items-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200"
                >
                  <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400 mr-3 rtl:mr-0 rtl:ml-3" />
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {section.title}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">
                      {section.description}
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>

        {/* Content Sections */}
        <div className="space-y-8">
          {currentSections.map((section) => {
            const Icon = section.icon;
            const isExpanded = expandedSections[section.id];

            return (
              <section key={section.id} id={section.id} className="card overflow-hidden scroll-mt-8">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <button
                    onClick={() => toggleSection(section.id)}
                    className="w-full flex items-center justify-between text-left rtl:text-right"
                  >
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
                        <Icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                          {section.title}
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400">
                          {section.description}
                        </p>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUpIcon className="w-6 h-6 text-gray-400" />
                    ) : (
                      <ChevronDownIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="p-6">
                    <div className="space-y-8">
                      {section.content.map((item, index) => (
                        <div key={index}>
                          {item.subtitle && (
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                              {item.subtitle}
                            </h3>
                          )}

                          {item.steps && (
                            <ol className="space-y-3">
                              {item.steps.map((step, stepIndex) => (
                                <li key={stepIndex} className="flex items-start">
                                  <span className="flex-shrink-0 w-6 h-6 bg-primary-100 text-primary-800 dark:bg-primary-900/20 dark:text-primary-300 rounded-full flex items-center justify-center text-sm font-medium mr-3 rtl:mr-0 rtl:ml-3">
                                    {stepIndex + 1}
                                  </span>
                                  <span className="text-gray-700 dark:text-gray-300">
                                    {step}
                                  </span>
                                </li>
                              ))}
                            </ol>
                          )}

                          {item.points && (
                            <ul className="space-y-2">
                              {item.points.map((point, pointIndex) => (
                                <li key={pointIndex} className="flex items-start">
                                  <CheckBadgeIcon className="w-5 h-5 text-green-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                                  <span className="text-gray-700 dark:text-gray-300">
                                    {point}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {item.tips && (
                            <ul className="space-y-2">
                              {item.tips.map((tip, tipIndex) => (
                                <li key={tipIndex} className="flex items-start">
                                  <StarIcon className="w-5 h-5 text-yellow-500 mt-0.5 mr-2 rtl:mr-0 rtl:ml-2 flex-shrink-0" />
                                  <span className="text-gray-700 dark:text-gray-300">
                                    {tip}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}

                          {item.issues && (
                            <div className="space-y-6">
                              {item.issues.map((issue, issueIndex) => (
                                <div key={issueIndex} className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                  <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-3">
                                    {language === 'ar' ? 'المشكلة:' : 'Problem:'} {issue.problem}
                                  </h4>
                                  <div className="text-sm text-yellow-700 dark:text-yellow-300">
                                    <p className="font-medium mb-2">
                                      {language === 'ar' ? 'الحلول:' : 'Solutions:'}
                                    </p>
                                    <ul className="space-y-1">
                                      {issue.solutions.map((solution, solutionIndex) => (
                                        <li key={solutionIndex} className="flex items-start">
                                          <span className="text-yellow-600 mr-2 rtl:mr-0 rtl:ml-2">•</span>
                                          {solution}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Support Section */}
        <div className="mt-12 card p-8 bg-gradient-to-r from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-800/20 border border-primary-200 dark:border-primary-800">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-primary-800 dark:text-primary-200 mb-4">
              {language === 'ar' ? 'تحتاج مساعدة إضافية؟' : 'Need Additional Help?'}
            </h2>
            <p className="text-primary-700 dark:text-primary-300 mb-6">
              {language === 'ar'
                ? 'فريق الدعم متاح لمساعدتك في أي وقت'
                : 'Our support team is available to help you anytime'
              }
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/contact" className="btn-primary">
                <EnvelopeIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {language === 'ar' ? 'اتصل بالدعم' : 'Contact Support'}
              </Link>
              <Link to="/dashboard" className="btn-outline">
                {language === 'ar' ? 'العودة للوحة التحكم' : 'Back to Dashboard'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentsGuide;