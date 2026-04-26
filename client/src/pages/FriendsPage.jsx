import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

function FriendsPage() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchEmail, setSearchEmail] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [friends, setFriends] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('search');

  useEffect(() => {
    if (tab === 'friends') {
      fetchFriends();
    } else if (tab === 'requests') {
      fetchRequests();
    }
  }, [tab]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchEmail) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_URL}/api/friends/search?email=${searchEmail}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const data = await response.json();
      setSearchResults(data);
    } catch (err) {
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = async (userId) => {
    try {
      const response = await fetch(`${API_URL}/api/friends/request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ receiverId: userId })
      });

      if (response.ok) {
        setSearchEmail('');
        setSearchResults([]);
        alert('Friend request sent!');
      }
    } catch (err) {
      setError('Failed to send request');
    }
  };

  const fetchFriends = async () => {
    try {
      const response = await fetch(`${API_URL}/api/friends/list`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setFriends(data);
    } catch (err) {
      setError('Failed to fetch friends');
    }
  };

  const fetchRequests = async () => {
    try {
      const response = await fetch(`${API_URL}/api/friends/requests`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      setRequests(data);
    } catch (err) {
      setError('Failed to fetch requests');
    }
  };

  const acceptRequest = async (requestId) => {
    try {
      await fetch(`${API_URL}/api/friends/request/${requestId}/accept`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchRequests();
      fetchFriends();
    } catch (err) {
      setError('Failed to accept request');
    }
  };

  return (
    <div className="friends-page">
      <header className="header">
        <h1>Friends</h1>
        <button onClick={() => navigate('/')}>Back to Dashboard</button>
      </header>

      <div className="tabs">
        <button className={tab === 'search' ? 'active' : ''} onClick={() => setTab('search')}>Search</button>
        <button className={tab === 'friends' ? 'active' : ''} onClick={() => setTab('friends')}>Friends ({friends.length})</button>
        <button className={tab === 'requests' ? 'active' : ''} onClick={() => setTab('requests')}>Requests ({requests.length})</button>
      </div>

      {error && <div className="error">{error}</div>}

      {tab === 'search' && (
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="email"
            placeholder="Search by email"
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
          />
          <button type="submit" disabled={loading}>Search</button>
        </form>
      )}

      {tab === 'search' && searchResults.length > 0 && (
        <div className="results">
          {searchResults.map(user => (
            <div key={user._id} className="user-card">
              <span style={{ color: user.profileColor }}>●</span>
              <div>
                <h4>{user.name}</h4>
                <p>{user.email}</p>
              </div>
              <button onClick={() => sendFriendRequest(user._id)}>Send Request</button>
            </div>
          ))}
        </div>
      )}

      {tab === 'friends' && friends.length > 0 && (
        <div className="friends-list">
          {friends.map(friend => (
            <div key={friend._id} className="friend-card">
              <span style={{ color: friend.profileColor }}>●</span>
              <div>
                <h4>{friend.name}</h4>
                <p>{friend.email}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'requests' && requests.length > 0 && (
        <div className="requests-list">
          {requests.map(request => (
            <div key={request._id} className="request-card">
              <span style={{ color: request.sender.profileColor }}>●</span>
              <div>
                <h4>{request.sender.name}</h4>
                <p>{request.sender.email}</p>
              </div>
              <button onClick={() => acceptRequest(request._id)}>Accept</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default FriendsPage;