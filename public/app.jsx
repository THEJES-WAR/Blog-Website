const { useEffect, useState } = React;
const apiBase = '/api';

async function fetchJSON(url, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  const res = await fetch(url, { ...options, headers });
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status}`);
  }
  return res.json();
}

function useAuth() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = window.localStorage.getItem('blog_token');
    const storedUser = window.localStorage.getItem('blog_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const loginWithGoogleCredential = async (credential) => {
    const data = await fetchJSON(`${apiBase}/auth/google`, {
      method: 'POST',
      body: JSON.stringify({ credential })
    });
    setToken(data.token);
    setUser(data.user);
    window.localStorage.setItem('blog_token', data.token);
    window.localStorage.setItem('blog_user', JSON.stringify(data.user));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    window.localStorage.removeItem('blog_token');
    window.localStorage.removeItem('blog_user');
  };

  return { user, token, loading, loginWithGoogleCredential, logout };
}

function Avatar({ user, size = 32 }) {
  if (!user) return null;
  return (
    <div className="avatar" style={{ width: size, height: size }}>
      <img src={user.avatar} alt={user.name} />
    </div>
  );
}

function PostCard({ post, onOpen, onLike, currentUserId }) {
  const likesCount = (post.likes || []).length;
  const liked = currentUserId
    ? (post.likes || []).includes(currentUserId)
    : false;

  return (
    <article className="post-card" onClick={() => onOpen(post.id)}>
      <div className="post-image">
        <img src={post.coverImage || ''} alt={post.title} />
      </div>
      <div className="post-body">
        <div className="post-meta">
          <span className="post-badge">
            @{post.authorUsername} · {post.date}
          </span>
        </div>
        <h3 className="post-title">{post.title}</h3>
        <p className="post-excerpt">{post.excerpt || ''}</p>
        <div className="post-tags">
          {(post.tags || []).map((tag) => (
            <span key={tag} className="tag">
              #{tag}
            </span>
          ))}
        </div>
        <div className="post-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className={`chip like-chip ${liked ? 'liked' : ''}`}
            onClick={() => onLike(post.id)}
          >
            ♥ {likesCount}
          </button>
          <span className="comments-count">
            💬 {(post.comments || []).length}
          </span>
        </div>
      </div>
    </article>
  );
}

function PostModal({ post, onClose, onComment, currentUser }) {
  const [commentText, setCommentText] = useState('');

  if (!post) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    onComment(post.id, commentText.trim());
    setCommentText('');
  };

  return (
    <div className="modal">
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-body glass">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <article>
          <h1>{post.title}</h1>
          <div className="modal-meta">
            <span>
              @{post.authorUsername} · {post.date}
            </span>
          </div>
          <div className="modal-content-text">
            {post.content
              .split('\n')
              .map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
          </div>
          <div className="modal-tags">
            {(post.tags || []).map((tag) => (
              <span key={tag} className="tag">
                #{tag}
              </span>
            ))}
          </div>
          <div className="comments-section">
            <h3>Comments</h3>
            {(post.comments || []).length === 0 && (
              <p className="muted">No comments yet. Be the first.</p>
            )}
            <div className="comments-list">
              {(post.comments || []).map((c) => (
                <div key={c.id} className="comment-row">
                  <div className="comment-avatar">
                    <img src={c.authorAvatar} alt={c.authorName} />
                  </div>
                  <div className="comment-body">
                    <div className="comment-meta">
                      <span className="comment-author">@{c.authorUsername}</span>
                      <span className="comment-date">
                        {new Date(c.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p className="comment-text">{c.text}</p>
                  </div>
                </div>
              ))}
            </div>
            {currentUser ? (
              <form onSubmit={handleSubmit} className="comment-form">
                <input
                  type="text"
                  placeholder="Write a comment…"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />
                <button type="submit" className="btn primary small">
                  Post
                </button>
              </form>
            ) : (
              <p className="muted small">
                Log in with Google to leave a comment.
              </p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

function HeroSection({ onExplore, onStartWriting }) {
  return (
    <section id="hero-section" className="hero-section">
      <div className="hero-content glass">
        <p className="pill">React · Google login · Social blog</p>
        <h1>Share your ideas with the world.</h1>
        <p className="subtitle">
          A beautiful blogging space where you can write, explore posts from
          others, and interact with likes and comments.
        </p>
        <div className="hero-actions">
          <button className="btn primary" onClick={onExplore}>
            Explore posts
          </button>
          <button className="btn ghost" onClick={onStartWriting}>
            Start writing
          </button>
        </div>
        <p className="meta">
          Powered by <span className="accent">Express API</span> +
          <span className="accent"> React 18</span> +
          <span className="accent"> Google login</span>.
        </p>
      </div>
      <div className="hero-visual glass">
        <div className="hero-card">
          <div className="hero-card-header">
            <span className="dot red"></span>
            <span className="dot yellow"></span>
            <span className="dot green"></span>
          </div>
          <div className="hero-card-body">
            <div className="code-line short"></div>
            <div className="code-line long"></div>
            <div className="code-line medium"></div>
            <div className="hero-tag">/api/posts → React state</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AboutSection() {
  return (
    <section id="about-section" className="about-section glass">
      <div className="about-text">
        <h2>About this blog</h2>
        <p>
          This is a full‑stack demo blog built with Node.js, Express,
          React 18, and Google login. It is intentionally simple but with a
          polished, modern UI.
        </p>
        <p>
          You can sign in with your Google account, create posts with rich
          descriptions, and interact with posts from other users by liking and
          commenting.
        </p>
        <p>
          Use this as a starting point and extend it with your own ideas: add
          categories, search, rich text editing, or connect it to a real
          database.
        </p>
      </div>
    </section>
  );
}

function WriteSection({ user, token, onPostCreated }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!user) {
    return (
      <section className="about-section glass">
        <div className="about-text">
          <h2>Start writing</h2>
          <p>You need to be logged in with Google to publish a post.</p>
        </div>
      </section>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const body = {
        title: title.trim(),
        content: content.trim(),
        tags: tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        coverImage: coverImage.trim() || undefined
      };
      const post = await fetchJSON(`${apiBase}/posts`, {
        method: 'POST',
        body: JSON.stringify(body),
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setTitle('');
      setContent('');
      setTags('');
      setCoverImage('');
      onPostCreated(post);
    } catch (err) {
      console.error(err);
      setError('Failed to publish post. Make sure the server is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="about-section glass">
      <div className="about-text">
        <h2>Write a new post</h2>
        <p>
          Share your thoughts, tutorials, or stories. Add a catchy title and a
          detailed description.
        </p>
      </div>
      <form className="write-form" onSubmit={handleSubmit}>
        <div className="form-row">
          <label>Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Amazing blog post title"
          />
        </div>
        <div className="form-row">
          <label>Content</label>
          <textarea
            rows="6"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write your story here..."
          />
        </div>
        <div className="form-row two-col">
          <div>
            <label>Tags (comma separated)</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="design, react, life"
            />
          </div>
          <div>
            <label>Cover image URL (optional)</label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
            />
          </div>
        </div>
        {error && <p className="error-text">{error}</p>}
        <button
          type="submit"
          className="btn primary"
          disabled={submitting}
        >
          {submitting ? 'Publishing…' : 'Publish post'}
        </button>
      </form>
    </section>
  );
}

function ExploreSection({
  posts,
  loading,
  error,
  onOpenPost,
  onLikePost,
  currentUser
}) {
  const hasPosts = posts && posts.length > 0;

  return (
    <section id="posts-section" className="posts-section">
      <div className="section-header">
        <h2>Explore posts</h2>
        <p>Discover posts from you and other creators.</p>
      </div>

      {loading && <p className="empty-state">Loading posts…</p>}
      {error && !loading && <p className="empty-state">{error}</p>}

      {!loading && !error && (
        <>
          <div className="posts-grid">
            {posts
              .slice()
              .reverse()
              .map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onOpen={onOpenPost}
                  onLike={onLikePost}
                  currentUserId={currentUser?.id}
                />
              ))}
          </div>
          {!hasPosts && (
            <div className="empty-state">
              <p>No posts yet. Once you create some, they will appear here.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function ProfileSection({ user }) {
  if (!user) {
    return (
      <section className="about-section glass">
        <div className="about-text">
          <h2>Your profile</h2>
          <p>Sign in with Google to see your profile information.</p>
        </div>
      </section>
    );
  }
  return (
    <section className="about-section glass">
      <div className="profile-header">
        <Avatar user={user} size={56} />
        <div>
          <h2>{user.name}</h2>
          <p className="muted">
            @{user.username} · {user.email}
          </p>
        </div>
      </div>
      <div className="about-text">
        <p>
          This is your space. Customize the code to show your own stats,
          bookmarks, or drafts.
        </p>
      </div>
    </section>
  );
}

function LoginButton({ user, onLogout, onOpenLogin }) {
  if (user) {
    return (
      <div className="nav-auth">
        <button className="chip ghost" onClick={onLogout}>
          Log out
        </button>
      </div>
    );
  }
  return (
    <div className="nav-auth">
      <button className="chip primary-chip" onClick={onOpenLogin}>
        Log in
      </button>
    </div>
  );
}

function GoogleLoginModal({ open, onClose, onGoogleLogin }) {
  useEffect(() => {
    if (!open) return;
    if (!window.google || !window.google.accounts) return;

    window.google.accounts.id.initialize({
      client_id: 'YOUR_GOOGLE_CLIENT_ID_HERE',
      callback: (response) => {
        onGoogleLogin(response.credential);
        onClose();
      }
    });

    window.google.accounts.id.renderButton(
      document.getElementById('googleSignInButton'),
      {
        theme: 'outline',
        size: 'large',
        type: 'standard',
        shape: 'pill'
      }
    );
  }, [open, onClose, onGoogleLogin]);

  if (!open) return null;

  return (
    <div className="modal">
      <div className="modal-backdrop" onClick={onClose}></div>
      <div className="modal-body glass login-modal">
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Welcome back</h2>
        <p className="subtitle">
          Sign in with your Google account to publish posts, like, and comment.
        </p>
        <div id="googleSignInButton" className="google-btn-host"></div>
        <p className="muted small">
          Note: replace <code>YOUR_GOOGLE_CLIENT_ID_HERE</code> with your real
          client ID in the code to enable Google login.
        </p>
      </div>
    </div>
  );
}

function App() {
  const { user, token, loading: authLoading, loginWithGoogleCredential, logout } =
    useAuth();

  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [error, setError] = useState('');
  const [activePost, setActivePost] = useState(null);
  const [page, setPage] = useState('home'); // home | explore | write | about | profile
  const [loginOpen, setLoginOpen] = useState(false);

  const loadPosts = async () => {
    setLoadingPosts(true);
    setError('');
    try {
      const data = await fetchJSON(`${apiBase}/posts`);
      setPosts(data);
    } catch (err) {
      console.error(err);
      setError('Failed to load posts. Check that the server is running.');
    } finally {
      setLoadingPosts(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleOpenPost = async (id) => {
    try {
      const post = await fetchJSON(`${apiBase}/posts/${id}`);
      setActivePost(post);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikePost = async (id) => {
    if (!token) {
      setLoginOpen(true);
      return;
    }
    try {
      await fetchJSON(`${apiBase}/posts/${id}/like`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      await loadPosts();
      if (activePost && activePost.id === id) {
        const updated = await fetchJSON(`${apiBase}/posts/${id}`);
        setActivePost(updated);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (postId, text) => {
    if (!token) {
      setLoginOpen(true);
      return;
    }
    try {
      await fetchJSON(`${apiBase}/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ text }),
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const updated = await fetchJSON(`${apiBase}/posts/${postId}`);
      setActivePost(updated);
      await loadPosts();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostCreated = (post) => {
    setPosts((prev) => [...prev, post]);
    setPage('explore');
  };

  const onGoogleLogin = async (credential) => {
    try {
      await loginWithGoogleCredential(credential);
    } catch (err) {
      console.error(err);
      alert('Google login failed. Check your client ID and backend.');
    }
  };

  const renderPage = () => {
    if (page === 'home') {
      return (
        <>
          <HeroSection
            onExplore={() => setPage('explore')}
            onStartWriting={() => setPage('write')}
          />
          <AboutSection />
        </>
      );
    }
    if (page === 'explore') {
      return (
        <ExploreSection
          posts={posts}
          loading={loadingPosts}
          error={error}
          onOpenPost={handleOpenPost}
          onLikePost={handleLikePost}
          currentUser={user}
        />
      );
    }
    if (page === 'write') {
      return (
        <WriteSection
          user={user}
          token={token}
          onPostCreated={handlePostCreated}
        />
      );
    }
    if (page === 'about') {
      return <AboutSection />;
    }
    if (page === 'profile') {
      return <ProfileSection user={user} />;
    }
    return null;
  };

  return (
    <div className="page-wrapper">
      <header className="top-nav glass">
        <div className="logo">
          <span className="logo-badge">B</span>
          <span className="logo-text">My Social Blog</span>
        </div>
        <nav className="nav-links">
          <button
            className={page === 'home' ? 'active' : ''}
            onClick={() => setPage('home')}
          >
            Home
          </button>
          <button
            className={page === 'explore' ? 'active' : ''}
            onClick={() => setPage('explore')}
          >
            Explore
          </button>
          <button
            className={page === 'write' ? 'active' : ''}
            onClick={() => setPage('write')}
          >
            Write
          </button>
          <button
            className={page === 'about' ? 'active' : ''}
            onClick={() => setPage('about')}
          >
            About
          </button>
          <button
            className={page === 'profile' ? 'active' : ''}
            onClick={() => setPage('profile')}
          >
            Profile
          </button>
        </nav>
        {!authLoading && (
          <LoginButton
            user={user}
            onLogout={logout}
            onOpenLogin={() => setLoginOpen(true)}
          />
        )}
      </header>

      <main>{renderPage()}</main>

      <footer className="footer">
        <p>Built with ❤️ using Node.js, Express, React, and Google login.</p>
      </footer>

      <PostModal
        post={activePost}
        onClose={() => setActivePost(null)}
        onComment={handleComment}
        currentUser={user}
      />

      <GoogleLoginModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        onGoogleLogin={onGoogleLogin}
      />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
