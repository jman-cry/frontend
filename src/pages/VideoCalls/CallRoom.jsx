import React from 'react';
import { useParams } from 'react-router-dom';
import CallRoom from '../../components/videoCalls/CallRoom';

const CallRoomPage = () => {
  const { callId } = useParams();

  return <CallRoom callId={callId} />;
};

export default CallRoomPage;