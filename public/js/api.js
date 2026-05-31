const API = (() => {
  const BASE = '/api';

  function token() { return localStorage.getItem('token'); }

  async function req(method, path, body) {
    const opts = {
      method,
      headers: { 'Content-Type': 'application/json' },
    };
    if (token()) opts.headers['Authorization'] = `Bearer ${token()}`;
    if (body) opts.body = JSON.stringify(body);

    const res = await fetch(BASE + path, opts);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  return {
    // Auth
    login: (email, password) => req('POST', '/auth/login', { email, password }),
    register: (username, email, password) => req('POST', '/auth/register', { username, email, password }),

    // Users
    getMe: () => req('GET', '/users/me'),
    updateMe: (bio) => req('PUT', '/users/me', { bio }),
    uploadAvatar: (file) => {
      const form = new FormData();
      form.append('avatar', file);
      return fetch('/api/users/me/avatar', {
        method: 'POST',
        headers: token() ? { Authorization: `Bearer ${token()}` } : {},
        body: form,
      }).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; });
    },
    getUser: (username) => req('GET', `/users/${username}`),
    getUserPosts: (username) => req('GET', `/users/${username}/posts`),
    followUser: (username) => req('POST', `/users/${username}/follow`),
    unfollowUser: (username) => req('DELETE', `/users/${username}/follow`),
    getFollowStatus: (username) => req('GET', `/users/${username}/follow-status`),
    getFollowers: (username) => req('GET', `/users/${username}/followers`),
    getFollowing: (username) => req('GET', `/users/${username}/following`),

    // Posts
    getFeed: () => req('GET', '/posts/feed'),
    getExplore: () => {
      const uid = JSON.parse(localStorage.getItem('user') || '{}').id || 0;
      return req('GET', `/posts/explore?userId=${uid}`);
    },
    createPost: (content, imageFile) => {
      const form = new FormData();
      if (content) form.append('content', content);
      if (imageFile) form.append('image', imageFile);
      return fetch('/api/posts', {
        method: 'POST',
        headers: token() ? { Authorization: `Bearer ${token()}` } : {},
        body: form,
      }).then(async r => { const d = await r.json(); if (!r.ok) throw new Error(d.error); return d; });
    },
    deletePost: (id) => req('DELETE', `/posts/${id}`),
    likePost: (id) => req('POST', `/posts/${id}/like`),
    unlikePost: (id) => req('DELETE', `/posts/${id}/like`),

    // Comments
    getComments: (postId) => req('GET', `/posts/${postId}/comments`),
    addComment: (postId, content) => req('POST', `/posts/${postId}/comments`, { content }),
    deleteComment: (postId, commentId) => req('DELETE', `/posts/${postId}/comments/${commentId}`),
  };
})();
