let currentUser = null;

// ─── Init ───────────────────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', async () => {
  const token = localStorage.getItem('token');
  if (token) {
    try {
      currentUser = await API.getMe();
      localStorage.setItem('user', JSON.stringify(currentUser));
      showApp();
      showFeed();
    } catch {
      logout();
    }
  }

  // Auth forms
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);

  // Char counter
  document.getElementById('postContent').addEventListener('input', function () {
    const remaining = 280 - this.value.length;
    const el = document.getElementById('charCount');
    el.textContent = remaining;
    el.classList.toggle('warn', remaining < 20);
  });
});

// ─── Auth ───────────────────────────────────────────────────────────────────

function showTab(tab) {
  document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
  document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
  document.getElementById('loginTab').classList.toggle('active', tab === 'login');
  document.getElementById('registerTab').classList.toggle('active', tab === 'register');
  document.getElementById('loginError').textContent = '';
  document.getElementById('registerError').textContent = '';
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  try {
    const { user, token } = await API.login(email, password);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    currentUser = user;
    showApp();
    showFeed();
  } catch (err) {
    errEl.textContent = err.message;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById('regUsername').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const errEl = document.getElementById('registerError');
  try {
    const { user, token } = await API.register(username, email, password);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    currentUser = user;
    showApp();
    showFeed();
  } catch (err) {
    errEl.textContent = err.message;
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
  document.getElementById('app').classList.add('hidden');
  document.getElementById('authModal').classList.add('active');
}

function showApp() {
  document.getElementById('authModal').classList.remove('active');
  document.getElementById('app').classList.remove('hidden');
}

// ─── Views ──────────────────────────────────────────────────────────────────

function setActiveNav(id) {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

async function showFeed() {
  setActiveNav('navFeed');
  showView('feedView');
  renderSidebar();
  loadFeed();
}

async function showExplore() {
  setActiveNav('navExplore');
  showView('exploreView');
  loadExplore();
}

function showMyProfile() {
  setActiveNav('navProfile');
  showProfile(currentUser.username);
}

// ─── Sidebar ────────────────────────────────────────────────────────────────

function renderSidebar() {
  if (!currentUser) return;
  document.getElementById('profileSidebar').innerHTML = `
    <div class="sidebar-profile">
      ${avatarHTML(currentUser.username, currentUser.avatar, 64)}
      <div class="sidebar-username">${esc(currentUser.username)}</div>
      <div class="sidebar-bio">${esc(currentUser.bio || 'No bio yet')}</div>
      <button class="btn btn-outline btn-sm" onclick="showMyProfile()">View Profile</button>
    </div>
  `;
}

// ─── Feed ───────────────────────────────────────────────────────────────────

async function loadFeed() {
  const container = document.getElementById('feedPosts');
  container.innerHTML = '<div class="loading">Loading feed...</div>';
  try {
    const posts = await API.getFeed();
    if (!posts.length) {
      container.innerHTML = '<div class="empty"><h3>Your feed is empty</h3><p>Follow people to see their posts here, or explore below.</p></div>';
      return;
    }
    container.innerHTML = posts.map(renderPostCard).join('');
  } catch {
    container.innerHTML = '<div class="empty">Failed to load feed.</div>';
  }
}

async function loadExplore() {
  const container = document.getElementById('explorePosts');
  container.innerHTML = '<div class="loading">Loading posts...</div>';
  try {
    const posts = await API.getExplore();
    container.innerHTML = posts.length ? posts.map(renderPostCard).join('') : '<div class="empty"><h3>No posts yet</h3></div>';
  } catch {
    container.innerHTML = '<div class="empty">Failed to load posts.</div>';
  }
}

// ─── Post Composer ───────────────────────────────────────────────────────────

function previewImage(input) {
  const file = input.files[0];
  if (!file) return;
  const wrap = document.getElementById('imagePreviewWrap');
  const img = document.getElementById('imagePreview');
  img.src = URL.createObjectURL(file);
  wrap.classList.remove('hidden');
}

function removeImage() {
  const input = document.getElementById('imageInput');
  input.value = '';
  document.getElementById('imagePreview').src = '';
  document.getElementById('imagePreviewWrap').classList.add('hidden');
}

async function createPost() {
  const ta = document.getElementById('postContent');
  const content = ta.value.trim();
  const imageInput = document.getElementById('imageInput');
  const imageFile = imageInput.files[0] || null;

  if (!content && !imageFile) return;
  if (content.length > 280) { toast('Post is too long (max 280 chars)'); return; }

  try {
    const post = await API.createPost(content, imageFile);
    ta.value = '';
    document.getElementById('charCount').textContent = '280';
    removeImage();
    const container = document.getElementById('feedPosts');
    const empty = container.querySelector('.empty, .loading');
    if (empty) container.innerHTML = '';
    container.insertAdjacentHTML('afterbegin', renderPostCard(post));
    toast('Posted!');
  } catch (err) {
    toast(err.message);
  }
}

// ─── Post Card ───────────────────────────────────────────────────────────────

function renderPostCard(post) {
  const isOwner = currentUser && post.user_id === currentUser.id;
  const liked = post.liked > 0;
  return `
    <div class="post-card card" id="post-${post.id}">
      <div class="post-header">
        ${avatarHTML(post.username, post.avatar, 42, `showProfile('${esc(post.username)}')`)}
        <div class="post-meta">
          <div class="post-username" onclick="showProfile('${esc(post.username)}')">${esc(post.username)}</div>
          <div class="post-time">${timeAgo(post.created_at)}</div>
        </div>
        ${isOwner ? `<button class="action-btn delete-btn btn-sm" onclick="deletePost(${post.id})" title="Delete">&#128465;</button>` : ''}
      </div>
      ${post.content ? `<div class="post-content">${esc(post.content)}</div>` : ''}
      ${post.image ? `<div class="post-image-wrap"><img class="post-image" src="${esc(post.image)}" alt="post image" onclick="openImageModal('${esc(post.image)}')" /></div>` : ''}
      <div class="post-actions">
        <button class="action-btn ${liked ? 'liked' : ''}" id="like-btn-${post.id}" onclick="toggleLike(${post.id}, ${liked})">
          ${liked ? '&#10084;' : '&#9825;'} <span id="like-count-${post.id}">${post.likeCount}</span>
        </button>
        <button class="action-btn" onclick="toggleComments(${post.id})">
          &#128172; <span>${post.commentCount}</span>
        </button>
      </div>
      <div class="comments-section hidden" id="comments-${post.id}">
        <div class="comments-list" id="comments-list-${post.id}"></div>
        <div class="comment-composer">
          <input type="text" placeholder="Write a comment..." id="comment-input-${post.id}"
            onkeydown="if(event.key==='Enter') addComment(${post.id})" />
          <button class="btn btn-primary btn-sm" onclick="addComment(${post.id})">Send</button>
        </div>
      </div>
    </div>
  `;
}

async function toggleLike(postId, currentlyLiked) {
  if (!currentUser) return;
  try {
    const data = currentlyLiked ? await API.unlikePost(postId) : await API.likePost(postId);
    const btn = document.getElementById(`like-btn-${postId}`);
    const count = document.getElementById(`like-count-${postId}`);
    btn.classList.toggle('liked', data.liked);
    btn.innerHTML = `${data.liked ? '&#10084;' : '&#9825;'} <span id="like-count-${postId}">${data.likeCount}</span>`;
    btn.onclick = () => toggleLike(postId, data.liked);
  } catch (err) {
    toast(err.message);
  }
}

async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  try {
    await API.deletePost(postId);
    const el = document.getElementById(`post-${postId}`);
    if (el) el.remove();
    toast('Post deleted');
  } catch (err) {
    toast(err.message);
  }
}

async function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  const hidden = section.classList.toggle('hidden');
  if (!hidden) {
    await loadComments(postId);
  }
}

async function loadComments(postId) {
  const list = document.getElementById(`comments-list-${postId}`);
  list.innerHTML = '<div class="loading" style="padding:0.5rem">Loading...</div>';
  try {
    const comments = await API.getComments(postId);
    list.innerHTML = comments.map(c => `
      <div class="comment" id="comment-${c.id}">
        ${avatarHTML(c.username, c.avatar, 30, `showProfile('${esc(c.username)}')`)}
        <div class="comment-body">
          <span class="comment-username" onclick="showProfile('${esc(c.username)}')">${esc(c.username)}</span>
          <div class="comment-text">${esc(c.content)}</div>
          <div class="comment-time">${timeAgo(c.created_at)}</div>
        </div>
        ${currentUser && c.user_id === currentUser.id
          ? `<button class="action-btn btn-sm" onclick="deleteComment(${postId}, ${c.id})" style="margin-left:auto" title="Delete">&#128465;</button>`
          : ''}
      </div>
    `).join('') || '<div style="color:var(--text-muted);font-size:0.875rem;padding:0.25rem">No comments yet.</div>';
  } catch {
    list.innerHTML = '<div style="color:var(--danger)">Failed to load comments.</div>';
  }
}

async function addComment(postId) {
  if (!currentUser) return;
  const input = document.getElementById(`comment-input-${postId}`);
  const content = input.value.trim();
  if (!content) return;

  try {
    const comment = await API.addComment(postId, content);
    input.value = '';
    await loadComments(postId);
  } catch (err) {
    toast(err.message);
  }
}

async function deleteComment(postId, commentId) {
  try {
    await API.deleteComment(postId, commentId);
    const el = document.getElementById(`comment-${commentId}`);
    if (el) el.remove();
  } catch (err) {
    toast(err.message);
  }
}

// ─── Profile ─────────────────────────────────────────────────────────────────

async function showProfile(username) {
  setActiveNav(username === currentUser?.username ? 'navProfile' : '');
  showView('profileView');

  const container = document.getElementById('profileContent');
  container.innerHTML = '<div class="loading">Loading profile...</div>';

  try {
    const [user, posts] = await Promise.all([API.getUser(username), API.getUserPosts(username)]);
    const isMe = currentUser && user.id === currentUser.id;
    let followStatus = false;
    if (currentUser && !isMe) {
      try { followStatus = (await API.getFollowStatus(username)).following; } catch {}
    }

    container.innerHTML = `
      <div class="profile-header">
        <div class="profile-banner"></div>
        <div class="profile-info">
          <div class="profile-avatar-wrap">
            <div class="profile-avatar">
              ${user.avatar ? `<img src="${esc(user.avatar)}" alt="" />` : user.username[0].toUpperCase()}
            </div>
          </div>
          <div class="profile-name">@${esc(user.username)}</div>
          <div class="profile-bio">${esc(user.bio || 'No bio yet')}</div>
          <div class="profile-stats">
            <div class="stat"><strong>${user.postCount}</strong><br><span>Posts</span></div>
            <div class="stat" onclick="showFollowers('${esc(username)}')"><strong>${user.followerCount}</strong><br><span>Followers</span></div>
            <div class="stat" onclick="showFollowing('${esc(username)}')"><strong>${user.followingCount}</strong><br><span>Following</span></div>
          </div>
          <div class="profile-actions">
            ${isMe
              ? `<button class="btn btn-outline" onclick="openEditProfile()">Edit Profile</button>`
              : currentUser
                ? `<button class="btn ${followStatus ? 'btn-outline' : 'btn-primary'}" id="follow-btn"
                    onclick="toggleFollow('${esc(username)}', ${followStatus})">
                    ${followStatus ? 'Unfollow' : 'Follow'}
                  </button>`
                : ''}
          </div>
        </div>
      </div>
      <div class="posts-list" id="profilePostsList">
        ${posts.length
          ? posts.map(renderPostCard).join('')
          : '<div class="empty"><h3>No posts yet</h3></div>'}
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="empty"><h3>${err.message}</h3></div>`;
  }
}

async function toggleFollow(username, currentlyFollowing) {
  try {
    const data = currentlyFollowing ? await API.unfollowUser(username) : await API.followUser(username);
    const btn = document.getElementById('follow-btn');
    if (btn) {
      btn.textContent = data.following ? 'Unfollow' : 'Follow';
      btn.className = `btn ${data.following ? 'btn-outline' : 'btn-primary'}`;
      btn.onclick = () => toggleFollow(username, data.following);
    }
    // Refresh follower count
    await showProfile(username);
  } catch (err) {
    toast(err.message);
  }
}

// ─── Edit Profile ────────────────────────────────────────────────────────────

function openEditProfile() {
  const existing = document.getElementById('editProfileModal');
  if (existing) existing.remove();

  const modal = document.createElement('div');
  modal.className = 'modal-overlay active';
  modal.id = 'editProfileModal';
  modal.innerHTML = `
    <div class="modal edit-modal">
      <h2>Edit Profile</h2>
      <div class="avatar-upload-section">
        <div class="avatar-upload-wrap" onclick="document.getElementById('avatarFileInput').click()" title="Change photo">
          <div class="profile-avatar" id="editAvatarPreview" style="width:90px;height:90px;font-size:2rem">
            ${currentUser.avatar
              ? `<img src="${esc(currentUser.avatar)}" alt="" />`
              : currentUser.username[0].toUpperCase()}
          </div>
          <div class="avatar-upload-overlay">&#128247;</div>
        </div>
        <input type="file" id="avatarFileInput" accept="image/*" hidden onchange="previewAvatarEdit(this)" />
        <p class="avatar-upload-hint">Click to change photo</p>
      </div>
      <div class="form-group">
        <label>Bio</label>
        <textarea id="editBio" rows="3" style="margin-top:0.5rem">${esc(currentUser.bio || '')}</textarea>
      </div>
      <div class="modal-actions">
        <button class="btn btn-outline" onclick="closeEditProfile()">Cancel</button>
        <button class="btn btn-primary" onclick="saveProfile()">Save</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
}

function previewAvatarEdit(input) {
  const file = input.files[0];
  if (!file) return;
  const preview = document.getElementById('editAvatarPreview');
  preview.innerHTML = `<img src="${URL.createObjectURL(file)}" alt="" />`;
}

function closeEditProfile() {
  const modal = document.getElementById('editProfileModal');
  if (modal) modal.remove();
}

async function saveProfile() {
  const bio = document.getElementById('editBio').value;
  const avatarFile = document.getElementById('avatarFileInput')?.files[0] || null;
  try {
    if (avatarFile) {
      currentUser = await API.uploadAvatar(avatarFile);
      localStorage.setItem('user', JSON.stringify(currentUser));
    }
    currentUser = await API.updateMe(bio);
    localStorage.setItem('user', JSON.stringify(currentUser));
    closeEditProfile();
    renderSidebar();
    showProfile(currentUser.username);
    toast('Profile updated!');
  } catch (err) {
    toast(err.message);
  }
}

// ─── Followers/Following ──────────────────────────────────────────────────────

async function showFollowers(username) {
  const container = document.getElementById('profileContent');
  container.innerHTML = `
    <div class="view-header">
      <button class="btn btn-outline btn-sm" onclick="showProfile('${esc(username)}')">&#8592; Back</button>
      <h2 style="margin-top:0.75rem">Followers of @${esc(username)}</h2>
    </div>
    <div class="loading">Loading...</div>
  `;
  try {
    const users = await API.getFollowers(username);
    const list = container.querySelector('.loading');
    list.outerHTML = users.length
      ? `<div class="user-list">${users.map(userItemHTML).join('')}</div>`
      : '<div class="empty"><h3>No followers yet</h3></div>';
  } catch {
    toast('Failed to load followers');
  }
}

async function showFollowing(username) {
  const container = document.getElementById('profileContent');
  container.innerHTML = `
    <div class="view-header">
      <button class="btn btn-outline btn-sm" onclick="showProfile('${esc(username)}')">&#8592; Back</button>
      <h2 style="margin-top:0.75rem">@${esc(username)} is following</h2>
    </div>
    <div class="loading">Loading...</div>
  `;
  try {
    const users = await API.getFollowing(username);
    const list = container.querySelector('.loading');
    list.outerHTML = users.length
      ? `<div class="user-list">${users.map(userItemHTML).join('')}</div>`
      : '<div class="empty"><h3>Not following anyone yet</h3></div>';
  } catch {
    toast('Failed to load following');
  }
}

function userItemHTML(u) {
  return `
    <div class="user-item">
      ${avatarHTML(u.username, u.avatar, 40, `showProfile('${esc(u.username)}')`)}
      <div class="user-item-info">
        <div class="user-item-name" onclick="showProfile('${esc(u.username)}')">@${esc(u.username)}</div>
        <div class="user-item-bio">${esc(u.bio || '')}</div>
      </div>
    </div>
  `;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function avatarHTML(username, avatarUrl, size = 42, onclick = '') {
  const clickAttr = onclick ? `onclick="${onclick}" style="cursor:pointer"` : '';
  const initials = (username || '?')[0].toUpperCase();
  const inner = avatarUrl
    ? `<img src="${esc(avatarUrl)}" alt="" onerror="this.style.display='none'" />`
    : initials;
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${Math.round(size*0.4)}px" ${clickAttr}>${inner}</div>`;
}

function esc(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr + (dateStr.includes('Z') ? '' : 'Z'))) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function openImageModal(src) {
  const existing = document.getElementById('imageModal');
  if (existing) existing.remove();
  const modal = document.createElement('div');
  modal.id = 'imageModal';
  modal.className = 'modal-overlay active';
  modal.style.cssText = 'background:rgba(0,0,0,0.9);cursor:zoom-out';
  modal.innerHTML = `<img src="${esc(src)}" style="max-width:90vw;max-height:90vh;border-radius:8px;object-fit:contain" />`;
  modal.onclick = () => modal.remove();
  document.body.appendChild(modal);
}

function toast(msg) {
  let el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 3000);
}
