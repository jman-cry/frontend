# LMS Platform with Course Video System

A comprehensive Learning Management System with integrated video calling and payment processing, specifically designed for the Saudi Arabian market.

## 🚀 New Features

### Course Video System
- **Live Video Courses**: Teachers can create courses with scheduled video sessions
- **Real-time Video Calling**: WebRTC-powered video sessions supporting up to 10 students + 1 teacher
- **Integrated Payments**: Tap Payment gateway integration for 100 SAR per session
- **Automatic Payouts**: Teachers receive 40% (40 SAR) per student enrollment automatically

### Technical Implementation
- **WebRTC**: Peer-to-peer video communication with STUN/TURN servers
- **Socket.IO**: Real-time signaling and room management
- **Payment Processing**: Secure Tap Payments integration
- **Connection Management**: Handles up to 11 concurrent connections per session

## 🛠 Setup Instructions

### Backend Setup

1. **Install Dependencies**:
```bash
cd backend
npm install
```

2. **Environment Configuration**:
Update your `.env` file with the following additional variables:
```env
# WebRTC Configuration
WEBRTC_STUN_SERVER=stun:stun.relay.metered.ca:80
WEBRTC_TURN_SERVER=turn:middle-east.relay.metered.ca:80
WEBRTC_TURN_USERNAME=your_turn_username
WEBRTC_TURN_PASSWORD=your_turn_password

# Tap Payments (already configured)
TAP_SECRET_KEY=your_tap_secret_key
TAP_PUBLIC_KEY=your_tap_public_key
```

3. **Start Backend Server**:
```bash
npm run dev
```

### Frontend Setup

1. **Install Dependencies**:
```bash
npm install
```

2. **Environment Configuration**:
Update your `.env` file:
```env
# WebRTC Configuration
VITE_WEBRTC_STUN_SERVER=stun:stun.relay.metered.ca:80
VITE_WEBRTC_TURN_SERVER=turn:middle-east.relay.metered.ca:80
VITE_WEBRTC_TURN_USERNAME=your_turn_username
VITE_WEBRTC_TURN_PASSWORD=your_turn_password

# Socket.IO Configuration
VITE_SOCKET_URL=http://localhost:5000
```

3. **Start Frontend**:
```bash
npm run dev
```

## 📚 API Endpoints

### Course Management
- `GET /api/courses` - Get all courses (public)
- `GET /api/courses/:id` - Get course details
- `POST /api/courses` - Create course (teacher)
- `GET /api/courses/teacher/my-courses` - Get teacher's courses
- `GET /api/courses/student/my-sessions` - Get student's enrolled sessions

### Session Management
- `POST /api/courses/:id/sessions` - Add session to course (teacher)
- `POST /api/courses/:courseId/sessions/:sessionId/enroll` - Enroll in session (student)
- `POST /api/courses/:courseId/sessions/:sessionId/start` - Start session (teacher)
- `POST /api/courses/:courseId/sessions/:sessionId/end` - End session (teacher)
- `POST /api/courses/:courseId/sessions/:sessionId/join` - Join session (student)
- `POST /api/courses/:courseId/sessions/:sessionId/leave` - Leave session (student)
- `POST /api/courses/:courseId/sessions/:sessionId/feedback` - Submit feedback (student)

## 🎥 Video Session Features

### For Teachers:
- Create courses with multiple scheduled sessions
- Start/end sessions with full control
- View real-time participant list
- Screen sharing capabilities
- Session chat moderation
- Automatic earnings calculation (40% per student)

### For Students:
- Browse and enroll in course sessions
- Secure payment processing (100 SAR per session)
- Join live video sessions
- Interactive chat during sessions
- Session feedback and rating system

## 💳 Payment System

### Course Session Payments:
- **Price**: 100 SAR per student per session
- **Teacher Share**: 40 SAR (40%) per student
- **Platform Fee**: 60 SAR (60%) per student
- **Payment Gateway**: Tap Payments (Saudi-compliant)
- **Automatic Payouts**: Teachers receive earnings automatically

### Payment Flow:
1. Student selects session and clicks "Enroll"
2. Redirected to Tap Payments secure page
3. Payment processed and verified
4. Student automatically enrolled in session
5. Teacher earnings calculated and added to account
6. Student can join session at scheduled time

## 🔒 Security Features

### Video Session Security:
- JWT-based authentication for all video sessions
- Payment verification before session access
- Encrypted WebRTC connections
- Secure Socket.IO communication
- Session access control (only enrolled students)

### Payment Security:
- PCI DSS compliant payment processing
- Webhook verification for payment status
- Secure API endpoints with rate limiting
- Encrypted sensitive data storage

## 🌐 WebRTC Configuration

### STUN/TURN Servers:
- **STUN**: `stun:stun.relay.metered.ca:80`
- **TURN**: `turn:middle-east.relay.metered.ca:80`
- **Region**: Middle East optimized for Saudi Arabia
- **Fallback**: Google STUN servers

### Connection Management:
- Supports up to 10 students + 1 teacher per session
- Automatic reconnection on network issues
- Connection quality monitoring
- Graceful degradation for poor connections

## 📊 Database Schema

### Course Collection:
```javascript
{
  title: String,
  description: String,
  teacher: ObjectId,
  category: String,
  difficulty: String,
  pricePerSession: Number,
  sessions: [SessionSchema],
  totalEnrollments: Number,
  totalRevenue: Number,
  rating: { average: Number, count: Number }
}
```

### Session Schema:
```javascript
{
  title: String,
  description: String,
  scheduledAt: Date,
  duration: Number,
  maxStudents: Number,
  enrolledStudents: [EnrollmentSchema],
  status: String,
  roomId: String,
  connectionLogs: [ConnectionLogSchema],
  feedback: [FeedbackSchema]
}
```

## 🚀 Deployment

### Production Considerations:
1. **WebRTC Servers**: Configure production STUN/TURN servers
2. **Socket.IO Scaling**: Use Redis adapter for multiple server instances
3. **Payment Webhooks**: Configure Tap Payments webhooks for production
4. **SSL Certificates**: Required for WebRTC functionality
5. **CDN**: Use CDN for static assets and video optimization

### Environment Variables:
Ensure all production environment variables are properly configured:
- Database connections
- Payment gateway credentials
- WebRTC server configurations
- Socket.IO settings
- SSL certificates

## 📱 Mobile Support

### Responsive Design:
- Mobile-optimized video interface
- Touch-friendly controls
- Adaptive video grid layout
- Mobile payment flow

### Browser Compatibility:
- Chrome/Chromium (recommended)
- Firefox
- Safari (iOS)
- Edge
- Mobile browsers with WebRTC support

## 🔧 Troubleshooting

### Common Issues:

1. **Video/Audio Not Working**:
   - Check browser permissions
   - Verify HTTPS connection
   - Test microphone/camera access

2. **Connection Issues**:
   - Verify STUN/TURN server configuration
   - Check firewall settings
   - Test network connectivity

3. **Payment Failures**:
   - Verify Tap Payments credentials
   - Check webhook configuration
   - Review payment logs

### Debug Mode:
Enable debug logging by setting `VITE_DEBUG_MODE=true` in frontend environment.

## 📞 Support

For technical support and questions:
- **Email**: support@lms-saudi.com
- **Documentation**: [API Documentation](./docs/api.md)
- **Issues**: [GitHub Issues](./issues)

---

Built with ❤️ for the Saudi Arabian education sector