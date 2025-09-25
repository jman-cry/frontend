import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useNotification } from "../../contexts/NotificationContext";
import { videoCallApi } from "../../api/videoCallApi";
import io from "socket.io-client";
import {
  PhoneIcon,
  PhoneXMarkIcon,
  MicrophoneIcon,
  VideoCameraIcon,
  SpeakerWaveIcon,
  ChatBubbleLeftIcon,
  UserGroupIcon,
  Cog6ToothIcon,
  UserIcon,
  ComputerDesktopIcon,
} from "@heroicons/react/24/outline";

const CallRoom = () => {
  const { callId } = useParams();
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
  const [callData, setCallData] = useState(null);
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
  const [callDuration, setCallDuration] = useState(0);
  const [connectionStates, setConnectionStates] = useState({});
  const [isInitializing, setIsInitializing] = useState(true);
  const [isStartingCall, setIsStartingCall] = useState(false);
  const [isEndingCall, setIsEndingCall] = useState(false);

  // WebRTC configuration
  const rtcConfiguration = {
    iceServers: [
      {
        urls:
          import.meta.env.VITE_WEBRTC_STUN_SERVER ||
          "stun:stun.relay.metered.ca:80",
      },
      ...(import.meta.env.VITE_WEBRTC_TURN_SERVER
        ? [
            {
              urls: import.meta.env.VITE_WEBRTC_TURN_SERVER,
              username: import.meta.env.VITE_WEBRTC_TURN_USERNAME,
              credential: import.meta.env.VITE_WEBRTC_TURN_PASSWORD,
            },
            {
              urls: "turn:middle-east.relay.metered.ca:80",
              username: "556dc3e284ae1a947b6ce3b3",
              credential: "rmMpd50I47UKgFSc",
            },
            {
              urls: "turn:middle-east.relay.metered.ca:80?transport=tcp",
              username: "556dc3e284ae1a947b6ce3b3",
              credential: "rmMpd50I47UKgFSc",
            },
          ]
        : []),
    ],
  };

  // Timer for call duration
  useEffect(() => {
    let interval;
    if (isConnected) {
      interval = setInterval(() => {
        setCallDuration((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConnected]);

  // Initialize call when component mounts
  useEffect(() => {
    console.log("🚀 CallRoom component mounted for callId:", callId);
    initializeCall();

    // Cleanup function
    return () => {
      console.log("🧹 CallRoom component unmounting, cleaning up...");
      cleanup();
    };
  }, [callId]);

  const initializeCall = async () => {
    try {
      console.log("🎬 Initializing call for callId:", callId);
      setIsInitializing(true);

      // Fetch call details
      console.log("📞 Fetching call details...");
      const response = await videoCallApi.getCallDetails(callId);
      setCallData(response.data);
      console.log("✅ Call details loaded:", response.data);

      // Initialize Socket.IO connection
      console.log("🔌 Initializing Socket.IO connection...");
      await initializeSocket();

      // Initialize WebRTC
      console.log("🎥 Initializing WebRTC...");
      await initializeWebRTC();
    } catch (error) {
      console.error("Call initialization error:", error);
      showError(
        language === "ar" ? "فشل في تحميل المكالمة" : "Failed to load call"
      );
      navigate("/my-calls");
    } finally {
      setIsInitializing(false);
    }
  };

  const initializeSocket = async () => {
    return new Promise((resolve, reject) => {
      try {
        // Get auth token for socket authentication
        const token = localStorage.getItem("token");
        console.log(
          "🔑 Using auth token for socket connection:",
          token ? "✅ Found" : "❌ Missing"
        );

        // Initialize Socket.IO connection
        socketRef.current = io(
          import.meta.env.VITE_SOCKET_URL || "http://localhost:5000",
          {
            auth: {
              token: token,
            },
            transports: ["websocket", "polling"],
          }
        );
        console.log(
          "🔌 Socket.IO client created, connecting to:",
          import.meta.env.VITE_SOCKET_URL || "http://localhost:5000"
        );

        const socket = socketRef.current;

        // Connection events
        socket.on("connect", () => {
          console.log("✅ Socket connected:", socket.id);
          setupSocketListeners();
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
    socket.on("room_participants", (data) => {
      console.log("📋 Received current participants:", data);
      setParticipants(data.participants || []);

      // Establish peer connections with existing participants
      if (data.participants && data.participants.length > 0) {
        data.participants.forEach(async (participant) => {
          if (participant.userId !== user._id) {
            console.log(
              "🔗 Creating peer connection with existing participant:",
              participant.userId
            );
            try {
              await createPeerConnection(participant.userId);
              // Removed createOffer here to avoid signaling glare; existing participants will send offers via user_joined
            } catch (error) {
              console.error(
                "Error establishing connection with existing participant:",
                participant.userId,
                error
              );
            }
          }
        });
      }
    });

    // User joined the call
    socket.on("user_joined", async (data) => {
      console.log("👤 Received 'user_joined' event from server:", data);
      setParticipants((prev) => {
        const exists = prev.find((p) => p.userId === data.userId);
        if (!exists) {
          console.log("➕ Adding new participant to state:", data.userId);
          return [...prev, data];
        }
        console.log("⚠️ Participant already in state:", data.userId);
        return prev;
      });

      // If we're not the one who just joined, create an offer
      if (data.userId !== user._id) {
        console.log("🔗 Creating peer connection and offer for:", data.userId);
        await createPeerConnection(data.userId);
        await createOffer(data.userId);
      }
    });

    // User left the call
    socket.on("user_left", (data) => {
      console.log("👤 User left call:", data);
      setParticipants((prev) => prev.filter((p) => p.userId !== data.userId));

      // Clean up peer connection for this user
      if (peerConnectionsRef.current[data.userId]) {
        console.log(
          "🧹 Cleaning up peer connection and stream for:",
          data.userId
        );
        peerConnectionsRef.current[data.userId].close();
        delete peerConnectionsRef.current[data.userId];

        // Remove remote stream
        setRemoteStreams((prev) => {
          const newStreams = { ...prev };
          delete newStreams[data.userId];
          return newStreams;
        });
      }
    });

    // Received WebRTC offer
    socket.on("offer", async (data) => {
      console.log(
        "📥 Received offer from:",
        data.from,
        "for call:",
        data.callId
      );
      await handleOffer(data.offer, data.from);
    });

    // Received WebRTC answer
    socket.on("answer", async (data) => {
      console.log(
        "📥 Received answer from:",
        data.from,
        "for call:",
        data.callId
      );
      await handleAnswer(data.answer, data.from);
    });

    // Received ICE candidate
    socket.on("ice_candidate", async (data) => {
      console.log(
        "🧊 Received ICE candidate from:",
        data.from,
        "for call:",
        data.callId
      );
      await handleIceCandidate(data.candidate, data.from);
    });

    // Chat message received
    socket.on("chat_message", (message) => {
      console.log("💬 Received chat message:", message);
      setChatMessages((prev) => [...prev, message]);

      // Scroll to bottom
      setTimeout(() => {
        if (chatRef.current) {
          chatRef.current.scrollTop = chatRef.current.scrollHeight;
        }
      }, 100);
    });

    // Media control updates
    socket.on("user_media_changed", (data) => {
      console.log("🎥 User media changed:", data);
      // Update UI to show user's media state
    });

    // Screen sharing events
    socket.on("screen_share_started", (data) => {
      console.log("🖥️ Screen share started by:", data.userId);
    });

    socket.on("screen_share_stopped", (data) => {
      console.log("🖥️ Screen share stopped by:", data.userId);
    });
  };

  // Add useEffect to monitor participants state
  useEffect(() => {
    console.log("Current participants state:", participants);
    if (participants.length > 0) {
      console.log(
        "Participants are present, remote video should attempt to render."
      );
    } else {
      console.log(
        "No participants found - showing 'Waiting for participant...'"
      );
    }
  }, [participants]);

  // Dedicated useEffect to handle remote video srcObject assignment
  useEffect(() => {
    console.log(
      "🎥 Updating remote video srcObjects, remoteStreams:",
      remoteStreams
    );

    Object.entries(remoteStreams).forEach(([userId, stream]) => {
      const videoElement = remoteVideosRef.current[userId];
      if (videoElement && stream) {
        if (videoElement.srcObject !== stream) {
          console.log("🎥 Assigning stream to video element for user:", userId);
          videoElement.srcObject = stream;

          // Ensure video plays
          videoElement.play().catch((error) => {
            console.warn("Video play failed for user:", userId, error);
          });
        } else {
          console.log("🎥 Stream already assigned for user:", userId);
        }
      } else {
        console.log("🎥 Missing video element or stream for user:", userId, {
          hasVideoElement: !!videoElement,
          hasStream: !!stream,
        });
      }
    });
  }, [remoteStreams]);
  const initializeWebRTC = async () => {
    try {
      console.log("🎥 Initializing WebRTC...");

      // Get user media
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

      // Display local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        console.log("✅ Local video element updated");
      }

      // Join the call room via Socket.IO
      if (socketRef.current) {
        socketRef.current.emit("join_call", callId);
        console.log("📡 Emitted 'join_call' event for callId:", callId);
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

      // Create new RTCPeerConnection
      const peerConnection = new RTCPeerConnection(rtcConfiguration);
      peerConnectionsRef.current[userId] = peerConnection;
      console.log("✅ RTCPeerConnection created for user:", userId);

      // Add local stream tracks to peer connection
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          peerConnection.addTrack(track, localStreamRef.current);
          console.log(
            "📤 Added local",
            track.kind,
            "track to peer connection for:",
            userId
          );
        });
      }

      // Handle ICE candidates
      peerConnection.onicecandidate = (event) => {
        if (event.candidate && socketRef.current) {
          console.log("🧊 Sending ICE candidate to user:", userId);
          socketRef.current.emit("ice_candidate", {
            candidate: event.candidate,
            callId: callId,
            to: userId,
          });
        }
      };

      // Handle remote stream
      peerConnection.ontrack = (event) => {
        console.log("📥 Received remote track from user:", userId);
        const [remoteStream] = event.streams;
        console.log(
          "📥 Remote stream received for user:",
          userId,
          "with",
          remoteStream.getTracks().length,
          "tracks"
        );

        setRemoteStreams((prev) => ({
          ...prev,
          [userId]: remoteStream,
        }));
        console.log("✅ Remote stream added to state for user:", userId);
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

      // Monitor ICE connection state
      peerConnection.oniceconnectionstatechange = () => {
        const iceState = peerConnection.iceConnectionState;
        console.log(`🧊 ICE connection state for ${userId}:`, iceState);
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
      console.log("📤 Offer created for user:", userId);

      await peerConnection.setLocalDescription(offer);
      console.log("✅ Local description (offer) set for user:", userId);

      // Send offer via Socket.IO
      socketRef.current.emit("offer", {
        offer: offer,
        callId: callId,
        to: userId,
      });

      console.log("📤 Offer sent via Socket.IO to user:", userId);
    } catch (error) {
      console.error("Error creating offer for", userId, ":", error);
    }
  };

  const handleOffer = async (offer, fromUserId) => {
    try {
      console.log("📥 Processing WebRTC offer from:", fromUserId);

      // Create peer connection if it doesn't exist
      if (!peerConnectionsRef.current[fromUserId]) {
        console.log(
          "🔗 Creating new peer connection for offer from:",
          fromUserId
        );
        await createPeerConnection(fromUserId);
      }

      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection || !socketRef.current) return;

      // Validate incoming offer
      if (
        !offer ||
        typeof offer !== "object" ||
        !offer.sdp ||
        offer.type !== "offer"
      ) {
        console.error("Invalid offer received from", fromUserId, ":", offer);
        return;
      }

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
      );
      console.log("✅ Remote description (offer) set for user:", fromUserId);

      // Create and send answer
      const answer = await peerConnection.createAnswer();
      console.log("📤 Answer created for user:", fromUserId);
      await peerConnection.setLocalDescription(answer);
      console.log("✅ Local description (answer) set for user:", fromUserId);

      socketRef.current.emit("answer", {
        answer: answer,
        callId: callId,
        to: fromUserId,
      });

      console.log("📤 Answer sent via Socket.IO to user:", fromUserId);
    } catch (error) {
      console.error("Error handling offer from", fromUserId, ":", error);
    }
  };

  const handleAnswer = async (answer, fromUserId) => {
    try {
      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection) return;

      console.log("📥 Processing WebRTC answer from:", fromUserId);

      // Validate answer
      if (
        !answer ||
        typeof answer !== "object" ||
        !answer.sdp ||
        answer.type !== "answer"
      ) {
        console.error("Invalid answer received from", fromUserId, ":", answer);
        return;
      }

      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(answer)
      );
      console.log("✅ Remote description (answer) set for user:", fromUserId);
    } catch (error) {
      console.error("Error handling answer from", fromUserId, ":", error);
    }
  };

  const handleIceCandidate = async (candidate, fromUserId) => {
    try {
      const peerConnection = peerConnectionsRef.current[fromUserId];
      if (!peerConnection) {
        console.warn(
          "No peer connection found for ICE candidate from:",
          fromUserId
        );
        return;
      }

      console.log("🧊 Adding ICE candidate from:", fromUserId);

      if (candidate && candidate.candidate) {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        console.log("✅ ICE candidate added for user:", fromUserId);
      }
    } catch (error) {
      console.error("Error adding ICE candidate from", fromUserId, ":", error);
    }
  };

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach((track) => {
        track.enabled = isMuted; // Toggle the current state
      });

      // Notify other participants
      if (socketRef.current) {
        socketRef.current.emit("media_control", {
          callId: callId,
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
        track.enabled = isVideoOff; // Toggle the current state
      });

      // Notify other participants
      if (socketRef.current) {
        socketRef.current.emit("media_control", {
          callId: callId,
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
        // Start screen sharing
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

        // Update local video
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        // Handle screen share end
        videoTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);

        // Notify other participants
        if (socketRef.current) {
          socketRef.current.emit("start_screen_share", {
            callId: callId,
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

      // Get camera stream back
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      });

      localStreamRef.current = cameraStream;

      // Replace screen track with camera track
      const videoTrack = cameraStream.getVideoTracks()[0];
      Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
        const sender = peerConnection
          .getSenders()
          .find((s) => s.track && s.track.kind === "video");
        if (sender) {
          sender.replaceTrack(videoTrack);
        }
      });

      // Update local video
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = cameraStream;
      }

      setIsScreenSharing(false);

      // Notify other participants
      if (socketRef.current) {
        socketRef.current.emit("stop_screen_share", {
          callId: callId,
        });
      }
    } catch (error) {
      console.error("Error stopping screen share:", error);
    }
  };

  const toggleSpeaker = () => {
    setIsSpeakerOn(!isSpeakerOn);

    // Attempt to control audio output (limited browser support)
    Object.values(remoteVideosRef.current).forEach((videoElement) => {
      if (videoElement && videoElement.setSinkId) {
        try {
          videoElement.setSinkId(isSpeakerOn ? "" : "default");
        } catch (error) {
          console.warn("Speaker control not supported:", error);
        }
      }
    });
  };

  const startCall = async () => {
    try {
      setIsStartingCall(true);

      // Start call via API (teacher only)
      if (user?.role === "teacher") {
        await videoCallApi.startCall(callId);

        // Update local call data
        setCallData((prev) => ({
          ...prev,
          status: "ongoing",
          startedAt: new Date(),
        }));

        showSuccess(
          language === "ar" ? "تم بدء المكالمة" : "Call started successfully"
        );
      }
    } catch (error) {
      console.error("Error starting call:", error);
      showError(
        language === "ar" ? "فشل في بدء المكالمة" : "Failed to start call"
      );
    } finally {
      setIsStartingCall(false);
    }
  };

  const endCall = async () => {
    try {
      setIsEndingCall(true);

      // End call via API
      if (user?.role === "teacher") {
        await videoCallApi.endCall(callId);
      }

      // Leave the call room
      if (socketRef.current) {
        socketRef.current.emit("leave_call", callId);
      }

      showSuccess(language === "ar" ? "تم إنهاء المكالمة" : "Call ended");
      navigate("/my-calls");
    } catch (error) {
      console.error("Error ending call:", error);
      showError(
        language === "ar" ? "فشل في إنهاء المكالمة" : "Failed to end call"
      );
      // Navigate anyway to prevent user from being stuck
      navigate("/my-calls");
    } finally {
      setIsEndingCall(false);
    }
  };

  const sendMessage = () => {
    if (newMessage.trim() && socketRef.current) {
      const message = {
        text: newMessage.trim(),
        callId: callId,
      };

      // Send message via Socket.IO
      socketRef.current.emit("chat_message", message);
      setNewMessage("");
    }
  };

  const cleanup = () => {
    console.log("🧹 Cleaning up call room...");

    // Stop local media tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log("🛑 Stopped local", track.kind, "track");
      });
    }

    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach((track) => {
        track.stop();
        console.log("🛑 Stopped screen", track.kind, "track");
      });
    }

    // Close all peer connections
    Object.values(peerConnectionsRef.current).forEach((peerConnection) => {
      peerConnection.close();
    });
    console.log("🛑 Closed all peer connections");

    // Disconnect socket
    if (socketRef.current) {
      socketRef.current.emit("leave_call", callId);
      socketRef.current.disconnect();
      console.log("🛑 Socket disconnected and left call");
    }
  };

  const formatDuration = (seconds) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const getConnectionStatusText = () => {
    const connectedCount = Object.values(connectionStates).filter(
      (state) => state === "connected"
    ).length;

    if (connectedCount === 0) {
      return language === "ar" ? "جاري الاتصال..." : "Connecting...";
    } else if (connectedCount === participants.length) {
      return language === "ar" ? "متصل" : "Connected";
    } else {
      return language === "ar"
        ? `متصل مع ${connectedCount} من ${participants.length}`
        : `Connected to ${connectedCount} of ${participants.length}`;
    }
  };

  const canStartCall = () => {
    return (
      user?.role === "teacher" &&
      callData?.status === "accepted" &&
      !isStartingCall
    );
  };

  const canEndCall = () => {
    return (
      user?.role === "teacher" &&
      callData?.status === "ongoing" &&
      !isEndingCall
    );
  };

  const renderVideoGrid = () => {
    const totalParticipants = participants.length + 1; // +1 for local user
    const isGroupCall = callData?.type === "group";

    if (!isGroupCall) {
      // One-to-one call layout
      return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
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
                  <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                    <UserIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-sm">
                    {user?.firstName} {user?.lastName}
                  </p>
                </div>
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
              {language === "ar" ? "أنت" : "You"}
            </div>
          </div>

          {/* Remote Video */}
          <div className="relative bg-gray-800 rounded-lg overflow-hidden">
            {participants.length > 0 &&
            remoteStreams[participants[0].userId] ? (
              <video
                ref={(el) => {
                  if (el) {
                    remoteVideosRef.current[participants[0].userId] = el;
                  }
                }}
                className="w-full h-full object-cover"
                autoPlay
                playsInline
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <UserIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <p className="text-lg font-medium">
                    {language === "ar"
                      ? "في انتظار المشارك..."
                      : "Waiting for participant..."}
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    {language === "ar"
                      ? `المشاركون: ${participants.length}`
                      : `Participants: ${participants.length}`}
                  </p>
                </div>
              </div>
            )}
            {participants.length > 0 && (
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-sm">
                {participants[0].userName}
              </div>
            )}
          </div>
        </div>
      );
    } else {
      // Group call layout
      const gridCols =
        totalParticipants <= 2
          ? "grid-cols-1 md:grid-cols-2"
          : totalParticipants <= 4
          ? "grid-cols-2"
          : totalParticipants <= 6
          ? "grid-cols-2 md:grid-cols-3"
          : "grid-cols-2 md:grid-cols-3 lg:grid-cols-4";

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
                        ? language === "ar"
                          ? "متصل"
                          : "Connected"
                        : language === "ar"
                        ? "جاري الاتصال..."
                        : "Connecting..."}
                    </p>
                  </div>
                </div>
              )}
              <div className="absolute bottom-2 left-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                {participant.userName}
              </div>
            </div>
          ))}

          {/* Empty slots for group calls */}
          {totalParticipants < 6 &&
            Array.from({ length: 6 - totalParticipants }).map((_, index) => (
              <div
                key={`empty-${index}`}
                className="relative bg-gray-700 rounded-lg overflow-hidden border-2 border-dashed border-gray-600"
              >
                <div className="w-full h-full flex items-center justify-center">
                  <div className="text-center text-gray-400">
                    <UserIcon className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-xs">
                      {language === "ar"
                        ? "في انتظار مشارك"
                        : "Waiting for participant"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
        </div>
      );
    }
  };

  // Show loading screen during initialization
  if (isInitializing) {
    return (
      <div className="h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl font-medium">
            {language === "ar" ? "جاري تحضير المكالمة..." : "Preparing call..."}
          </p>
          <p className="text-sm text-gray-300 mt-2">
            {getConnectionStatusText()}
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
            <PhoneIcon className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-semibold">
              {callData?.subject ||
                (language === "ar" ? "مكالمة فيديو" : "Video Call")}
            </h1>
            <p className="text-sm text-gray-300">
              {formatDuration(callDuration)} • {getConnectionStatusText()}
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
          <button className="p-2 rounded-lg hover:bg-gray-700 transition-colors duration-200">
            <Cog6ToothIcon className="w-5 h-5" />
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
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {language === "ar" ? "الدردشة" : "Chat"}
              </h3>
            </div>

            {/* Messages */}
            <div ref={chatRef} className="flex-1 p-4 overflow-y-auto space-y-3">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.sender._id === user._id
                      ? "justify-end"
                      : "justify-start"
                  }`}
                >
                  <div
                    className={`
                    max-w-xs px-3 py-2 rounded-lg text-sm
                    ${
                      message.sender._id === user._id
                        ? "bg-primary-600 text-white"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                    }
                  `}
                  >
                    {message.sender._id !== user._id && (
                      <p className="text-xs opacity-75 mb-1">
                        {message.sender.firstName}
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
                    {language === "ar"
                      ? "لا توجد رسائل بعد"
                      : "No messages yet"}
                  </p>
                </div>
              )}
            </div>

            {/* Message Input */}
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
        {/* Call Status and Start Button */}
        {user?.role === "teacher" && callData?.status !== "ongoing" && (
          <div className="flex items-center justify-center mb-4">
            <div className="bg-yellow-600 text-white px-4 py-2 rounded-lg flex items-center space-x-3 rtl:space-x-reverse">
              <div className="w-3 h-3 bg-yellow-300 rounded-full animate-pulse"></div>
              <span className="font-medium">
                {language === "ar"
                  ? "المكالمة جاهزة للبدء"
                  : "Call ready to start"}
              </span>
              <button
                onClick={startCall}
                disabled={!canStartCall()}
                className="bg-white text-yellow-600 px-4 py-1 rounded-md font-medium hover:bg-gray-100 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {isStartingCall && (
                  <div className="w-4 h-4 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin mr-2 rtl:mr-0 rtl:ml-2"></div>
                )}
                {language === "ar" ? "بدء المكالمة" : "Start Call"}
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center justify-center space-x-6 rtl:space-x-reverse">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isMuted
                ? "bg-red-600 hover:bg-red-700"
                : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={
              language === "ar"
                ? isMuted
                  ? "إلغاء كتم الصوت"
                  : "كتم الصوت"
                : isMuted
                ? "Unmute"
                : "Mute"
            }
          >
            <MicrophoneIcon
              className={`w-6 h-6 ${isMuted ? "text-white" : "text-gray-300"}`}
            />
          </button>

          {/* Video Button */}
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isVideoOff
                ? "bg-red-600 hover:bg-red-700"
                : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={
              language === "ar"
                ? isVideoOff
                  ? "تشغيل الكاميرا"
                  : "إيقاف الكاميرا"
                : isVideoOff
                ? "Turn on camera"
                : "Turn off camera"
            }
          >
            <VideoCameraIcon
              className={`w-6 h-6 ${
                isVideoOff ? "text-white" : "text-gray-300"
              }`}
            />
          </button>

          {/* Screen Share Button */}
          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isScreenSharing
                ? "bg-blue-600 hover:bg-blue-700"
                : "bg-gray-600 hover:bg-gray-700"
            }`}
            title={
              language === "ar"
                ? isScreenSharing
                  ? "إيقاف مشاركة الشاشة"
                  : "مشاركة الشاشة"
                : isScreenSharing
                ? "Stop screen sharing"
                : "Share screen"
            }
          >
            <ComputerDesktopIcon
              className={`w-6 h-6 ${
                isScreenSharing ? "text-white" : "text-gray-300"
              }`}
            />
          </button>

          {/* Speaker Button */}
          <button
            onClick={toggleSpeaker}
            className={`p-3 rounded-full transition-colors duration-200 ${
              isSpeakerOn
                ? "bg-gray-600 hover:bg-gray-700"
                : "bg-yellow-600 hover:bg-yellow-700"
            }`}
            title={
              language === "ar"
                ? isSpeakerOn
                  ? "إيقاف السماعة"
                  : "تشغيل السماعة"
                : isSpeakerOn
                ? "Turn off speaker"
                : "Turn on speaker"
            }
          >
            <SpeakerWaveIcon
              className={`w-6 h-6 ${
                isSpeakerOn ? "text-gray-300" : "text-white"
              }`}
            />
          </button>

          {/* End Call Button */}
          <button
            onClick={endCall}
            disabled={!canEndCall()}
            className="p-4 bg-red-600 hover:bg-red-700 rounded-full transition-colors duration-200"
            title={language === "ar" ? "إنهاء المكالمة" : "End call"}
          >
            {isEndingCall ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <PhoneXMarkIcon className="w-6 h-6 text-white" />
            )}
          </button>
        </div>

        {/* Call Info */}
        <div className="mt-4 text-center text-gray-300 text-sm">
          {/* Call Status */}
          <div className="mb-2">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                callData?.status === "ongoing"
                  ? "bg-green-600 text-white"
                  : callData?.status === "accepted"
                  ? "bg-yellow-600 text-white"
                  : "bg-gray-600 text-white"
              }`}
            >
              {callData?.status === "ongoing" &&
                (language === "ar" ? "المكالمة جارية" : "Call in progress")}
              {callData?.status === "accepted" &&
                (language === "ar" ? "جاهز للبدء" : "Ready to start")}
              {callData?.status === "pending" &&
                (language === "ar" ? "قيد الانتظار" : "Pending")}
              {callData?.status === "scheduled" &&
                (language === "ar" ? "مجدولة" : "Scheduled")}
            </span>
          </div>

          <p>
            {language === "ar" ? "مدة المكالمة:" : "Call duration:"}{" "}
            {formatDuration(callDuration)}
          </p>
          <div className="flex items-center justify-center mt-2 space-x-4 rtl:space-x-reverse">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <UserGroupIcon className="w-4 h-4" />
              <span>
                {participants.length + 1}{" "}
                {language === "ar" ? "مشاركين" : "participants"}
              </span>
            </div>

            {/* Connection quality indicator */}
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <div
                className={`w-2 h-2 rounded-full ${
                  Object.values(connectionStates).some(
                    (state) => state === "connected"
                  )
                    ? "bg-green-500"
                    : Object.values(connectionStates).some(
                        (state) => state === "connecting"
                      )
                    ? "bg-yellow-500"
                    : "bg-red-500"
                }`}
              ></div>
              <span className="text-xs">{getConnectionStatusText()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CallRoom;
