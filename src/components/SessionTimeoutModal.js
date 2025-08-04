
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Modal from 'react-modal';

Modal.setAppElement('#root');

const SessionTimeoutModal = () => {
  const { sessionExpired } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(sessionExpired);
  }, [sessionExpired]);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      contentLabel="Session Expired"
      className="modal"
      overlayClassName="overlay"
    >
      <h2>Session Expired</h2>
      <p>Your session has expired due to inactivity. Please log in again.</p>
      <button onClick={handleClose}>OK</button>
    </Modal>
  );
};

export default SessionTimeoutModal;