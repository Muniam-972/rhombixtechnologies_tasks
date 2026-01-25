import React, { useState, useEffect, useRef } from 'react';
import { Heart, MessageCircle, Share2, Send, User, UserPlus, Bell, Home, Users, Search, X, Image, Video, Lock, Globe, UserCheck } from 'lucide-react';
import './App.css';

const SocialNetworkPlatform = () => {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('home');
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostPrivacy, setNewPostPrivacy] = useState('public');
  const [commentText, setCommentText] = useState({});
  const [uploadedMedia, setUploadedMedia] = useState(null);
  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => {
    const demoUsers = [
      { id: 1, name: 'Alice Johnson', username: '@alice', avatar: '👩‍💼', bio: 'Tech enthusiast', friends: [2, 3] },
      { id: 2, name: 'Bob Smith', username: '@bob', avatar: '👨‍💻', bio: 'Developer', friends: [1, 4] },
      { id: 3, name: 'Carol White', username: '@carol', avatar: '👩‍🎨', bio: 'Artist', friends: [1] },
      { id: 4, name: 'David Brown', username: '@david', avatar: '👨‍🔬', bio: 'Scientist', friends: [2] },
      { id: 5, name: 'Emma Davis', username: '@emma', avatar: '👩‍🏫', bio: 'Educator', friends: [] },
    ];

    const demoPosts = [
      {
        id: 1,
        userId: 2,
        content: 'Just launched my new portfolio website! 🚀',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        likes: [1, 3],
        comments: [{ id: 1, userId: 1, content: 'Looks amazing!', timestamp: new Date().toISOString() }],
        privacy: 'public',
        media: null,
      },
      {
        id: 2,
        userId: 1,
        content: 'Beautiful sunset at the beach today 🌅',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        likes: [2, 3, 4],
        comments: [],
        privacy: 'public',
        media: { type: 'image', url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600' },
      },
      {
        id: 3,
        userId: 3,
        content: 'Working on a new digital art piece. Stay tuned! 🎨',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        likes: [1],
        comments: [],
        privacy: 'friends',
        media: null,
      },
    ];

    setUsers(demoUsers);
    setPosts(demoPosts);
    setCurrentUser(demoUsers[0]);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.8 && posts.length > 0) {
        const randomPost = posts[Math.floor(Math.random() * posts.length)];
        const randomUser = users.find(u => u.id !== currentUser?.id && !randomPost.likes.includes(u.id));
        
        if (randomUser) {
          setPosts(prev => prev.map(p => 
            p.id === randomPost.id 
              ? { ...p, likes: [...p.likes, randomUser.id] }
              : p
          ));
          
          if (randomPost.userId === currentUser?.id) {
            addNotification({
              id: Date.now(),
              type: 'like',
              userId: randomUser.id,
              postId: randomPost.id,
              timestamp: new Date().toISOString(),
            });
          }
        }
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [posts, users, currentUser]);

  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev].slice(0, 20));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedMedia({ type: 'image', url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedMedia({ type: 'video', url: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCreatePost = () => {
    if (!newPostContent.trim() && !uploadedMedia) return;
    const newPost = {
      id: Date.now(),
      userId: currentUser.id,
      content: newPostContent,
      timestamp: new Date().toISOString(),
      likes: [],
      comments: [],
      privacy: newPostPrivacy,
      media: uploadedMedia,
    };
    setPosts(prev => [newPost, ...prev]);
    setNewPostContent('');
    setUploadedMedia(null);
    setNewPostPrivacy('public');
  };

  const handleLike = (postId) => {
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        const isLiked = post.likes.includes(currentUser.id);
        const newLikes = isLiked 
          ? post.likes.filter(id => id !== currentUser.id) 
          : [...post.likes, currentUser.id];
        
        if (!isLiked && post.userId !== currentUser.id) {
          addNotification({
            id: Date.now(),
            type: 'like',
            userId: currentUser.id,
            postId: post.id,
            timestamp: new Date().toISOString(),
          });
        }
        
        return { ...post, likes: newLikes };
      }
      return post;
    }));
  };

  const handleComment = (postId) => {
    const text = commentText[postId];
    if (!text?.trim()) return;
    
    setPosts(prev => prev.map(post => {
      if (post.id === postId) {
        if (post.userId !== currentUser.id) {
          addNotification({
            id: Date.now(),
            type: 'comment',
            userId: currentUser.id,
            postId: post.id,
            timestamp: new Date().toISOString(),
          });
        }
        return { 
          ...post, 
          comments: [...post.comments, { 
            id: Date.now(), 
            userId: currentUser.id, 
            content: text, 
            timestamp: new Date().toISOString() 
          }] 
        };
      }
      return post;
    }));
    setCommentText(prev => ({ ...prev, [postId]: '' }));
  };

  const handleFriendRequest = (userId) => {
    const isFriend = currentUser.friends.includes(userId);
    if (isFriend) {
      setCurrentUser(prev => ({ ...prev, friends: prev.friends.filter(id => id !== userId) }));
      setUsers(prev => prev.map(u => 
        u.id === currentUser.id 
          ? { ...u, friends: u.friends.filter(id => id !== userId) }
          : u.id === userId
          ? { ...u, friends: u.friends.filter(id => id !== currentUser.id) }
          : u
      ));
    } else {
      setCurrentUser(prev => ({ ...prev, friends: [...prev.friends, userId] }));
      setUsers(prev => prev.map(u => 
        u.id === currentUser.id 
          ? { ...u, friends: [...u.friends, userId] }
          : u.id === userId
          ? { ...u, friends: [...u.friends, currentUser.id] }
          : u
      ));
      addNotification({
        id: Date.now(),
        type: 'friend',
        userId: currentUser.id,
        targetUserId: userId,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const getUser = (userId) => users.find(u => u.id === userId);
  
  const formatTime = (timestamp) => {
    const diff = Date.now() - new Date(timestamp).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const getFilteredPosts = () => {
    let filtered = posts;
    
    // Filter by tab
    if (activeTab === 'profile') {
      filtered = posts.filter(post => post.userId === currentUser?.id);
    } else if (activeTab === 'friends') {
      filtered = posts.filter(post => 
        currentUser?.friends.includes(post.userId) &&
        (post.privacy === 'public' || post.privacy === 'friends')
      );
    } else if (activeTab === 'home') {
      filtered = posts.filter(post => 
        post.privacy === 'public' || 
        post.userId === currentUser?.id ||
        (post.privacy === 'friends' && currentUser?.friends.includes(post.userId))
      );
    }
    
    return filtered;
  };

  const getFilteredUsers = () => {
    if (!searchQuery.trim()) return users;
    
    return users.filter(user => 
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.bio.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  if (!currentUser) return <div>Loading...</div>;

  const displayedPosts = getFilteredPosts();
  const searchResults = searchQuery.trim() ? getFilteredUsers().filter(u => u.id !== currentUser.id) : [];

  return (
    <div className="app">
      <header className="header">
        <h1 className="logo">SocialHub</h1>
        <div className="search-container">
          <input 
            type="text" 
            placeholder="Search users..." 
            className="search-input" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery.trim() && (
            <div className="search-results">
              {searchResults.length === 0 ? (
                <p className="empty">No users found</p>
              ) : (
                searchResults.map(user => (
                  <div key={user.id} className="search-result-item" onClick={() => {
                    setSearchQuery('');
                    setActiveTab('discover');
                  }}>
                    <div className="avatar-sm">{user.avatar}</div>
                    <div>
                      <p className="name">{user.name}</p>
                      <p className="username">{user.username}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        <div className="header-actions">
          <button className="icon-btn" onClick={() => setShowNotifications(!showNotifications)}>
            <Bell size={24} />
            {notifications.length > 0 && <span className="badge">{notifications.length}</span>}
          </button>
          <div className="avatar">{currentUser.avatar}</div>
        </div>
      </header>

      {showNotifications && (
        <div className="notifications-panel">
          <div className="panel-header">
            <h3>Notifications</h3>
            <button onClick={() => setShowNotifications(false)}><X size={20} /></button>
          </div>
          {notifications.length === 0 ? (
            <p className="empty">No notifications</p>
          ) : (
            notifications.map(n => {
              const user = getUser(n.userId);
              return (
                <div key={n.id} className="notification-item">
                  <div className="avatar-sm">{user?.avatar}</div>
                  <div>
                    <p>
                      <strong>{user?.name}</strong> 
                      {n.type === 'like' && ' liked your post'}
                      {n.type === 'comment' && ' commented on your post'}
                      {n.type === 'friend' && ' sent you a friend request'}
                    </p>
                    <p className="time">{formatTime(n.timestamp)}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      <div className="container">
        <aside className="sidebar">
          <button 
            className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`} 
            onClick={() => setActiveTab('home')}
          >
            <Home size={20} /> Home
          </button>
          <button 
            className={`nav-btn ${activeTab === 'profile' ? 'active' : ''}`} 
            onClick={() => setActiveTab('profile')}
          >
            <User size={20} /> Profile
          </button>
          <button 
            className={`nav-btn ${activeTab === 'friends' ? 'active' : ''}`} 
            onClick={() => setActiveTab('friends')}
          >
            <Users size={20} /> Friends
          </button>
          <button 
            className={`nav-btn ${activeTab === 'discover' ? 'active' : ''}`} 
            onClick={() => setActiveTab('discover')}
          >
            <Search size={20} /> Discover
          </button>
        </aside>

        <main className="feed">
          {(activeTab === 'home' || activeTab === 'profile') && (
            <div className="create-post">
              <div className="avatar">{currentUser.avatar}</div>
              <div className="post-input-area">
                <textarea
                  value={newPostContent}
                  onChange={(e) => setNewPostContent(e.target.value)}
                  placeholder="What's on your mind?"
                  rows="3"
                />
                
                {uploadedMedia && (
                  <div className="media-preview">
                    {uploadedMedia.type === 'image' ? (
                      <img src={uploadedMedia.url} alt="Upload preview" />
                    ) : (
                      <video src={uploadedMedia.url} controls />
                    )}
                    <button 
                      className="remove-media" 
                      onClick={() => setUploadedMedia(null)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                
                <div className="post-actions">
                  <div className="media-btns">
                    <input
                      type="file"
                      ref={imageInputRef}
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                    <input
                      type="file"
                      ref={videoInputRef}
                      accept="video/*"
                      onChange={handleVideoUpload}
                      style={{ display: 'none' }}
                    />
                    <button 
                      className="icon-btn" 
                      onClick={() => imageInputRef.current?.click()}
                      title="Upload Image"
                    >
                      <Image size={20} />
                    </button>
                    <button 
                      className="icon-btn" 
                      onClick={() => videoInputRef.current?.click()}
                      title="Upload Video"
                    >
                      <Video size={20} />
                    </button>
                    <select value={newPostPrivacy} onChange={(e) => setNewPostPrivacy(e.target.value)}>
                      <option value="public">Public</option>
                      <option value="friends">Friends</option>
                      <option value="private">Only Me</option>
                    </select>
                  </div>
                  <button 
                    className="btn-primary" 
                    onClick={handleCreatePost} 
                    disabled={!newPostContent.trim() && !uploadedMedia}
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'discover' ? (
            <div className="discover">
              <h2>Suggested Users</h2>
              {users.filter(u => u.id !== currentUser.id).map(user => {
                const isFriend = currentUser.friends.includes(user.id);
                return (
                  <div key={user.id} className="user-card">
                    <div className="user-info">
                      <div className="avatar-lg">{user.avatar}</div>
                      <div>
                        <h3>{user.name}</h3>
                        <p className="username">{user.username}</p>
                        <p className="bio">{user.bio}</p>
                      </div>
                    </div>
                    <button 
                      className={isFriend ? 'btn-secondary' : 'btn-primary'} 
                      onClick={() => handleFriendRequest(user.id)}
                    >
                      {isFriend ? (
                        <>
                          <UserCheck size={16} /> Friends
                        </>
                      ) : (
                        <>
                          <UserPlus size={16} /> Add Friend
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <>
              {displayedPosts.length === 0 ? (
                <div className="empty-state">
                  <p>No posts to show</p>
                  {activeTab === 'friends' && currentUser.friends.length === 0 && (
                    <p className="hint">Add some friends to see their posts!</p>
                  )}
                </div>
              ) : (
                displayedPosts.map(post => {
                  const author = getUser(post.userId);
                  const isLiked = post.likes.includes(currentUser.id);
                  return (
                    <div key={post.id} className="post-card">
                      <div className="post-header">
                        <div className="avatar">{author?.avatar}</div>
                        <div>
                          <h3>{author?.name}</h3>
                          <p className="time">
                            {formatTime(post.timestamp)} 
                            {post.privacy === 'friends' && <Lock size={12} />}
                            {post.privacy === 'public' && <Globe size={12} />}
                          </p>
                        </div>
                      </div>
                      
                      <p className="post-content">{post.content}</p>
                      
                      {post.media && (
                        <div className="post-media">
                          {post.media.type === 'image' ? (
                            <img src={post.media.url} alt="Post content" />
                          ) : (
                            <video src={post.media.url} controls />
                          )}
                        </div>
                      )}
                      
                      <div className="post-actions-bar">
                        <button 
                          className={`action-btn ${isLiked ? 'liked' : ''}`} 
                          onClick={() => handleLike(post.id)}
                        >
                          <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} /> {post.likes.length}
                        </button>
                        <button 
                          className="action-btn" 
                          onClick={() => setSelectedPost(selectedPost === post.id ? null : post.id)}
                        >
                          <MessageCircle size={20} /> {post.comments.length}
                        </button>
                        <button className="action-btn">
                          <Share2 size={20} />
                        </button>
                      </div>
                      
                      {selectedPost === post.id && (
                        <div className="comments-section">
                          {post.comments.map(comment => {
                            const commenter = getUser(comment.userId);
                            return (
                              <div key={comment.id} className="comment">
                                <div className="avatar-sm">{commenter?.avatar}</div>
                                <div className="comment-content">
                                  <strong>{commenter?.name}</strong>
                                  <p>{comment.content}</p>
                                  <span className="comment-time">{formatTime(comment.timestamp)}</span>
                                </div>
                              </div>
                            );
                          })}
                          <div className="comment-input">
                            <input
                              type="text"
                              value={commentText[post.id] || ''}
                              onChange={(e) => setCommentText(prev => ({ ...prev, [post.id]: e.target.value }))}
                              onKeyPress={(e) => e.key === 'Enter' && handleComment(post.id)}
                              placeholder="Write a comment..."
                            />
                            <button onClick={() => handleComment(post.id)}>
                              <Send size={18} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </>
          )}
        </main>

        <aside className="right-sidebar">
          <div className="friends-widget">
            <h3>Friends ({currentUser.friends.length})</h3>
            {currentUser.friends.length === 0 ? (
              <p className="empty">No friends yet</p>
            ) : (
              currentUser.friends.slice(0, 5).map(friendId => {
                const friend = getUser(friendId);
                return (
                  <div key={friendId} className="friend-item">
                    <div className="avatar-sm">{friend?.avatar}</div>
                    <div>
                      <p className="name">{friend?.name}</p>
                      <p className="username">{friend?.username}</p>
                    </div>
                  </div>
                );
              })
            )}
            {currentUser.friends.length > 5 && (
              <button 
                className="see-all-btn"
                onClick={() => setActiveTab('friends')}
              >
                See all friends
              </button>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SocialNetworkPlatform;