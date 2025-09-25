import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../../contexts/ThemeContext';
import {
  AcademicCapIcon,
  UserIcon,
  DocumentTextIcon,
  ChartBarIcon,
  ChatBubbleLeftRightIcon,
  CurrencyDollarIcon,
  PhoneIcon,
  CogIcon,
  BookOpenIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  CheckBadgeIcon,
  ClockIcon,
  StarIcon,
  EnvelopeIcon,
  BanknotesIcon,
  VideoCameraIcon,
  DocumentArrowUpIcon,
  UserGroupIcon,
  ChevronDownIcon,
  ChevronUpIcon
} from '@heroicons/react/24/outline';

const TeachersGuide = () => {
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
        title: 'البدء كمعلم',
        icon: UserIcon,
        description: 'كيفية إنشاء حساب معلم والبدء في المنصة',
        content: [
          {
            subtitle: 'إنشاء حساب معلم',
            steps: [
              'انتقل إلى صفحة التسجيل واختر "معلم" كنوع الحساب',
              'املأ المعلومات الشخصية: الاسم الأول، اسم العائلة، البريد الإلكتروني',
              'أدخل تخصصك الأكاديمي (مثل: علوم الحاسوب، الهندسة، إدارة الأعمال)',
              'حدد سنوات خبرتك في التدريس',
              'اكتب نبذة شخصية تعرف بك وبخبراتك',
              'أكمل عملية التسجيل وتحقق من بريدك الإلكتروني'
            ]
          },
          {
            subtitle: 'إعداد الملف الشخصي',
            steps: [
              'ارفع صورة شخصية واضحة ومهنية',
              'اكتب نبذة مفصلة عن خبراتك التعليمية',
              'حدد ما إذا كنت متاحاً لاستقبال مكالمات الفيديو',
              'أضف معلومات الاتصال الإضافية إذا لزم الأمر'
            ]
          }
        ]
      },
      {
        id: 'project-management',
        title: 'إدارة المشاريع التعليمية',
        icon: AcademicCapIcon,
        description: 'إنشاء وإدارة المشاريع التعليمية',
        content: [
          {
            subtitle: 'إنشاء مشروع جديد',
            steps: [
              'انتقل إلى "مشاريعي" ثم انقر على "إنشاء مشروع جديد"',
              'املأ المعلومات الأساسية: العنوان، الوصف المختصر، الوصف الكامل',
              'اختر الفئة المناسبة (علوم الحاسوب، الهندسة، الأعمال، إلخ)',
              'حدد مستوى الصعوبة (مبتدئ، متوسط، متقدم)',
              'أدخل عدد الساعات المقدرة لإكمال المشروع',
              'ارفع صورة مصغرة جذابة للمشروع',
              'أضف العلامات (Tags) لتسهيل البحث',
              'حدد المتطلبات المسبقة للمشروع',
              'اكتب مخرجات التعلم المتوقعة'
            ]
          },
          {
            subtitle: 'إضافة أقسام للمشروع',
            steps: [
              'بعد إنشاء المشروع، انتقل إلى تبويب "أقسام المشروع"',
              'انقر على "إضافة قسم" لإنشاء قسم جديد',
              'أدخل عنوان القسم ووصفه',
              'اكتب المحتوى التفصيلي للقسم',
              'حدد ترتيب القسم في المشروع',
              'ارفع ملفات PDF مساعدة (اختياري)',
              'احفظ القسم وكرر العملية للأقسام الأخرى'
            ]
          },
          {
            subtitle: 'إدارة المشاريع الموجودة',
            steps: [
              'عرض جميع مشاريعك من صفحة "مشاريعي"',
              'استخدم الفلاتر لعرض المشاريع المعتمدة أو قيد المراجعة',
              'انقر على "تعديل" لتحديث معلومات المشروع',
              'أضف أو عدل أقسام المشروع حسب الحاجة',
              'تتبع إحصائيات المشروع: عدد الطلاب، التقييمات، المشاهدات'
            ]
          }
        ]
      },
      {
        id: 'video-calls',
        title: 'إدارة مكالمات الفيديو',
        icon: PhoneIcon,
        description: 'استقبال وإدارة طلبات مكالمات الفيديو من الطلاب',
        content: [
          {
            subtitle: 'استقبال طلبات المكالمات',
            steps: [
              'ستصلك إشعارات فورية عند تلقي طلبات مكالمات جديدة',
              'انتقل إلى "مكالماتي" لعرض الطلبات المعلقة',
              'راجع تفاصيل كل طلب: الموضوع، الوصف، الوقت المطلوب',
              'اقبل أو ارفض الطلب مع إضافة ملاحظات إذا لزم الأمر'
            ]
          },
          {
            subtitle: 'إجراء المكالمات',
            steps: [
              'انضم إلى المكالمة في الوقت المحدد',
              'ابدأ المكالمة رسمياً عند جاهزية جميع المشاركين',
              'استخدم أدوات التحكم: كتم الصوت، إيقاف الكاميرا، مشاركة الشاشة',
              'تفاعل مع الطلاب عبر الدردشة النصية',
              'أنهِ المكالمة وأضف ملاحظات ختامية'
            ]
          },
          {
            subtitle: 'إدارة التوفر',
            steps: [
              'حدث حالة توفرك في الملف الشخصي',
              'عطل استقبال المكالمات عند عدم التوفر',
              'راجع جدولك الأسبوعي للمكالمات المجدولة'
            ]
          }
        ]
      },
      {
        id: 'messaging',
        title: 'نظام الرسائل',
        icon: ChatBubbleLeftRightIcon,
        description: 'التواصل المباشر مع الطلاب',
        content: [
          {
            subtitle: 'استقبال رسائل الطلاب',
            steps: [
              'ستصلك إشعارات عند تلقي رسائل جديدة من الطلاب',
              'انتقل إلى "رسائلي" لعرض جميع الرسائل',
              'انقر على أي رسالة لقراءة المحتوى الكامل',
              'استخدم الفلاتر للبحث في الرسائل حسب الحالة أو الأولوية'
            ]
          },
          {
            subtitle: 'الرد على الرسائل',
            steps: [
              'انقر على "رد" في الرسالة المطلوبة',
              'اكتب موضوع الرد وحدد ما إذا كان رداً على رسالة سابقة',
              'اكتب محتوى الرد بوضوح ومهنية',
              'أرسل الرد - سيتلقى الطالب إشعاراً فورياً'
            ]
          },
          {
            subtitle: 'إدارة المحادثات',
            steps: [
              'عرض تاريخ المحادثات مع كل طالب',
              'تنظيم الرسائل حسب الأولوية والحالة',
              'حذف الرسائل غير المهمة لتنظيم صندوق الوارد'
            ]
          }
        ]
      },
      {
        id: 'earnings',
        title: 'إدارة الأرباح والمدفوعات',
        icon: CurrencyDollarIcon,
        description: 'تتبع أرباحك وطلب المدفوعات',
        content: [
          {
            subtitle: 'تتبع الأرباح',
            steps: [
              'انتقل إلى صفحة "الأرباح" لعرض ملخص شامل',
              'راجع الأرباح من المشاريع المباعة (40% من سعر البيع)',
              'تتبع الأرباح من مكالمات الفيديو المكتملة',
              'عرض الأرباح الشهرية والإجمالية'
            ]
          },
          {
            subtitle: 'طلب سحب الأرباح',
            steps: [
              'انتقل إلى "طلب دفع" عندما تصل أرباحك إلى 100 ر.س',
              'أدخل المبلغ المطلوب سحبه',
              'املأ تفاصيل الحساب البنكي بدقة',
              'أرسل الطلب - ستتم المعالجة خلال 3-5 أيام عمل'
            ]
          },
          {
            subtitle: 'تفاصيل نظام الأرباح',
            points: [
              'تحصل على 40% من سعر كل مشروع يتم شراؤه',
              'تحصل على 40% من قيمة نقاط المكالمات المستخدمة',
              'الحد الأدنى للسحب 100 ر.س',
              'المدفوعات تتم عبر التحويل البنكي',
              'يتم احتساب الأرباح فور إتمام المعاملة'
            ]
          }
        ]
      },
      {
        id: 'dashboard',
        title: 'لوحة تحكم المعلم',
        icon: ChartBarIcon,
        description: 'فهم وإدارة لوحة التحكم الخاصة بك',
        content: [
          {
            subtitle: 'نظرة عامة على الإحصائيات',
            points: [
              'عدد المشاريع الإجمالي والمعتمدة',
              'عدد المكالمات المكتملة والمعلقة',
              'ملخص الأرباح الشهرية والإجمالية',
              'عدد الرسائل غير المقروءة'
            ]
          },
          {
            subtitle: 'الإجراءات السريعة',
            steps: [
              'إنشاء مشروع جديد مباشرة من اللوحة',
              'عرض الرسائل غير المقروءة',
              'مراجعة المكالمات المعلقة',
              'الوصول السريع لطلب سحب الأرباح'
            ]
          }
        ]
      },
      {
        id: 'best-practices',
        title: 'أفضل الممارسات',
        icon: CheckBadgeIcon,
        description: 'نصائح لتحقيق أفضل النتائج كمعلم',
        content: [
          {
            subtitle: 'إنشاء مشاريع عالية الجودة',
            tips: [
              'اكتب عناوين واضحة وجذابة للمشاريع',
              'قدم وصفاً مفصلاً وشاملاً للمحتوى',
              'استخدم صوراً مصغرة عالية الجودة',
              'نظم المحتوى في أقسام منطقية ومتسلسلة',
              'أرفق ملفات PDF مفيدة ومنظمة'
            ]
          },
          {
            subtitle: 'التفاعل مع الطلاب',
            tips: [
              'رد على رسائل الطلاب خلال 24 ساعة',
              'كن مهنياً ومفيداً في ردودك',
              'قدم ملاحظات بناءة ومفصلة',
              'شجع الطلاب على طرح الأسئلة',
              'استخدم أمثلة عملية في شرحك'
            ]
          },
          {
            subtitle: 'تحسين التقييمات',
            tips: [
              'اطلب من الطلاب تقييم مشاريعك',
              'استخدم التقييمات لتحسين المحتوى',
              'رد على التقييمات السلبية بإيجابية',
              'حافظ على جودة عالية في جميع مشاريعك'
            ]
          }
        ]
      }
    ],
    en: [
      {
        id: 'getting-started',
        title: 'Getting Started as a Teacher',
        icon: UserIcon,
        description: 'How to create a teacher account and start on the platform',
        content: [
          {
            subtitle: 'Creating a Teacher Account',
            steps: [
              'Go to the registration page and select "Teacher" as account type',
              'Fill in personal information: first name, last name, email address',
              'Enter your academic specialization (e.g., Computer Science, Engineering, Business)',
              'Specify your years of teaching experience',
              'Write a personal bio introducing yourself and your expertise',
              'Complete registration and verify your email address'
            ]
          },
          {
            subtitle: 'Setting Up Your Profile',
            steps: [
              'Upload a clear and professional profile picture',
              'Write a detailed bio about your teaching experience',
              'Set your availability status for video calls',
              'Add additional contact information if needed'
            ]
          }
        ]
      },
      {
        id: 'project-management',
        title: 'Educational Project Management',
        icon: AcademicCapIcon,
        description: 'Creating and managing educational projects',
        content: [
          {
            subtitle: 'Creating a New Project',
            steps: [
              'Navigate to "My Projects" and click "Create New Project"',
              'Fill in basic information: title, short description, full description',
              'Select appropriate category (Computer Science, Engineering, Business, etc.)',
              'Set difficulty level (Beginner, Intermediate, Advanced)',
              'Enter estimated hours to complete the project',
              'Upload an attractive thumbnail image',
              'Add relevant tags for better searchability',
              'Define project prerequisites',
              'Write expected learning outcomes'
            ]
          },
          {
            subtitle: 'Adding Project Sections',
            steps: [
              'After creating the project, go to "Project Sections" tab',
              'Click "Add Section" to create a new section',
              'Enter section title and description',
              'Write detailed section content',
              'Set section order in the project',
              'Upload helpful PDF files (optional)',
              'Save section and repeat for additional sections'
            ]
          },
          {
            subtitle: 'Managing Existing Projects',
            steps: [
              'View all your projects from "My Projects" page',
              'Use filters to show approved or pending projects',
              'Click "Edit" to update project information',
              'Add or modify project sections as needed',
              'Track project statistics: student count, ratings, views'
            ]
          }
        ]
      },
      {
        id: 'video-calls',
        title: 'Video Call Management',
        icon: PhoneIcon,
        description: 'Receiving and managing video call requests from students',
        content: [
          {
            subtitle: 'Receiving Call Requests',
            steps: [
              'Receive instant notifications when new call requests arrive',
              'Go to "My Calls" to view pending requests',
              'Review each request details: subject, description, requested time',
              'Accept or reject requests with optional notes'
            ]
          },
          {
            subtitle: 'Conducting Calls',
            steps: [
              'Join the call at the scheduled time',
              'Start the call officially when all participants are ready',
              'Use control tools: mute audio, turn off camera, share screen',
              'Interact with students via text chat',
              'End the call and add closing notes'
            ]
          },
          {
            subtitle: 'Managing Availability',
            steps: [
              'Update your availability status in profile settings',
              'Disable call reception when unavailable',
              'Review your weekly schedule for scheduled calls'
            ]
          }
        ]
      },
      {
        id: 'messaging',
        title: 'Messaging System',
        icon: ChatBubbleLeftRightIcon,
        description: 'Direct communication with students',
        content: [
          {
            subtitle: 'Receiving Student Messages',
            steps: [
              'Receive notifications when new messages arrive from students',
              'Go to "My Messages" to view all messages',
              'Click on any message to read the full content',
              'Use filters to search messages by status or priority'
            ]
          },
          {
            subtitle: 'Replying to Messages',
            steps: [
              'Click "Reply" on the desired message',
              'Write reply subject and specify if it\'s a response to previous message',
              'Write clear and professional reply content',
              'Send reply - student will receive instant notification'
            ]
          },
          {
            subtitle: 'Managing Conversations',
            steps: [
              'View conversation history with each student',
              'Organize messages by priority and status',
              'Delete unimportant messages to organize inbox'
            ]
          }
        ]
      },
      {
        id: 'earnings',
        title: 'Earnings and Payment Management',
        icon: CurrencyDollarIcon,
        description: 'Track your earnings and request payments',
        content: [
          {
            subtitle: 'Tracking Earnings',
            steps: [
              'Go to "Earnings" page for comprehensive overview',
              'Review earnings from sold projects (40% of sale price)',
              'Track earnings from completed video calls',
              'View monthly and total earnings'
            ]
          },
          {
            subtitle: 'Requesting Payouts',
            steps: [
              'Go to "Request Payout" when earnings reach 100 SAR',
              'Enter the amount you want to withdraw',
              'Fill in bank account details accurately',
              'Submit request - processing takes 3-5 business days'
            ]
          },
          {
            subtitle: 'Earnings System Details',
            points: [
              'Earn 40% from each project purchase',
              'Earn 40% from call points used',
              'Minimum withdrawal amount is 100 SAR',
              'Payments made via bank transfer',
              'Earnings calculated upon transaction completion'
            ]
          }
        ]
      },
      {
        id: 'dashboard',
        title: 'Teacher Dashboard',
        icon: ChartBarIcon,
        description: 'Understanding and managing your dashboard',
        content: [
          {
            subtitle: 'Statistics Overview',
            points: [
              'Total and approved project count',
              'Completed and pending call count',
              'Monthly and total earnings summary',
              'Unread message count'
            ]
          },
          {
            subtitle: 'Quick Actions',
            steps: [
              'Create new project directly from dashboard',
              'View unread messages',
              'Review pending calls',
              'Quick access to payout requests'
            ]
          }
        ]
      },
      {
        id: 'best-practices',
        title: 'Best Practices',
        icon: CheckBadgeIcon,
        description: 'Tips for achieving the best results as a teacher',
        content: [
          {
            subtitle: 'Creating High-Quality Projects',
            tips: [
              'Write clear and engaging project titles',
              'Provide detailed and comprehensive content descriptions',
              'Use high-quality thumbnail images',
              'Organize content in logical, sequential sections',
              'Attach useful and well-organized PDF files'
            ]
          },
          {
            subtitle: 'Student Interaction',
            tips: [
              'Respond to student messages within 24 hours',
              'Be professional and helpful in your responses',
              'Provide constructive and detailed feedback',
              'Encourage students to ask questions',
              'Use practical examples in your explanations'
            ]
          },
          {
            subtitle: 'Improving Ratings',
            tips: [
              'Ask students to rate your projects',
              'Use feedback to improve content',
              'Respond positively to negative reviews',
              'Maintain high quality across all projects'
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
          <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl flex items-center justify-center mx-auto mb-6">
            <AcademicCapIcon className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            {language === 'ar' ? 'دليل المعلمين' : 'Teachers Guide'}
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
            {language === 'ar'
              ? 'دليل شامل لاستخدام جميع ميزات المنصة كمعلم'
              : 'Comprehensive guide to using all platform features as a teacher'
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

export default TeachersGuide;