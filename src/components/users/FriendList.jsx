import React, { useState } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { formatDate } from "../../utils/formatDate";
import { SkeletonLoader } from "../common/Loader";
import {
  UserIcon,
  UserPlusIcon,
  CheckIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

const FriendList = ({
  friends = [],
  friendRequests = [],
  onAcceptRequest,
  onRejectRequest,
  onRemoveFriend,
  loading = false,
  className = "",
}) => {
  const { language } = useTheme();
  const { showSuccess, showError } = useNotification();

  const [activeTab, setActiveTab] = useState("friends");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredFriends = friends.filter((friend) =>
    `${friend.firstName} ${friend.lastName}`
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  const handleAcceptRequest = async (requestId) => {
    try {
      await onAcceptRequest(requestId, "accepted");
      showSuccess(
        language === "ar" ? "تم قبول طلب الصداقة" : "Friend request accepted"
      );
    } catch (error) {
      showError(
        language === "ar" ? "فشل في قبول الطلب" : "Failed to accept request"
      );
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await onRejectRequest(requestId, "rejected");
      showSuccess(
        language === "ar" ? "تم رفض طلب الصداقة" : "Friend request rejected"
      );
    } catch (error) {
      showError(
        language === "ar" ? "فشل في رفض الطلب" : "Failed to reject request"
      );
    }
  };

  const tabs = [
    {
      id: "friends",
      name: language === "ar" ? "الأصدقاء" : "Friends",
      count: friends.length,
    },
    {
      id: "requests",
      name: language === "ar" ? "طلبات الصداقة" : "Friend Requests",
      count: friendRequests.length,
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8 rtl:space-x-reverse">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                py-2 px-1 border-b-2 font-medium text-sm transition-colors duration-200
                ${
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600 dark:text-primary-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }
              `}
            >
              {tab.name}
              {tab.count > 0 && (
                <span
                  className={`
                  ml-2 rtl:ml-0 rtl:mr-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-medium
                  ${
                    activeTab === tab.id
                      ? "bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                  }
                `}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Friends Tab */}
      {activeTab === "friends" && (
        <div className="space-y-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                language === "ar" ? "البحث في الأصدقاء..." : "Search friends..."
              }
              className="form-input pl-10 rtl:pl-3 rtl:pr-10"
            />
          </div>

          {/* Friends List */}
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="card p-4">
                  <SkeletonLoader lines={2} />
                </div>
              ))}
            </div>
          ) : filteredFriends.length === 0 ? (
            <div className="text-center py-12">
              <UserGroupIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {searchTerm
                  ? language === "ar"
                    ? "لا توجد نتائج"
                    : "No results found"
                  : language === "ar"
                  ? "لا توجد أصدقاء"
                  : "No friends yet"}
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {searchTerm
                  ? language === "ar"
                    ? "جرب مصطلح بحث مختلف"
                    : "Try a different search term"
                  : language === "ar"
                  ? "ابدأ بإضافة أصدقاء للتفاعل معهم"
                  : "Start adding friends to connect with them"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredFriends.map((friend) => (
                <div key={friend._id} className="card p-4">
                  <div className="flex items-center space-x-3 rtl:space-x-reverse">
                    {friend.profileImage ? (
                      <img
                        src={friend.profileImage}
                        alt={`${friend.firstName} ${friend.lastName}`}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                        <UserIcon className="w-6 h-6 text-gray-400" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-gray-900 dark:text-white truncate">
                        {friend.firstName} {friend.lastName}
                      </h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                        {friend.email}
                      </p>
                    </div>

                    {onRemoveFriend && (
                      <button
                        onClick={() => onRemoveFriend(friend._id)}
                        className="p-2 text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors duration-200"
                        title={
                          language === "ar" ? "إزالة صديق" : "Remove friend"
                        }
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Friend Requests Tab */}
      {activeTab === "requests" && (
        <div className="space-y-4">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="card p-4">
                  <SkeletonLoader lines={2} />
                </div>
              ))}
            </div>
          ) : friendRequests.length === 0 ? (
            <div className="text-center py-12">
              <UserPlusIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {language === "ar"
                  ? "لا توجد طلبات صداقة"
                  : "No friend requests"}
              </h3>
              <p className="text-gray-500 dark:text-gray-400">
                {language === "ar"
                  ? "لا توجد طلبات صداقة جديدة"
                  : "You have no pending friend requests"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {friendRequests.map((request) => (
                <div key={request._id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3 rtl:space-x-reverse">
                      {request.from.profileImage ? (
                        <img
                          src={request.from.profileImage}
                          alt={`${request.from.firstName} ${request.from.lastName}`}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                          <UserIcon className="w-6 h-6 text-gray-400" />
                        </div>
                      )}

                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">
                          {request.from.firstName} {request.from.lastName}
                        </h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {request.from.email}
                        </p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {formatDate(request.createdAt, {
                            language,
                            format: "short",
                          })}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <button
                        onClick={() => handleAcceptRequest(request._id)}
                        className="btn-success btn-sm flex items-center"
                        title={language === "ar" ? "قبول" : "Accept"}
                      >
                        <CheckIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleRejectRequest(request._id)}
                        className="btn-danger btn-sm flex items-center"
                        title={language === "ar" ? "رفض" : "Reject"}
                      >
                        <XMarkIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default FriendList;
