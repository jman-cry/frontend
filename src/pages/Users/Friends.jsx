import React, { useState, useEffect } from "react";
import { useTheme } from "../../contexts/ThemeContext";
import { useNotification } from "../../contexts/NotificationContext";
import { studentApi } from "../../api/studentApi";
import FriendList from "../../components/users/FriendList";
import FormInput from "../../components/common/FormInput";
import Loader from "../../components/common/Loader";
import {
  UserIcon,
  UserGroupIcon,
  UserPlusIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const Friends = () => {
  const { language } = useTheme();
  const { showError, showSuccess } = useNotification();

  const [friends, setFriends] = useState([]);
  const [friendRequests, setFriendRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchEmail, setSearchEmail] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [foundUser, setFoundUser] = useState(null);

  useEffect(() => {
    fetchFriendsData();
  }, []);

  const fetchFriendsData = async () => {
    try {
      setLoading(true);

      const [friendsResponse, requestsResponse] = await Promise.all([
        studentApi.getFriends(),
        studentApi.getFriendRequests(),
      ]);

      setFriends(friendsResponse.data);
      setFriendRequests(requestsResponse.data);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في تحميل بيانات الأصدقاء"
            : "Failed to load friends data")
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSearchUser = async () => {
    if (!searchEmail.trim()) {
      showError(
        language === "ar"
          ? "يرجى إدخال بريد إلكتروني"
          : "Please enter an email address"
      );
      return;
    }

    try {
      setSearchLoading(true);
      setFoundUser(null);

      const response = await studentApi.searchUserByEmail(searchEmail);
      setFoundUser(response.data);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar" ? "لم يتم العثور على المستخدم" : "User not found")
      );
      setFoundUser(null);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleSendRequest = async (userId) => {
    try {
      await studentApi.sendFriendRequest(userId);
      showSuccess(
        language === "ar" ? "تم إرسال طلب الصداقة" : "Friend request sent"
      );
      setSearchEmail("");
      setFoundUser(null);
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في إرسال طلب الصداقة"
            : "Failed to send friend request")
      );
    }
  };

  const handleAcceptRequest = async (requestId, status) => {
    try {
      await studentApi.respondToFriendRequest(requestId, status);
      showSuccess(
        language === "ar" ? "تم قبول طلب الصداقة" : "Friend request accepted"
      );
      fetchFriendsData();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في الرد على الطلب"
            : "Failed to respond to request")
      );
    }
  };

  const handleRejectRequest = async (requestId, status) => {
    try {
      await studentApi.respondToFriendRequest(requestId, status);
      showSuccess(
        language === "ar" ? "تم رفض طلب الصداقة" : "Friend request rejected"
      );
      fetchFriendsData();
    } catch (error) {
      showError(
        error.response?.data?.message ||
          (language === "ar"
            ? "فشل في الرد على الطلب"
            : "Failed to respond to request")
      );
    }
  };

  const handleRemoveFriend = async (friendId) => {
    if (
      window.confirm(
        language === "ar"
          ? "هل أنت متأكد من إزالة هذا الصديق؟"
          : "Are you sure you want to remove this friend?"
      )
    ) {
      try {
        await studentApi.removeFriend(friendId);
        showSuccess(language === "ar" ? "تم إزالة الصديق" : "Friend removed");
        fetchFriendsData();
      } catch (error) {
        showError(
          error.response?.data?.message ||
            (language === "ar"
              ? "فشل في إزالة الصديق"
              : "Failed to remove friend")
        );
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Loader
          size="lg"
          text={
            language === "ar"
              ? "جاري تحميل بيانات الأصدقاء..."
              : "Loading friends data..."
          }
        />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            {language === "ar" ? "الأصدقاء" : "Friends"}
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {language === "ar"
              ? "إدارة أصدقائك وطلبات الصداقة"
              : "Manage your friends and friend requests"}
          </p>
        </div>
      </div>

      {/* Add Friend */}
      <div className="card p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          {language === "ar" ? "إضافة صديق جديد" : "Add New Friend"}
        </h3>

        <div className="space-y-4">
          <div className="flex space-x-4 rtl:space-x-reverse">
            <FormInput
              type="email"
              value={searchEmail}
              onChange={(e) => setSearchEmail(e.target.value)}
              placeholder={
                language === "ar"
                  ? "البريد الإلكتروني للصديق"
                  : "Friend's email address"
              }
              leftIcon={<MagnifyingGlassIcon className="w-5 h-5" />}
              className="flex-1"
              disabled={searchLoading}
            />
            <button
              onClick={handleSearchUser}
              disabled={!searchEmail.trim() || searchLoading}
              className="btn-outline flex items-center px-6"
            >
              {searchLoading ? (
                <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
              ) : (
                <MagnifyingGlassIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              )}
              {language === "ar" ? "بحث" : "Search"}
            </button>
          </div>

          {/* Found User Display */}
          {foundUser && (
            <div className="card p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3 rtl:space-x-reverse">
                  {foundUser.profileImage ? (
                    <img
                      src={foundUser.profileImage}
                      alt={`${foundUser.firstName} ${foundUser.lastName}`}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-gray-400" />
                    </div>
                  )}
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {foundUser.firstName} {foundUser.lastName}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {foundUser.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleSendRequest(foundUser._id)}
                  className="btn-primary flex items-center"
                >
                  <UserPlusIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {language === "ar" ? "إرسال طلب" : "Send Request"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Friends List */}
      <FriendList
        friends={friends}
        friendRequests={friendRequests}
        onAcceptRequest={handleAcceptRequest}
        onRejectRequest={handleRejectRequest}
        onRemoveFriend={handleRemoveFriend}
        loading={false}
      />
    </div>
  );
};

export default Friends;
