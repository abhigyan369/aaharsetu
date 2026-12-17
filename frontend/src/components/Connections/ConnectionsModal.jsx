import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  UserPlus,
  X,
  Check,
  XCircle,
  MessageSquare,
  Users,
  Send,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { connectionsApi } from '../../services/api';
import { fallbackAvatar } from '../../utils/listingDisplay';
import './ConnectionsModal.css';

export const ConnectionsModal = ({ isOpen, onClose, onOpenPrivateChat }) => {
  const { user } = useAuth();
  const [connections, setConnections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('incoming'); // 'incoming' | 'connected' | 'outgoing'
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const fetchConnections = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError('');
      const data = await connectionsApi.getConnections();
      setConnections(data);
    } catch (err) {
      setError(err.message || 'Failed to load connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchConnections();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, user]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen || !user) return null;

  const handleAccept = async (connId) => {
    try {
      setActionLoadingId(connId);
      await connectionsApi.acceptRequest(connId);
      await fetchConnections();
    } catch (err) {
      alert(err.message || 'Failed to accept connection request.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDecline = async (connId) => {
    try {
      setActionLoadingId(connId);
      await connectionsApi.declineRequest(connId);
      await fetchConnections();
    } catch (err) {
      alert(err.message || 'Failed to decline request.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const incomingRequests = connections.filter(
    (c) => c.status === 'pending' && c.addressee_id === user.id
  );

  const outgoingRequests = connections.filter(
    (c) => c.status === 'pending' && c.requester_id === user.id
  );

  const acceptedConnections = connections.filter((c) => c.status === 'accepted');

  const roleLabel = (role) => {
    if (role === 'donor') return 'Donor';
    if (role === 'admin') return 'Admin';
    return 'Receiver';
  };

  const peerCard = (conn, peer, actions) => (
    <div key={conn.id} className="connection-card">
      <div className="peer-info">
        <div className={`peer-avatar ${conn.status === 'accepted' ? 'peer-avatar--connected' : ''}`}>
          {fallbackAvatar(peer?.name)}
        </div>
        <div className="peer-copy">
          <h4 className="peer-name">{peer?.name || 'Community member'}</h4>
          <span className={`peer-role-badge peer-role-badge--${peer?.role || 'receiver'}`}>
            {roleLabel(peer?.role)}
          </span>
        </div>
      </div>
      <div className="connection-card__actions">{actions}</div>
    </div>
  );

  return (
    <div
      className="connections-modal-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="connections-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="connections-title"
      >
        <div className="connections-header">
          <div className="connections-header__title">
            <span className="connections-header__icon" aria-hidden="true">
              <Users size={18} />
            </span>
            <div>
              <h2 id="connections-title">Connections</h2>
              <p>Your donor & receiver network</p>
            </div>
          </div>
          <button
            type="button"
            className="connections-close-btn"
            onClick={onClose}
            aria-label="Close connections"
          >
            <X size={19} />
          </button>
        </div>

        {/* Tab navigation */}
        <div className="connections-tabs" role="tablist" aria-label="Connection lists">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'incoming'}
            className={`tab-btn ${activeTab === 'incoming' ? 'active' : ''}`}
            onClick={() => setActiveTab('incoming')}
          >
            Pending
            <span className="tab-count">{incomingRequests.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'connected'}
            className={`tab-btn ${activeTab === 'connected' ? 'active' : ''}`}
            onClick={() => setActiveTab('connected')}
          >
            Connected
            <span className="tab-count">{acceptedConnections.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'outgoing'}
            className={`tab-btn ${activeTab === 'outgoing' ? 'active' : ''}`}
            onClick={() => setActiveTab('outgoing')}
          >
            Sent
            <span className="tab-count">{outgoingRequests.length}</span>
          </button>
        </div>

        <div className="connections-body">
          {loading ? (
            <div className="connections-loading">
              <span className="spinner" aria-hidden="true" />
              <span>Loading connections…</span>
            </div>
          ) : error ? (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          ) : (
            <>
              {/* Incoming pending requests */}
              {activeTab === 'incoming' && (
                <div className="connections-list">
                  {incomingRequests.length === 0 ? (
                    <div className="conn-empty">
                      <span className="conn-empty__icon" aria-hidden="true">
                        <UserPlus size={22} />
                      </span>
                      <h3>No pending requests</h3>
                      <p>New connection requests from donors or receivers will show up here.</p>
                    </div>
                  ) : (
                    incomingRequests.map((conn) =>
                      peerCard(
                        conn,
                        conn.requester,
                        <>
                          <button
                            type="button"
                            className="btn btn-primary btn-pill btn-sm"
                            onClick={() => handleAccept(conn.id)}
                            disabled={actionLoadingId === conn.id}
                          >
                            <Check size={15} /> Accept
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline btn-pill btn-sm"
                            onClick={() => handleDecline(conn.id)}
                            disabled={actionLoadingId === conn.id}
                          >
                            <XCircle size={15} /> Decline
                          </button>
                        </>
                      )
                    )
                  )}
                </div>
              )}

              {/* Accepted connections */}
              {activeTab === 'connected' && (
                <div className="connections-list">
                  {acceptedConnections.length === 0 ? (
                    <div className="conn-empty">
                      <span className="conn-empty__icon" aria-hidden="true">
                        <UserCheck size={22} />
                      </span>
                      <h3>No connected partners yet</h3>
                      <p>
                        {user.role === 'receiver'
                          ? 'Open a food listing and send a connection request to its donor to start claiming.'
                          : 'Receivers can send you connection requests, or you can connect with them from their profile.'}
                      </p>
                    </div>
                  ) : (
                    acceptedConnections.map((conn) => {
                      const isUserRequester = conn.requester_id === user.id;
                      const peer = isUserRequester ? conn.addressee : conn.requester;
                      const channelId = `private_${conn.donor_id}_${conn.receiver_id}`;

                      return peerCard(
                        conn,
                        peer,
                        <button
                          type="button"
                          className="btn btn-secondary btn-pill btn-sm"
                          onClick={() => {
                            onClose();
                            if (onOpenPrivateChat) {
                              onOpenPrivateChat(channelId, peer?.name);
                            }
                          }}
                        >
                          <MessageSquare size={15} /> Private chat
                        </button>
                      );
                    })
                  )}
                </div>
              )}

              {/* Outgoing requests */}
              {activeTab === 'outgoing' && (
                <div className="connections-list">
                  {outgoingRequests.length === 0 ? (
                    <div className="conn-empty">
                      <span className="conn-empty__icon" aria-hidden="true">
                        <Send size={20} />
                      </span>
                      <h3>No sent requests waiting</h3>
                      <p>
                        Requests you send to donors appear here until they’re accepted.
                      </p>
                    </div>
                  ) : (
                    outgoingRequests.map((conn) =>
                      peerCard(
                        conn,
                        conn.addressee,
                        <span className="status-badge pending">Awaiting response</span>
                      )
                    )
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
