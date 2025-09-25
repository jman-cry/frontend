import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { courseApi } from "../../api/courseApi";
import io from "socket.io-client";
import {
  PhoneIcon,
  PhoneXMarkIcon,
  MicrophoneIcon,
  VideoCameraIcon,
  SpeakerWaveIcon,
  ChatBubbleLeftIcon,
  UserGroupIcon,
  ComputerDesktopIcon,
  UserIcon,
  PlayIcon,
  StopIcon,
} from "@heroicons/react/24/outline";

const CourseVideoRoom = () => {
  const { courseId, sessionId } = useParams();
  const navigate = useNavigate();
  const { language } = useTheme();
  const { user } = useAuth();
  const { showError, showSuccess } = useNotification();

  // Refs for video elements and WebRTC
  const localVideoRef = useRef(null);
  const remoteVideosRef = useRef({});
  const chatRef = useRef(null);
  const peerConnectionsRef = useRef({});
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);
  const socketRef = useRef(null);

  // State management
  const [sessionData, setSessionData] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isSpeakerOn, setIsSpeakerOn] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [participants, setParticipants] = useState([]);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [sessionDuration, setSessionDuration] = useState(0);
  const [connectionStates, setConnectionStates] = useState({});
  const [isInitializing, setIsInitializing] = useState(true);

  // WebRTC configuration
  const rtcConfiguration = {
    iceServers: [
      {
        urls: import.meta.env.VITE_WEBRTC_STUN_SERVER || "stun:stun.relay.metered.ca:80",
      },
      ...(import.meta.env.VITE_WEBRTC_TURN_SERVER
        ? [
            {
              urls: import.meta.env.VITE_WEBRTC_TURN_SERVER,
              username: import.meta.env.VITE_WEBRTC_TURN_USERNAME,
              credential: import.meta.env.VITE_WEBRTC_TURN_PASSWORD,
            },
          ]
        : []),
    ],
  };

  // Timer for session duration
  useEffect(() => {
    let interval;
    if (isConnected && sessionData?.status === 'ongoing') {
      interval = setInterval(() => {
        setSessionDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected, sessionData?.status]);

  // Initialize session when component mounts
  useEffect(() => {
    console.log("🚀 CourseVideoRoom component mounted for session:", sessionId);
    initializeSession();

    return () => {
      console.log("🧹 CourseVideoRoom component unmounting, cleaning up...");
      cleanup();
    };
  }, [courseId, sessionId]);

  const initializeSession = async () => {
    try {
      console.log("🎬 Initializing course session:", sessionId);
      setIsInitializing(true);

      // Join session first
      console.log("📞 Joining course session...");
      const joinResponse = await courseApi.joinSession(courseId, sessionId);
      setSessionData(joinResponse.data.session);
      console.log("✅ Session joined successfully:", joinResponse.data);

      // Initialize Socket.IO connection
      console.log("🔌 Initializing Socket.IO connection...");
      await initializeSocket(joinResponse.data.roomId);

      // Initialize WebRTC
      console.log("🎥 Initializing WebRTC...");
      await initializeWebRTC();
    } catch (error) {
      console.error("Session initialization error:", error);
      showError(
        language === "ar" ? "فشل في تحميل الجلسة" : "Failed to load session"
      );
      navigate("/courses");
    } finally {
      setIsInitializing(false);
    }
  };

  const initializeSocket = async (roomId) => {
    return new Promise((resolve, reject) => {
      try {
        const token = localStorage.getItem("token");
        console.log("🔑 Using auth token for socket connection:", token ? "✅ Found" : "❌ Missing");

        socketRef.current = io(
          import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
          {
            auth: { token },
            transports: ["websocket", "polling"],
          }
        );

        const socket = socketRef.current;

        socket.on("connect", () => {
          console.log("✅ Socket connected:", socket.id);
          setupSocketListeners();
          
          // Join the course session room
          socket.emit("join_course_session", { courseId, sessionId });
          resolve();
        });

        socket.on("connect_error", (error) => {
          console.error("❌ Socket connection error:", error);
          reject(error);
        });

        socket.on("disconnect", (reason) => {
          console.log("🔌 Socket disconnected:", reason);
          setIsConnected(false);
        });
      } catch (error) {
        reject(error);
      }
    });
  };

  const setupSocketListeners = () => {
    const socket = socketRef.current;
    if (!socket) return;

    // Receive current participants when joining
    socket.on("session_participants", (data) => {
      console.log("📋 Received session participants:", data);
      setParticipants(data.participants || []);

      // Establish peer connections with existing participants
      if (data.participants && data.participants.length > 0) {
        data.participants.forEach(async (participant) => {
          if (participant.userId !== user._id) {
            console.log("🔗 Creating peer connection with existing participant:", participant.userId);
            try {
              await createPeerConnection(participant.userId);
            } catch (error) {
              console.error("Error establishing connection with existing participant:", participant.userId, error);
            }
          }
        });
      }
    });

    // Participant joined
    socket.on("participant_joined", async (data) => {
      console.log("👤 Participant joined:", data);
      setParticipants((prev) => {
        const exists = prev.find((p) => p.userId === data.userId);
        if (!exists) {
          return [...prev, data];
        }
        return prev;
      });

      // Create peer connection and offer if we're not the one who just joined
      if (data.userId !== user._id) {
        console.log("🔗 Creating peer connection and offer for:", data.userId);
        await createPeerConnection(data.userId);
        await createOffer(data.userId);
      }
    });

    // Participant left
    socket.on("participant_left", (data) => {
      console.log("👤 Participant left:", data);
      setParticipants((prev) => prev.filter((p) => p.userId !== data.userId));

      // Clean up peer connection
      if (peerConnectionsRef.current[data.userId]) {
        peerConnectionsRef.current[data.userId].close();
        delete peerConnectionsRef.current[data.userId];

        setRemoteStreams((prev) => {
          const newStreams = { ...prev };
          delete newStreams[data.userId];
          return newStreams;
        });
      }
    });

    // WebRTC signaling
    socket.on("course_offer", async (data) => {
      console.log("📥 Received course offer from:", data.from);
      await handleOffer(data.offer, data.from);
    });

    socket.on("course_answer", async (data) => {
      console.log("📥 Received course answer from:", data.from);
      await handleAnswer(data.answer, data.from);
    });

    socket.on("course_ice_candidate", async (data) => {
      console.log("🧊 Received course ICE candidate from:", data.from);
      await handleIceCandidate(data.candidate, data.from);
    });

    // Chat messages
    socket.on("course_chat_message", (message) => {
      console.log("💬 Received course chat message:", message);
      setChatMessages((prev) => [...prev, message]);

      setTimeout(() => {
        if (chatRef.current) {
          chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
      }, 100);
    });

    // Media control updates
    socket.on("participant_media_changed", (data) => {
      console.log("🎥 Participant media changed:", data);
    });

    // Screen sharing events
    socket.on("course_screen_share_started", (data) => {
      console.log("🖥️ Course screen share started by:", data.userId);
    });

    socket.on("course_screen_share_stopped", (data) => {
      console.log("🖥️ Course screen share stopped by:", data.userId);
    });
  };

  const initializeWebRTC = async () => {
    try {
      console.log("🎥 Initializing WebRTC for course session...");

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      localStreamRef.current = stream;
      console.log("✅ Local media stream acquired successfully");

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        console.log("✅ Local video element updated");
      }

      setIsConnected(true);
      showSuccess(
        language === "ar" ? "تم الاتصال بنجاح" : "Connected successfully"
      );
    } catch (error) {
      console.error("WebRTC initialization error:", error);
      showError(
        language === "ar"
          ? "فشل في الوصول للكاميرا والميكروفون"
          : "Failed to access camera and microphone"
      );
    }
  };

  const createPeerConnection = async (userId) => {
    try {
      console.log("🔗 Creating RTCPeerConnection for user:", userId);

      const peerConnection = new RTCPeerConnection(rtcConfiguration);
      peerConnectionsRef.current[userId] = peerConnection;

      // Add local stream tracks
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          peerConnection.addTrack(track, localStreamRef.current);
          console.log("📤 Added local", track.kind, "track to peer connection for:", userId);
        });
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          console.log("🧊 Sending ICE candidate to user:", userId);
          socketRef.current.emit("course_ice_candidate", {
            candidate: event.candidate,
            roomId: sessionData?.roomId,
            to: userId,
          });
        }
      };

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        console.log("📥 Received remote track from user:", userId);
        const [remoteStream] = event.streams;
        console.log("📥 Remote stream received for user:", userId, "with", remoteStream.getTracks().length, "tracks");

        setRemoteStreams((prev) => ({
          ...prev,
          [userId]: remoteStream,
        }));
      };

      // Monitor connection state
      peerConnection.onconnectionstatechange = () => {
        const state = peerConnection.connectionState;
        console.log(`🔄 Peer connection state for ${userId}:`, state);

        setConnectionStates((prev) => ({
          ...prev,
          [userId]: state,
        }));
      };

      return peerConnection;
    } catch (error) {
      console.error("Error creating peer connection for", userId, ":", error);
      throw error;
    }
  };

  const createOffer = async (userId) => {
    try {
      const peerConnection = peerConnectionsRef.current[userId];
      if (!peerConnection || !socketRef.current) return;

      console.log("📤 Creating WebRTC offer for user:", userId);

      const offer = await peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });

      await peerConnection.setLocalDescription(offer);
      console.log("✅ Local description (offer) set for user:", userId);

      socketRef.current.emit("course_offer", {
        offer: offer,
        roomId: sessionData?.roomId,
        to: userId,
      });

      console.log("📤 Course offer sent via Socket.IO to user:", userId);
    } catch (error) {
      console.error("Error creating offer for", userId, ":", error);
    }
  };

  const handleOffer = async (offer, fromUserId) => {
    try {
      console.log("📥 Processing WebRTC offer from:", fromUserId);

      if (!peerConnectionsRef.current[fromUserId]) {
        await createPeerConnection(fromUserId);
      }

      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection || !socketRef.current) return;

      await peerConnection.setRemoteDescription(new RTCSessionDescription(offer));
      console.log("✅ Remote description (offer) set for user:", fromUserId);

      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      console.log("✅ Local description (answer) set for user:", fromUserId);

      socketRef.current.emit("course_answer", {
        answer: answer,
        roomId: sessionData?.roomId,
        to: fromUserId,
      });

      console.log("📤 Course answer sent via Socket.IO to user:", fromUserId);
    } catch (error) {
      console.error("Error handling offer from", fromUserId, ":", error);
    }
  };

  const handleAnswer = async (answer, fromUserId) => {
    try {
      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection) return;

      console.log("📥 Processing WebRTC answer from:", fromUserId);

      await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
      console.log("✅ Remote description (answer) set for user:", fromUserId);
    } catch (error) {
      console.error("Error handling answer from", fromUserId, ":", error);
    }
  };

  const handleIceCandidate = async (candidate, fromUserId) => {
    try {
      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection) return;

      console.log("🧊 Adding ICE candidate from:", fromUserId);

      if (candidate && candidate.candidate) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        console.log("✅ ICE candidate added for user:", fromUserId);
      }
    } catch (error) {
      console.error("Error adding ICE candidate from", fromUserId, ":", error);
    }
  };

  // Media controls
  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = isMuted;
      });

      if (socketRef.current) {
        socketRef.current.emit("course_media_control", {
          roomId: sessionData?.roomId,
          type: "audio",
          enabled: isMuted,
        });
      }
    }
    setIsMuted(!isMuted);
  };

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks();
      videoTracks.forEach((track) => {
        track.enabled = isVideoOff;
      });

      if (socketRef.current) {
        socketRef.current.emit("course_media_control", {
          roomId: sessionData?.roomId,
          type: "video",
          enabled: isVideoOff,
        });
      }
    }
    setIsVideoOff(!isVideoOff);
  };

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });

        screenStreamRef.current = screenStream;
        localStreamRef.current = screenStream;

        // Replace video track in all peer connections
        const videoTrack = screenStream.getVideoTracks()[0];
        Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
          const sender = peerConnection
            .getSenders()
            .find((s) => s.track && s.track.kind === "video");
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        videoTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);

        if (socketRef.current) {
          socketRef.current.emit("start_course_screen_share", {
            roomId: sessionData?.roomId,
          });
        }
      } else {
        stopScreenShare();
      }
    } catch (error) {
      console.error("Screen sharing error:", error);
      showError(
        language === "ar" ? "فشل في مشاركة الشاشة" : "Failed to share screen"
      );
    }
  };

  const stopScreenShare = async () => {
    try {
      if (screenStreamRef.current) {
        screenStreamRef.current.getTracks().forEach((track) => track.stop());
        screenStreamRef.current = null;
      }

      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = cameraStream;

      const videoTrack = cameraStream.getVideoTracks()[0];
      Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
        const sender = peerConnection
          .getSenders()
          .find((s) => s.track && s.track.kind === "video");
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      });

      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStream;
      }

      setIsScreenSharing(false);

      if (socketRef.current) {
        socketRef.current.emit("stop_course_screen_share", {
          roomId: sessionData?.roomId,
        });
      }
    } catch (error) {
      console.error("Error stopping screen share:", error);
    }
  };

  const startSession = async () => {
    try {
      if (user?.role === "teacher") {
        await courseApi.startSession(courseId, sessionId);
        setSessionData((prev) => ({
          ...prev,
          status: "ongoing",
          startedAt: new Date(),
        }));
        showSuccess(
          language === "ar" ? "تم بدء الجلسة" : "Session started successfully"
        );
      }
    } catch (error) {
      console.error("Error starting session:", error);
      showError(
        language === "ar" ? "فشل في بدء الجلسة" : "Failed to start session"
      );
    }
  };

  const endSession = async () => {
    try {
      if (user?.role === "teacher") {
        await courseApi.endSession(courseId, sessionId);
      }

      // Leave the session
      if (socketRef.current) {
        socketRef.current.emit("leave_course_session", { roomId: sessionData?.roomId });
      }

      showSuccess(language === "ar" ? "تم إنهاء الجلسة" : "Session ended");
      navigate("/courses");
    } catch (error) {
      console.error("Error ending session:", error);
      showError(
        language === "ar" ? "فشل في إنهاء الجلسة" : "Failed to end session"
      );
      navigate("/courses");
    }
  };

  const sendMessage = () => {
    if (newMessage.trim() && socketRef.current) {
      socketRef.current.emit("course_chat_message", {
        text: newMessage.trim(),
        roomId: sessionData?.roomId,
      });
      setNewMessage("");
    }
  };

  const cleanup = () => {
    console.log("🧹 Cleaning up course session...");

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
    }

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
    }

    Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
      peerConnection.close();
    });

    if (socketRef.current) {
      socketRef.current.emit("leave_course_session", { roomId: sessionData?.roomId });
      socketRef.current.disconnect();
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  // Render video grid for up to 10 students + 1 teacher
  const renderVideoGrid = () => {
    const totalParticipants = participants.length + 1; // +1 for local user
    
    // Determine grid layout based on participant count
    let gridCols = "grid-cols-1";
    if (totalParticipants <= 2) {
      gridCols = "grid-cols-1 md:grid-cols-2";
    } else if (totalParticipants <= 4) {
      gridCols = "grid-cols-2";
    } else if (totalParticipants <= 6) {
      gridCols = "grid-cols-2 md:grid-cols-3";
    } else if (totalParticipants <= 9) {
      gridCols = "grid-cols-3";
    } else {
      gridCols = "grid-cols-3 lg:grid-cols-4";
    }

    return (
      <div className={`grid ${gridCols} gap-4 h-full`}>
        {/* Local Video */}
        <div className="relative bg-gray-800 rounded-lg overflow-hidden">
          <video
            ref={localVideoRef}
            className="w-full h-full object-cover"
            autoPlay
            muted
            playsInline
          />
          {isVideoOff && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <div className="text-center text-white">
                <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                  <UserIcon className="w-6 h-6 text-gray-400" />
                </div>
                <p className="text-xs">
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
            </div>
          )}
          <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
            {language === "ar" ? "أنت" : "You"} 
            {user?.role === 'teacher' && ` (${language === 'ar' ? 'المعلم' : 'Teacher'})`}
          </div>
        </div>

        {/* Remote Videos */}
        {participants.map((participant) => (
          <div
            key={participant.userId}
            className="relative bg-gray-800 rounded-lg overflow-hidden"
          >
            {remoteStreams[participant.userId] ? (
              <video
                ref={(el) => {
                  if (el) {
                    remoteVideosRef.current[participant.userId] = el;
                  }
                }}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-2">
                    <UserIcon className="w-6 h-6 text-gray-400" />
                  </div>
                  <p className="text-xs">{participant.userName}</p>
                  <p className="text-xs text-gray-400">
                    {connectionStates[participant.userId] === "connected"
                      ? language === "ar" ? "متصل" : "Connected"
                      : language === "ar" ? "جاري الاتصال..." : "Connecting..."}
                  </p>
                </div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
              {participant.userName}
              {participant.role === 'teacher' && ` (${language === 'ar' ? 'المعلم' : 'Teacher'})`}
            </div>
          </div>
        ))}

        {/* Empty slots for remaining participants */}
        {totalParticipants < 11 &&
          Array.from({ length: 11 - totalParticipants }).map((_, index) => (
            <div
              key={`empty-${index}`}
              className="relative bg-gray-700 rounded-lg overflow-hidden border-2 border-dashed border-gray-600"
            >
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-gray-400">
                  <UserIcon className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-xs">
                    {language === "ar" ? "في انتظار مشارك" : "Waiting for participant"}
                  </p>
                </div>
              </div>
            </div>
          ))}
      </div>
    );
  };

  // Show loading screen during initialization
  if (isInitializing) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-medium">
            {language === "ar" ? "جاري تحضير الجلسة..." : "Preparing session..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col">
      {/* Header */}
      <div className="bg-gray-800 text-white p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3 rtl:space-x-reverse">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <VideoCameraIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold">
              {sessionData?.title || (language === "ar" ? "جلسة تعليمية" : "Course Session")}
            </h1>
            <p className="text-sm text-gray-300">
              {formatDuration(sessionDuration)} • {participants.length + 1}/11 {language === "ar" ? "مشاركين" : "participants"}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-2 rounded-lg transition-colors duration-200 ${
              showChat ? "bg-blue-600 hover:bg-blue-700" : "hover:bg-gray-700"
            }`}
          >
            <ChatBubbleLeftIcon className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        {/* Video Area */}
        <div className="flex-1 p-4">{renderVideoGrid()}</div>

        {/* Chat Sidebar */}
        {showChat && (
          <div className="w-80 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700 flex flex-col">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {language === "ar" ? "الدردشة" : "Chat"}
              </h3>
            </div>

            <div ref={chatRef} className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender._id === user._id ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-xs px-3 py-2 rounded-lg text-sm ${
                      message.sender._id === user._id
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                    }`}
                  >
                    {message.sender._id !== user._id && (
                      <p className="text-xs opacity-75 mb-1">
                        {message.sender.firstName}
                        {message.sender.role === 'teacher' && ` (${language === 'ar' ? 'المعلم' : 'Teacher'})`}
                      </p>
                    )}
                    <p>{message.text}</p>
                    <p className="text-xs opacity-75 mt-1">
                      {new Date(message.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}

              {chatMessages.length === 0 && (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  <ChatBubbleLeftIcon className="w-8 h-8 mx-auto mb-2" />
                  <p className="text-sm">
                    {language === "ar" ? "لا توجد رسائل بعد" : "No messages yet"}
                  </p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex space-x-2 rtl:space-x-reverse">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={
                    language === "ar" ? "اكتب رسالة..." : "Type a message..."
                  }
                  className="flex-1 form-input"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      sendMessage();
                    }
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!newMessage.trim()}
                  className="btn-primary px-3"
                >
                  {language === "ar" ? "إرسال" : "Send"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-4">
        {/* Session Status and Start Button */}
        {user?.role === "teacher" && sessionData?.status !== "ongoing" && (
          <div className="flex items-center justify-center mb-4">
            <div className="bg-yellow-600 text-white px-4 py-2 rounded-lg flex items-center space-x-3 rtl:space-x-reverse">
              <div className="w-3 h-3 bg-yellow-300 rounded-full animate-pulse"></div>
              <span className="font-medium">
                {language === "ar" ? "الجلسة جاهزة للبدء" : "Session ready to start"}
              </span>
              <button
                onClick={startSession}
                className="bg-white text-yellow-600 px-4 py-1 rounded-md font-medium hover:bg-gray-100 transition-colors duration-200 flex items-center"
              >
                <PlayIcon className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                {language === "ar" ? "بدء الجلسة" : "Start Session"}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center space-x-6 rtl:space-x-reverse">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isMuted ? "bg-red-600 hover:bg-red-700" : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={language === "ar" ? (isMuted ? "إلغاء كتم الصوت" : "كتم الصوت") : (isMuted ? "Unmute" : "Mute")}
          >
            <MicrophoneIcon className={`w-6 h-6 ${isMuted ? "text-white" : "text-gray-300"}`} />
          </button>

          {/* Video Button */}
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isVideoOff ? "bg-red-600 hover:bg-red-700" : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={language === "ar" ? (isVideoOff ? "تشغيل الكاميرا" : "إيقاف الكاميرا") : (isVideoOff ? "Turn on camera" : "Turn off camera")}
          >
            <VideoCameraIcon className={`w-6 h-6 ${isVideoOff ? "text-white" : "text-gray-300"}`} />
          </button>

          {/* Screen Share Button */}
          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isScreenSharing ? "bg-blue-600 hover:bg-blue-700" : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={language === "ar" ? (isScreenSharing ? "إيقاف مشاركة الشاشة" : "مشاركة الشاشة") : (isScreenSharing ? "Stop screen sharing" : "Share screen")}
          >
            <ComputerDesktopIcon className={`w-6 h-6 ${isScreenSharing ? "text-white" : "text-gray-300"}`} />
          </button>

          {/* End Session Button */}
          <button
            onClick={endSession}
            className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-colors duration-200"
            title={language === "ar" ? "إنهاء الجلسة" : "End session"}
          >
            {user?.role === 'teacher' ? (
              <StopIcon className="w-6 h-6 text-white" />
            ) : (
              <PhoneXMarkIcon className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        {/* Session Info */}
        <div className="mt-4 text-center text-gray-300 text-sm">
          <div className="mb-2">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
              sessionData?.status === "ongoing"
                ? "bg-green-600 text-white"
                : "bg-yellow-600 text-white"
            }`}>
              {sessionData?.status === "ongoing" && (language === 'ar' ? 'الجلسة جارية' : 'Session in progress')}
              {sessionData?.status === "scheduled" && (language === 'ar' ? 'جاهز للبدء' : 'Ready to start')}
            </span>
          </div>

          <p>
            {language === "ar" ? "مدة الجلسة:" : "Session duration:"} {formatDuration(sessionDuration)}
          </p>
          <div className="flex items-center justify-center mt-2 space-x-4 rtl:space-x-reverse">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <UserGroupIcon className="w-4 h-4" />
              <span>
                {participants.length + 1} {language === "ar" ? "مشاركين" : "participants"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseVideoRoom;