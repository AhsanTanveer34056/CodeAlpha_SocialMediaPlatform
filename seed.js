const bcrypt = require('bcryptjs');
const db = require('./db/database');

const users = [
  { username: 'alex_dev',   email: 'alex@demo.com',   password: 'pass123', bio: 'Full-stack developer. Coffee addict. Building cool things 🚀', avatar: 'https://i.pravatar.cc/150?img=3' },
  { username: 'sarah_photo',email: 'sarah@demo.com',  password: 'pass123', bio: 'Photographer & traveller 📸 | Capturing moments around the world', avatar: 'https://i.pravatar.cc/150?img=5' },
  { username: 'mike_codes', email: 'mike@demo.com',   password: 'pass123', bio: 'Open source enthusiast. JavaScript & Python lover.', avatar: 'https://i.pravatar.cc/150?img=7' },
  { username: 'luna_art',   email: 'luna@demo.com',   password: 'pass123', bio: 'Digital artist & illustrator ✏️ | Sharing my creative journey', avatar: 'https://i.pravatar.cc/150?img=9' },
  { username: 'jay_fitness', email: 'jay@demo.com',   password: 'pass123', bio: 'Personal trainer 💪 | Helping you reach your fitness goals', avatar: 'https://i.pravatar.cc/150?img=12' },
];

const posts = [
  { user: 'alex_dev',    content: 'Just deployed my first full-stack app to production. Six months of learning and it finally feels real. If you\'re just starting out — keep going, it\'s worth it! 🎉' },
  { user: 'alex_dev',    content: 'Hot take: writing clean code is a form of empathy for your future self and teammates. Comments should explain WHY, not what.' },
  { user: 'sarah_photo', content: 'Golden hour in Santorini last week. No filter needed — nature just does its thing. 🌅', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=80' },
  { user: 'sarah_photo', content: 'Morning hike ✅  Caught this view at 6am and it made every step worth it. 🏔️', image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&q=80' },
  { user: 'mike_codes',  content: 'Spent the weekend contributing to an open source project for the first time. The maintainers were incredibly welcoming. OSS community is 🔥' },
  { user: 'mike_codes',  content: 'Reminder: you don\'t need to understand everything before you start building. Start messy, refine as you go.' },
  { user: 'luna_art',    content: 'New digital painting — spent about 12 hours on this one. Trying a new style with more texture and depth 🎨', image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80' },
  { user: 'luna_art',    content: 'Art tip: when you\'re stuck creatively, take a walk. Some of my best ideas come when I\'m away from the screen.' },
  { user: 'jay_fitness', content: 'Morning workout done ✅  Remember — the hardest part is just showing up. Once you\'re there, your body takes over. What\'s your go-to morning routine?', image: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&q=80' },
  { user: 'jay_fitness', content: '3 things I wish I knew when I started training:\n1. Consistency beats intensity\n2. Sleep is part of the workout\n3. You can\'t out-train a bad diet' },
];

const comments = [
  { postIdx: 0, user: 'sarah_photo', content: 'This is so inspiring! Congrats on shipping it 🎉' },
  { postIdx: 0, user: 'mike_codes',  content: 'Six months is actually really fast. Keep building!' },
  { postIdx: 0, user: 'luna_art',    content: 'Love hearing stories like this. You should write a blog post about the journey!' },
  { postIdx: 1, user: 'mike_codes',  content: 'Couldn\'t agree more. Future you will thank you.' },
  { postIdx: 2, user: 'alex_dev',    content: 'Absolutely stunning 😍 What camera do you use?' },
  { postIdx: 2, user: 'luna_art',    content: 'The colours are unreal!' },
  { postIdx: 2, user: 'jay_fitness', content: 'Goals. I need to visit Santorini someday.' },
  { postIdx: 3, user: 'alex_dev',    content: '6am hike? You\'re a different breed 😄' },
  { postIdx: 4, user: 'alex_dev',    content: 'Which project? Always looking for good ones to contribute to.' },
  { postIdx: 4, user: 'luna_art',    content: 'The OSS community is the best 💙' },
  { postIdx: 6, user: 'sarah_photo', content: 'The texture work on this is incredible. 12 hours well spent!' },
  { postIdx: 6, user: 'alex_dev',    content: 'Wow. This is beautiful 🎨' },
  { postIdx: 8, user: 'alex_dev',    content: 'This is the motivation I needed this morning!' },
  { postIdx: 8, user: 'mike_codes',  content: 'Showing up is genuinely 90% of it.' },
  { postIdx: 9, user: 'sarah_photo', content: 'Point 2 is so underrated. Sleep is everything.' },
];

// likes[postIdx] = array of usernames who liked it
const likes = {
  0: ['sarah_photo', 'mike_codes', 'luna_art', 'jay_fitness'],
  1: ['mike_codes', 'luna_art'],
  2: ['alex_dev', 'mike_codes', 'luna_art', 'jay_fitness'],
  3: ['alex_dev', 'mike_codes', 'jay_fitness'],
  4: ['alex_dev', 'luna_art', 'jay_fitness'],
  5: ['alex_dev', 'sarah_photo'],
  6: ['alex_dev', 'sarah_photo', 'mike_codes', 'jay_fitness'],
  7: ['mike_codes', 'jay_fitness'],
  8: ['alex_dev', 'sarah_photo', 'mike_codes', 'luna_art'],
  9: ['alex_dev', 'sarah_photo', 'luna_art'],
};

// follows: [follower, following]
const follows = [
  ['alex_dev',    'sarah_photo'],
  ['alex_dev',    'mike_codes'],
  ['alex_dev',    'luna_art'],
  ['sarah_photo', 'alex_dev'],
  ['sarah_photo', 'luna_art'],
  ['sarah_photo', 'jay_fitness'],
  ['mike_codes',  'alex_dev'],
  ['mike_codes',  'jay_fitness'],
  ['luna_art',    'sarah_photo'],
  ['luna_art',    'mike_codes'],
  ['jay_fitness', 'alex_dev'],
  ['jay_fitness', 'sarah_photo'],
];

async function seed() {
  await db.init();
  console.log('Seeding database...');

  // Insert users
  const userIds = {};
  for (const u of users) {
    const hash = await bcrypt.hash(u.password, 10);
    try {
      const r = db.prepare(
        'INSERT INTO users (username, email, password, bio, avatar) VALUES (?, ?, ?, ?, ?)'
      ).run(u.username, u.email, hash, u.bio, u.avatar);
      userIds[u.username] = r.lastInsertRowid;
      console.log(`  user: ${u.username} (id ${r.lastInsertRowid})`);
    } catch {
      const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(u.username);
      if (existing) {
        userIds[u.username] = existing.id;
        console.log(`  user: ${u.username} already exists`);
      }
    }
  }

  // Insert posts (store by index for comment/like mapping)
  const postIds = [];
  for (const p of posts) {
    const uid = userIds[p.user];
    if (!uid) { postIds.push(null); continue; }
    const r = db.prepare(
      'INSERT INTO posts (user_id, content, image) VALUES (?, ?, ?)'
    ).run(uid, p.content, p.image || '');
    postIds.push(r.lastInsertRowid);
    console.log(`  post by ${p.user}: "${p.content.slice(0, 40)}..."`);
  }

  // Insert comments
  for (const c of comments) {
    const postId = postIds[c.postIdx];
    const uid = userIds[c.user];
    if (!postId || !uid) continue;
    db.prepare('INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)').run(postId, uid, c.content);
  }
  console.log(`  inserted ${comments.length} comments`);

  // Insert likes
  for (const [idx, likers] of Object.entries(likes)) {
    const postId = postIds[parseInt(idx)];
    if (!postId) continue;
    for (const liker of likers) {
      const uid = userIds[liker];
      if (!uid) continue;
      try {
        db.prepare('INSERT INTO likes (post_id, user_id) VALUES (?, ?)').run(postId, uid);
      } catch {}
    }
  }
  console.log(`  inserted likes`);

  // Insert follows
  for (const [follower, following] of follows) {
    const frid = userIds[follower];
    const fgid = userIds[following];
    if (!frid || !fgid) continue;
    try {
      db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(frid, fgid);
    } catch {}
  }
  console.log(`  inserted follows`);

  console.log('\nDone! Login with any user — password is: pass123');
  console.log('Accounts: alex_dev, sarah_photo, mike_codes, luna_art, jay_fitness');
}

seed().catch(err => { console.error(err); process.exit(1); });
