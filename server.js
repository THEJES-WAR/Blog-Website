const express = require('express');
const path = require('path');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// In a real app you would use a database.
// For this example we use in-memory arrays (reset on server restart).
const users = [];
let posts = [
  {
    id: 1,
    title: 'Welcome to My Blog',
    authorName: 'Admin',
    authorUsername: 'admin',
    authorAvatar:
      'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
    date: '2026-01-09',
    tags: ['intro', 'welcome'],
    coverImage:
      'https://images.pexels.com/photos/1181671/pexels-photo-1181671.jpeg?auto=compress&cs=tinysrgb&w=1200',
    excerpt: 'This is a simple, beautiful blog built with Node and React.',
    content:
      'Thanks for visiting this demo blog! It has a minimal backend and an attractive frontend. Feel free to customize the posts, styles, and layout to make it your own.',
    likes: [],
    comments: []
  },
  {
    id: 2,
    title: 'Designing a Clean Blog Layout',
    authorName: 'Admin',
    authorUsername: 'admin',
    authorAvatar:
      'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
    date: '2026-01-08',
    tags: ['design', 'frontend'],
    coverImage:
      'https://images.pexels.com/photos/196645/pexels-photo-196645.jpeg?auto=compress&cs=tinysrgb&w=1200',
    excerpt:
      'A few simple design tricks can make your blog look modern and professional.',
    content:
      'Use plenty of white space, a readable font, and soft shadows. Combine a strong accent color with a neutral background. Keep your content area narrow for easier reading, and use cards to separate posts visually.',
    likes: [],
    comments: []
  }
];

// === Auth setup ===
// Replace with your own Google Client ID from Google Cloud Console
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || 'YOUR_GOOGLE_CLIENT_ID_HERE';
const googleClient = new OAuth2Client(GOOGLE_CLIENT_ID);

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function createUsernameFromEmail(email) {
  const base = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').slice(0, 15);
  let username = base || 'user';
  let suffix = 1;
  while (users.some((u) => u.username === username)) {
    username = `${base || 'user'}${suffix}`;
    suffix += 1;
  }
  return username;
}

function createToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      username: user.username,
      name: user.name
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : null;
  if (!token) {
    return res.status(401).json({ message: 'Missing auth token' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = users.find((u) => u.id === payload.sub);
    if (!user) {
      return res.status(401).json({ message: 'User not found' });
    }
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.use(cors());
app.use(express.json());

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// === Auth routes ===
app.post('/api/auth/google', async (req, res) => {
  const { credential } = req.body;
  if (!credential) {
    return res.status(400).json({ message: 'Missing Google credential' });
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const googleId = payload.sub;
    const email = payload.email;
    const name = payload.name || email;
    const picture = payload.picture;

    let user = users.find((u) => u.googleId === googleId);
    if (!user) {
      const username = createUsernameFromEmail(email);
      user = {
        id: users.length ? users[users.length - 1].id + 1 : 1,
        googleId,
        email,
        name,
        username,
        avatar:
          picture ||
          'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200',
        createdAt: new Date().toISOString()
      };
      users.push(user);
    }

    const token = createToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        username: user.username,
        avatar: user.avatar
      }
    });
  } catch (err) {
    console.error('Google auth error:', err);
    return res.status(401).json({ message: 'Google authentication failed' });
  }
});

app.get('/api/me', authMiddleware, (req, res) => {
  const user = req.user;
  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    username: user.username,
    avatar: user.avatar
  });
});

// === Post routes ===
app.get('/api/posts', (req, res) => {
  res.json(posts);
});

app.get('/api/posts/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  res.json(post);
});

// Create post – requires auth
app.post('/api/posts', authMiddleware, (req, res) => {
  const { title, content, tags, coverImage } = req.body;
  if (!title || !content) {
    return res
      .status(400)
      .json({ message: 'title and content are required' });
  }

  const user = req.user;
  const newPost = {
    id: posts.length ? posts[posts.length - 1].id + 1 : 1,
    title,
    authorName: user.name,
    authorUsername: user.username,
    authorAvatar: user.avatar,
    content,
    excerpt: content.slice(0, 160) + (content.length > 160 ? '…' : ''),
    tags: tags || [],
    coverImage:
      coverImage ||
      'https://images.pexels.com/photos/196645/pexels-photo-196645.jpeg?auto=compress&cs=tinysrgb&w=1200',
    date: new Date().toISOString().split('T')[0],
    likes: [],
    comments: []
  };

  posts.push(newPost);
  res.status(201).json(newPost);
});

// Like / unlike post
app.post('/api/posts/:id/like', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  const userId = req.user.id;
  post.likes = post.likes || [];
  if (post.likes.includes(userId)) {
    post.likes = post.likes.filter((uid) => uid !== userId);
  } else {
    post.likes.push(userId);
  }
  res.json({ likes: post.likes.length, liked: post.likes.includes(userId) });
});

// Comment on post
app.post('/api/posts/:id/comments', authMiddleware, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const { text } = req.body;
  if (!text) {
    return res.status(400).json({ message: 'Comment text is required' });
  }
  const post = posts.find((p) => p.id === id);
  if (!post) {
    return res.status(404).json({ message: 'Post not found' });
  }
  const user = req.user;
  const comment = {
    id: post.comments.length ? post.comments[post.comments.length - 1].id + 1 : 1,
    authorName: user.name,
    authorUsername: user.username,
    authorAvatar: user.avatar,
    text,
    createdAt: new Date().toISOString()
  };
  post.comments.push(comment);
  res.status(201).json(comment);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});


